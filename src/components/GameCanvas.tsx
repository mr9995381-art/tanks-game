/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { Tank, Bullet, Wall, PowerUp, PlayerId, GameState } from '../types';
import { GAME_SETTINGS, COLORS } from '../constants';
import { audioSystem } from '../utils/audio';
import confetti from 'canvas-confetti';

interface GameCanvasProps {
  onGameOver: (winnerId: PlayerId | 0) => void;
}

export default function GameCanvas({ onGameOver }: GameCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [tanks, setTanks] = useState<Tank[]>([]);
  const [bullets, setBullets] = useState<Bullet[]>([]);
  const [walls, setWalls] = useState<Wall[]>([]);
  const [powerUps, setPowerUps] = useState<PowerUp[]>([]);
  
  // Using refs for mutable state in the game loop to avoid React overhead/stale closures
  const stateRef = useRef({
    tanks: [] as Tank[],
    bullets: [] as Bullet[],
    walls: [] as Wall[],
    powerUps: [] as PowerUp[],
    keys: new Set<string>(),
    touchInputs: {} as Record<number, { dx: number, dy: number, shoot: boolean }>,
    lastFrameTime: 0,
    gameActive: true,
    shake: 0,
  });

  const [isTouch, setIsTouch] = useState(false);

  useEffect(() => {
    setIsTouch('ontouchstart' in window || navigator.maxTouchPoints > 0);
    // Initialize game entities
    const initialTanks: Tank[] = [
      { id: 1, x: 100, y: 100, rotation: 0, health: 100, maxHealth: 100, lastShot: 0, color: COLORS.P1, speed: GAME_SETTINGS.TANK_SPEED, isShielded: false, powerUps: { rapidFire: 0, shield: 0, speedBoost: 0 } },
      { id: 2, x: 900, y: 100, rotation: Math.PI, health: 100, maxHealth: 100, lastShot: 0, color: COLORS.P2, speed: GAME_SETTINGS.TANK_SPEED, isShielded: false, powerUps: { rapidFire: 0, shield: 0, speedBoost: 0 } },
      { id: 3, x: 100, y: 600, rotation: 0, health: 100, maxHealth: 100, lastShot: 0, color: COLORS.P3, speed: GAME_SETTINGS.TANK_SPEED, isShielded: false, powerUps: { rapidFire: 0, shield: 0, speedBoost: 0 } },
      { id: 4, x: 900, y: 600, rotation: Math.PI, health: 100, maxHealth: 100, lastShot: 0, color: COLORS.P4, speed: GAME_SETTINGS.TANK_SPEED, isShielded: false, powerUps: { rapidFire: 0, shield: 0, speedBoost: 0 } },
    ];

    const maps = [
        // Map 1: Standard
        [
            { x: 250, y: 200, width: 40, height: 300, isDestructible: false },
            { x: 710, y: 200, width: 40, height: 300, isDestructible: false },
            { x: 400, y: 330, width: 200, height: 40, isDestructible: false },
            { x: 480, y: 100, width: 40, height: 40, isDestructible: true, health: 30 },
            { x: 480, y: 560, width: 40, height: 40, isDestructible: true, health: 30 },
        ],
        // Map 2: Cross
        [
            { x: 480, y: 0, width: 40, height: 300, isDestructible: false },
            { x: 480, y: 400, width: 40, height: 300, isDestructible: false },
            { x: 100, y: 330, width: 300, height: 40, isDestructible: false },
            { x: 600, y: 330, width: 300, height: 40, isDestructible: false },
            { x: 200, y: 150, width: 40, height: 40, isDestructible: true, health: 30 },
            { x: 760, y: 150, width: 40, height: 40, isDestructible: true, health: 30 },
            { x: 200, y: 510, width: 40, height: 40, isDestructible: true, health: 30 },
            { x: 760, y: 510, width: 40, height: 40, isDestructible: true, health: 30 },
        ],
        // Map 3: Pillars
        [
            { x: 200, y: 150, width: 60, height: 60, isDestructible: false },
            { x: 740, y: 150, width: 60, height: 60, isDestructible: false },
            { x: 200, y: 490, width: 60, height: 60, isDestructible: false },
            { x: 740, y: 490, width: 60, height: 60, isDestructible: false },
            { x: 470, y: 320, width: 60, height: 60, isDestructible: true, health: 50 },
            { x: 470, y: 100, width: 60, height: 60, isDestructible: true, health: 50 },
            { x: 470, y: 540, width: 60, height: 60, isDestructible: true, health: 50 },
            { x: 100, y: 320, width: 60, height: 60, isDestructible: true, health: 50 },
            { x: 840, y: 320, width: 60, height: 60, isDestructible: true, health: 50 },
        ]
    ];

    stateRef.current.tanks = initialTanks;
    stateRef.current.walls = maps[Math.floor(Math.random() * maps.length)];

    const handleKeyDown = (e: KeyboardEvent) => stateRef.current.keys.add(e.code);
    const handleKeyUp = (e: KeyboardEvent) => stateRef.current.keys.delete(e.code);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    let animationId: number;
    const loop = (time: number) => {
      if (!stateRef.current.gameActive) return;
      
      const dt = time - stateRef.current.lastFrameTime;
      stateRef.current.lastFrameTime = time;

      update(dt);
      draw();

      animationId = requestAnimationFrame(loop);
    };

    animationId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      cancelAnimationFrame(animationId);
    };
  }, []);

  const update = (dt: number) => {
    const { tanks, bullets, walls, powerUps, keys } = stateRef.current;
    const now = Date.now();

    // 1. Update Power-up Spawning
    if (Math.random() < GAME_SETTINGS.POWERUP_SPAWN_RATE) {
      const types: PowerUp['type'][] = ['SPEED', 'RAPID_FIRE', 'SHIELD', 'HEALTH'];
      powerUps.push({
        id: Math.random().toString(36).substr(2, 9),
        x: Math.random() * (GAME_SETTINGS.WIDTH - 40) + 20,
        y: Math.random() * (GAME_SETTINGS.HEIGHT - 40) + 20,
        type: types[Math.floor(Math.random() * types.length)],
        createdAt: now
      });
    }

    // 2. Update Tanks
    tanks.forEach(tank => {
        if (tank.health <= 0) return;

        const controls = [
            { id: 1, up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD', shoot: 'Space' },
            { id: 2, up: 'ArrowUp', down: 'ArrowDown', left: 'ArrowLeft', right: 'ArrowRight', shoot: 'Enter' },
            { id: 3, up: 'KeyI', down: 'KeyK', left: 'KeyJ', right: 'KeyL', shoot: 'KeyU' },
            { id: 4, up: 'Numpad8', down: 'Numpad5', left: 'Numpad4', right: 'Numpad6', shoot: 'Numpad0' }
        ].find(c => c.id === tank.id)!;

        // Rotation
        const touchInput = stateRef.current.touchInputs[tank.id];
        if (keys.has(controls.left) || (touchInput && touchInput.dx < -0.2)) tank.rotation -= GAME_SETTINGS.TANK_ROTATION_SPEED;
        if (keys.has(controls.right) || (touchInput && touchInput.dx > 0.2)) tank.rotation += GAME_SETTINGS.TANK_ROTATION_SPEED;

        // Movement
        const speed = tank.powerUps.speedBoost > now ? tank.speed * 1.5 : tank.speed;
        let dx = 0;
        let dy = 0;
        if (keys.has(controls.up) || (touchInput && touchInput.dy < -0.2)) {
            dx = Math.cos(tank.rotation) * speed;
            dy = Math.sin(tank.rotation) * speed;
        }
        if (keys.has(controls.down) || (touchInput && touchInput.dy > 0.2)) {
            dx = -Math.cos(tank.rotation) * speed;
            dy = -Math.sin(tank.rotation) * speed;
        }

        // Collision detection with walls
        const newX = tank.x + dx;
        const newY = tank.y + dy;
        const safeMargin = 15;

        let collides = false;
        walls.forEach(wall => {
            if (newX + safeMargin > wall.x && newX - safeMargin < wall.x + wall.width &&
                newY + safeMargin > wall.y && newY - safeMargin < wall.y + wall.height) {
                collides = true;
            }
        });

        // Boundary collision
        if (newX < safeMargin || newX > GAME_SETTINGS.WIDTH - safeMargin ||
            newY < safeMargin || newY > GAME_SETTINGS.HEIGHT - safeMargin) {
            collides = true;
        }

        if (!collides) {
            tank.x = newX;
            tank.y = newY;
        }

        // Shooting
        const cooldown = tank.powerUps.rapidFire > now ? GAME_SETTINGS.SHOT_COOLDOWN / 2 : GAME_SETTINGS.SHOT_COOLDOWN;
        if ((keys.has(controls.shoot) || (touchInput && touchInput.shoot)) && now - tank.lastShot > cooldown) {
            tank.lastShot = now;
            bullets.push({
                id: Math.random().toString(36).substr(2, 9),
                ownerId: tank.id,
                x: tank.x + Math.cos(tank.rotation) * 20,
                y: tank.y + Math.sin(tank.rotation) * 20,
                angle: tank.rotation,
                speed: GAME_SETTINGS.BULLET_SPEED,
                damage: 20
            });
            audioSystem.playShoot();
        }

        // Power-up pickup
        stateRef.current.powerUps = powerUps.filter(pu => {
            const dist = Math.hypot(pu.x - tank.x, pu.y - tank.y);
            if (dist < 25) {
                audioSystem.playPowerUp();
                if (pu.type === 'SPEED') tank.powerUps.speedBoost = now + GAME_SETTINGS.POWERUP_DURATION;
                if (pu.type === 'RAPID_FIRE') tank.powerUps.rapidFire = now + GAME_SETTINGS.POWERUP_DURATION;
                if (pu.type === 'SHIELD') tank.powerUps.shield = now + GAME_SETTINGS.POWERUP_DURATION;
                if (pu.type === 'HEALTH') tank.health = Math.min(tank.maxHealth, tank.health + 30);
                return false;
            }
            return true;
        });
    });

    // 3. Update Bullets
    stateRef.current.bullets = bullets.filter(bullet => {
        bullet.x += Math.cos(bullet.angle) * bullet.speed;
        bullet.y += Math.sin(bullet.angle) * bullet.speed;

        // Wall collision
        let hitWall = false;
        stateRef.current.walls.forEach(wall => {
            if (bullet.x > wall.x && bullet.x < wall.x + wall.width &&
                bullet.y > wall.y && bullet.y < wall.y + wall.height) {
                hitWall = true;
                if (wall.isDestructible && wall.health !== undefined) {
                    wall.health -= bullet.damage;
                }
            }
        });
        if (hitWall) return false;

    // Tank collision
    let hitTank = false;
    tanks.forEach(tank => {
        if (tank.health > 0 && tank.id !== bullet.ownerId) {
            const dist = Math.hypot(bullet.x - tank.x, bullet.y - tank.y);
            if (dist < 15) {
                hitTank = true;
                if (tank.powerUps.shield < now) {
                    tank.health -= bullet.damage;
                    stateRef.current.shake = 5;
                    if (tank.health <= 0) {
                        stateRef.current.shake = 15;
                        audioSystem.playExplosion();
                        confetti({ particleCount: 50, origin: { x: tank.x / GAME_SETTINGS.WIDTH, y: tank.y / GAME_SETTINGS.HEIGHT } });
                    }
                }
            }
        }
    });
    if (hitTank) return false;

        // Boundary collision
        if (bullet.x < 0 || bullet.x > GAME_SETTINGS.WIDTH || bullet.y < 0 || bullet.y > GAME_SETTINGS.HEIGHT) {
            return false;
        }

        return true;
    });

    // 4. Update Destructible Walls
    stateRef.current.walls = walls.filter(wall => !wall.isDestructible || (wall.health && wall.health > 0));

    // 5. Check Win Condition
    const aliveTanks = tanks.filter(t => t.health > 0);
    if (aliveTanks.length <= 1 && tanks.length > 1) {
        stateRef.current.gameActive = false;
        setTimeout(() => onGameOver(aliveTanks[0]?.id ?? 0), 1000);
    }
  };

  const draw = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { tanks, bullets, walls, powerUps, shake } = stateRef.current;
    const now = Date.now();

    // Clear background
    ctx.save();
    if (shake > 0) {
        ctx.translate(Math.random() * shake - shake/2, Math.random() * shake - shake/2);
        stateRef.current.shake *= 0.9;
        if (stateRef.current.shake < 0.1) stateRef.current.shake = 0;
    }

    ctx.fillStyle = COLORS.BACKGROUND;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid (subtle)
    ctx.strokeStyle = '#111';
    ctx.beginPath();
    for(let i=0; i<canvas.width; i+=50) {
        ctx.moveTo(i, 0); ctx.lineTo(i, canvas.height);
    }
    for(let j=0; j<canvas.height; j+=50) {
        ctx.moveTo(0, j); ctx.lineTo(canvas.width, j);
    }
    ctx.stroke();

    // Draw Walls
    walls.forEach(wall => {
        ctx.shadowBlur = 10;
        ctx.shadowColor = wall.isDestructible ? COLORS.DESTRUCTIBLE : COLORS.WALL;
        ctx.fillStyle = wall.isDestructible ? COLORS.DESTRUCTIBLE : COLORS.WALL;
        ctx.fillRect(wall.x, wall.y, wall.width, wall.height);
        ctx.shadowBlur = 0;
    });

    // Draw Power-ups
    powerUps.forEach(pu => {
        ctx.shadowBlur = 15;
        const colors = { SPEED: '#ffff00', RAPID_FIRE: '#ff00ff', SHIELD: '#00ffff', HEALTH: '#ff0000' };
        ctx.shadowColor = colors[pu.type];
        ctx.fillStyle = colors[pu.type];
        ctx.beginPath();
        ctx.arc(pu.x, pu.y, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
        
        ctx.fillStyle = '#fff';
        ctx.font = '10px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(pu.type[0], pu.x, pu.y + 4);
    });

    // Draw Bullets
    bullets.forEach(bullet => {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#fff';
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(bullet.x, bullet.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
    });

    // Draw Tanks
    tanks.forEach(tank => {
        if (tank.health <= 0) return;

        ctx.save();
        ctx.translate(tank.x, tank.y);
        ctx.rotate(tank.rotation);

        // Tank Body
        ctx.shadowBlur = 15;
        ctx.shadowColor = tank.color;
        ctx.fillStyle = tank.color;
        
        // Main hull
        ctx.fillRect(-15, -12, 30, 24);
        
        // Tracks
        ctx.fillStyle = '#222';
        ctx.fillRect(-18, -15, 36, 6);
        ctx.fillRect(-18, 9, 36, 6);

        // Turret
        ctx.fillStyle = tank.color;
        ctx.fillRect(-5, -8, 10, 16);
        ctx.fillRect(0, -2, 25, 4); // Barrel

        // Shield Effect
        if (tank.powerUps.shield > now) {
            ctx.strokeStyle = '#00ffff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, 22, 0, Math.PI * 2);
            ctx.stroke();
        }

        ctx.restore();

        // Health bar
        ctx.fillStyle = '#333';
        ctx.fillRect(tank.x - 20, tank.y - 35, 40, 5);
        ctx.fillStyle = tank.health > 30 ? tank.color : '#ff0000';
        ctx.fillRect(tank.x - 20, tank.y - 35, (tank.health / tank.maxHealth) * 40, 5);
        
        // Player Name
        ctx.fillStyle = '#fff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`P${tank.id}`, tank.x, tank.y - 45);
    });

    ctx.restore();
  };

  return (
    <div className="relative border-4 border-white/20 rounded-lg overflow-hidden glass shadow-2xl touch-none select-none">
      <canvas
        ref={canvasRef}
        width={GAME_SETTINGS.WIDTH}
        height={GAME_SETTINGS.HEIGHT}
        className="max-w-full h-auto block"
      />
      
      {/* Mobile Touch Controls */}
      {isTouch && (
        <div className="absolute inset-0 pointer-events-none">
          {/* P1: Bottom Left */}
          <TouchControlPad 
            playerId={1} 
            color={COLORS.P1} 
            className="bottom-4 left-4" 
            onInput={(input) => stateRef.current.touchInputs[1] = input} 
          />
          {/* P2: Bottom Right */}
          <TouchControlPad 
            playerId={2} 
            color={COLORS.P2} 
            className="bottom-4 right-4" 
            onInput={(input) => stateRef.current.touchInputs[2] = input} 
          />
          {/* P3: Top Left */}
          <TouchControlPad 
            playerId={3} 
            color={COLORS.P3} 
            className="top-20 left-4" // Offset from HUD
            onInput={(input) => stateRef.current.touchInputs[3] = input} 
          />
          {/* P4: Top Right */}
          <TouchControlPad 
            playerId={4} 
            color={COLORS.P4} 
            className="top-20 right-4" // Offset from HUD
            onInput={(input) => stateRef.current.touchInputs[4] = input} 
          />
        </div>
      )}

      {/* HUD Overlay */}
      <div className="absolute top-4 left-4 flex gap-6">
        {stateRef.current.tanks.map(t => (
            <div key={t.id} className={`flex items-center gap-2 px-3 py-1 bg-black/50 rounded-full border border-${t.color}/50`}>
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: t.color }}></div>
                <span className="text-white font-mono text-sm">P{t.id}: {Math.max(0, Math.floor(t.health))}%</span>
            </div>
        ))}
      </div>
    </div>
  );
}

function TouchControlPad({ color, className, onInput }: { playerId: number, color: string, className: string, onInput: (input: { dx: number, dy: number, shoot: boolean }) => void }) {
  const [input, setInput] = useState({ dx: 0, dy: 0, shoot: false });
  const joystickRef = useRef<HTMLDivElement>(null);

  const handleTouch = (e: React.TouchEvent) => {
    if (!joystickRef.current) return;
    const rect = joystickRef.current.getBoundingClientRect();
    const touch = e.touches[0];
    
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    
    let dx = (touch.clientX - centerX) / (rect.width / 2);
    let dy = (touch.clientY - centerY) / (rect.height / 2);
    
    // Clamp to 1
    const dist = Math.hypot(dx, dy);
    if (dist > 1) {
        dx /= dist;
        dy /= dist;
    }

    const newInput = { ...input, dx, dy };
    setInput(newInput);
    onInput(newInput);
  };

  const handleTouchEnd = () => {
    const newInput = { ...input, dx: 0, dy: 0 };
    setInput(newInput);
    onInput(newInput);
  };

  return (
    <div className={`absolute flex gap-4 pointer-events-auto ${className} p-2 bg-black/20 rounded-2xl border border-white/5 backdrop-blur-sm scale-75 md:scale-100`}>
      <div 
        ref={joystickRef}
        className="w-24 h-24 rounded-full bg-white/5 border-2 border-white/10 relative overflow-hidden"
        onTouchMove={handleTouch}
        onTouchStart={handleTouch}
        onTouchEnd={handleTouchEnd}
      >
        <div 
            className="absolute w-10 h-10 rounded-full shadow-lg"
            style={{ 
                backgroundColor: color,
                left: `calc(50% + ${input.dx * 30}% - 20px)`,
                top: `calc(50% + ${input.dy * 30}% - 20px)`,
                boxShadow: `0 0 20px ${color}`
            }}
        />
      </div>
      <button 
        className="w-24 h-24 rounded-full border-2 font-black italic flex items-center justify-center active:scale-95 transition-transform"
        style={{ borderColor: color, color: color, boxShadow: input.shoot ? `inset 0 0 20px ${color}` : 'none' }}
        onTouchStart={() => {
            const newInput = { ...input, shoot: true };
            setInput(newInput);
            onInput(newInput);
        }}
        onTouchEnd={() => {
            const newInput = { ...input, shoot: false };
            setInput(newInput);
            onInput(newInput);
        }}
      >
        FIRE
      </button>
    </div>
  );
}
