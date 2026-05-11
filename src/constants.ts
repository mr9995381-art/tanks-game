/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { PlayerId, ControlConfig, Player } from './types';

export const COLORS = {
  P1: '#00ccff', // Cyan
  P2: '#ff3366', // Pink
  P3: '#33ff66', // Neon Green
  P4: '#ffcc00', // Neon Yellow
  WALL: '#444444',
  DESTRUCTIBLE: '#884422',
  BACKGROUND: '#050505',
  BULLET: '#ffffff',
};

export const CONTROLS: Record<PlayerId, ControlConfig> = {
  1: {
    up: 'KeyW',
    down: 'KeyS',
    left: 'KeyA',
    right: 'KeyD',
    shoot: 'Space',
  },
  2: {
    up: 'ArrowUp',
    down: 'ArrowDown',
    left: 'ArrowLeft',
    right: 'ArrowRight',
    shoot: 'Enter',
  },
  3: {
    up: 'KeyI',
    down: 'KeyK',
    left: 'KeyJ',
    right: 'KeyL',
    shoot: 'KeyU',
  },
  4: {
    up: 'Numpad8',
    down: 'Numpad5', // User said 8456, usually 8 is up, 5 is down, 4 is left, 6 is right
    left: 'Numpad4',
    right: 'Numpad6',
    shoot: 'Numpad0',
  },
};

export const INITIAL_PLAYERS: Record<PlayerId, Player> = {
  1: { id: 1, color: COLORS.P1, score: 0, controls: CONTROLS[1], isActive: true },
  2: { id: 2, color: COLORS.P2, score: 0, controls: CONTROLS[2], isActive: true },
  3: { id: 3, color: COLORS.P3, score: 0, controls: CONTROLS[3], isActive: true },
  4: { id: 4, color: COLORS.P4, score: 0, controls: CONTROLS[4], isActive: true },
};

export const GAME_SETTINGS = {
  WIDTH: 1000,
  HEIGHT: 700,
  TANK_SPEED: 2.5,
  TANK_ROTATION_SPEED: 0.05,
  TANK_SIZE: 30,
  BULLET_SPEED: 6,
  BULLET_SIZE: 5,
  SHOT_COOLDOWN: 500, // ms
  MAX_HEALTH: 100,
  POWERUP_SPAWN_RATE: 0.002, // chance per frame
  POWERUP_DURATION: 10000, // 10s
};
