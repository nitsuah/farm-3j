// Gameplay tuning constants for enemy types in RTS mode.
// Extracted from constants.ts — grouped by enemy category.

// Types are imported from the shared types module.
import type {} from // No types currently needed in this file; kept for future additions
'./types';

// ---------- Enemy fortifications ----------
export const ARCHER_TOWER_POS = { x: 12, y: 13 };
export const ARCHER_TOWER_RANGE = 4;
export const ARCHER_TOWER_DAMAGE = 10;
export const ENEMY_TOWER_SPAWN_WAVES = [5, 10, 15] as const;
export const ENEMY_TOWER_POSITIONS = [
  { x: 18, y: 16 },
  { x: 16, y: 18 },
  { x: 20, y: 18 },
];
export const ENEMY_WALL_MAX_HP = 80;
// Wall rings spawn incrementally: wave 3 = south, wave 6 = west, wave 9 = north, wave 12 = east
export const ENEMY_WALL_SPAWN: Record<number, { x: number; y: number }[]> = {
  3: [
    { x: 21, y: 24 },
    { x: 22, y: 24 },
    { x: 23, y: 24 },
  ],
  6: [
    { x: 19, y: 22 },
    { x: 19, y: 23 },
  ],
  9: [
    { x: 21, y: 20 },
    { x: 22, y: 20 },
    { x: 23, y: 20 },
  ],
  12: [
    { x: 24, y: 21 },
    { x: 24, y: 22 },
    { x: 24, y: 23 },
  ],
};
export const ENEMY_TOWER_MAX_HP = 60;
export const ENEMY_TOWER_DAMAGE = 9;
export const ENEMY_TOWER_RANGE = 4.5;
export const ENEMY_TOWER_ATTACK_MS = 2500;
export const ARCHER_TOWER_HP = 120;
export const ARCHER_TOWER_ATTACK_MS = 2500;

// ---------- Enemy siege ----------
export const WAR_RAM_MAX_HP = 200;
export const WAR_RAM_SPEED = 0.3;
export const WAR_RAM_DAMAGE = 40;
export const WAR_RAM_ATTACK_MS = 3000;
export const WAR_RAM_GOLD_REWARD = 25;
export const WAR_RAM_XP_REWARD = 50;
export const WAR_RAM_FIRST_WAVE = 6;
export const DEMOLISHER_MAX_HP = 120;
export const DEMOLISHER_SPEED = 0.22;
export const DEMOLISHER_DAMAGE = 35;
export const DEMOLISHER_SPLASH_RANGE = 1.5;
export const DEMOLISHER_FIRE_RANGE = 4.0;
export const DEMOLISHER_ATTACK_MS = 4500;
export const DEMOLISHER_GOLD_REWARD = 30;
export const DEMOLISHER_XP_REWARD = 60;
export const DEMOLISHER_FIRST_WAVE = 14;

// ---------- Enemy casters & specials ----------
export const NECROMANCER_MAX_HP = 35;
export const NECROMANCER_SPEED = 0.5;
export const NECROMANCER_RAISE_RADIUS = 3.0;
export const NECROMANCER_RAISE_MS = 4000;
export const NECROMANCER_FIRST_WAVE = 16;
export const NECROMANCER_GOLD_REWARD = 20;
export const NECROMANCER_XP_REWARD = 45;
export const WITCH_DOCTOR_MAX_HP = 40;
export const WITCH_DOCTOR_SPEED = 0.45;
export const WITCH_DOCTOR_BUFF_RADIUS = 3.0;
export const WITCH_DOCTOR_BUFF_MS = 7000;
export const WITCH_DOCTOR_BUFF_DURATION = 6000;
export const WITCH_DOCTOR_FIRST_WAVE = 12;
export const WITCH_DOCTOR_GOLD_REWARD = 18;
export const WITCH_DOCTOR_XP_REWARD = 40;
export const WITCH_DOCTOR_ENRAGE_DMG_BONUS = 8;
export const WARCHIEF_MAX_HP = 300;
export const WARCHIEF_SPEED = 0.55;
export const WARCHIEF_DMG = 30;
export const WARCHIEF_FIRST_WAVE = 18;
export const WARCHIEF_STOMP_RADIUS = 3.0;
export const WARCHIEF_STOMP_SLOW_MS = 2500;
export const WARCHIEF_STOMP_COOLDOWN_MS = 12000;
export const WARCHIEF_GOLD_REWARD = 50;
export const WARCHIEF_XP_REWARD = 120;
export const WARLORD_MAX_HP = 500;
export const WARLORD_SPEED = 0.4;
export const WARLORD_DMG = 40;
export const WARLORD_FIRST_WAVE = 20;
export const WARLORD_WAR_CRY_RADIUS = 4.5;
export const WARLORD_WAR_CRY_SLOW_MS = 3000;
export const WARLORD_WAR_CRY_COOLDOWN_MS = 15000;
export const WARLORD_SHIELD_BASH_RANGE = 1.5;
export const WARLORD_SHIELD_BASH_STUN_MS = 2500;
export const WARLORD_SHIELD_BASH_COOLDOWN_MS = 12000;
export const WARLORD_GOLD_REWARD = 100;
export const WARLORD_XP_REWARD = 250;

// ---------- Night Lurker ----------
export const LURKER_MAX_HP = 70;
export const LURKER_SPEED = 1.4;
export const LURKER_DAMAGE = 12;
export const LURKER_ATTACK_MS = 900;
export const LURKER_FIRST_WAVE = 15;
export const LURKER_GOLD_REWARD = 35;
export const LURKER_XP_REWARD = 40;

export const LOOT_CRATE_SPAWN_MS = 45000;
