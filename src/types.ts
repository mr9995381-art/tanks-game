/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type GameState = 'MENU' | 'PLAYING' | 'GAMEOVER';

export interface Point {
  x: number;
  y: number;
}

export interface Velocity {
  vx: number;
  vy: number;
}

export type PlayerId = 1 | 2 | 3 | 4;

export interface ControlConfig {
  up: string;
  down: string;
  left: string;
  right: string;
  shoot: string;
}

export interface Player {
  id: PlayerId;
  color: string;
  score: number;
  controls: ControlConfig;
  isActive: boolean;
}

export interface Tank {
  id: PlayerId;
  x: number;
  y: number;
  rotation: number;
  health: number;
  maxHealth: number;
  lastShot: number;
  color: string;
  speed: number;
  isShielded: boolean;
  powerUps: {
    rapidFire: number; // timestamp until expiry
    shield: number;
    speedBoost: number;
  };
}

export interface Bullet {
  id: string;
  ownerId: PlayerId;
  x: number;
  y: number;
  angle: number;
  speed: number;
  damage: number;
}

export interface Wall {
  x: number;
  y: number;
  width: number;
  height: number;
  isDestructible: boolean;
  health?: number;
}

export interface PowerUp {
  id: string;
  x: number;
  y: number;
  type: 'SPEED' | 'RAPID_FIRE' | 'SHIELD' | 'HEALTH';
  createdAt: number;
}

export interface GameConfig {
  width: number;
  height: number;
  tankSize: number;
  bulletSize: number;
  bulletSpeed: number;
  shotCooldown: number;
  playerConfigs: Record<PlayerId, Player>;
}
