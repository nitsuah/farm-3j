// Gameplay tuning constants for buildings, production, and upgrade costs.
// Extracted from constants.ts to keep it focused on map/core/unit/enemy constants.

import type {
  BuildingType,
  GoldLumberCost,
  GoldLumberStoneCost,
  GoldStoneCost,
  Upgrades,
} from './types';

// Re-export types needed by other modules that import from constants.ts
export type {
  BuildingType,
  GoldLumberCost,
  GoldLumberStoneCost,
  GoldStoneCost,
  Upgrades,
} from './types';

// These constants are needed by BUILDING_COSTS — import them from constants.ts
// to avoid circular dependency (they are in the "Player defensive towers" section
// which stays in constants.ts).
import {
  FROST_TOWER_GOLD_COST,
  FROST_TOWER_LUMBER_COST,
  FROST_TOWER_STONE_COST,
  FROST_TOWER_HP,
  BALLISTA_HP,
  POISON_TOWER_HP,
} from './constants';

// ---------- Buildings ----------
export const BUILDING_COSTS: Record<
  BuildingType,
  {
    gold: number;
    lumber: number;
    stone: number;
    label: string;
    foodCapBonus: number;
  }
> = {
  farmhouse: {
    gold: 60,
    lumber: 30,
    stone: 0,
    label: 'Farmhouse',
    foodCapBonus: 5,
  },
  lumberShed: {
    gold: 40,
    lumber: 60,
    stone: 0,
    label: 'Lumber Shed',
    foodCapBonus: 0,
  },
  miningCamp: {
    gold: 50,
    lumber: 30,
    stone: 20,
    label: 'Mining Camp',
    foodCapBonus: 0,
  },
  watchtower: {
    gold: 80,
    lumber: 0,
    stone: 60,
    label: 'Watchtower',
    foodCapBonus: 0,
  },
  wall: {
    gold: 15,
    lumber: 25,
    stone: 0,
    label: 'Palisade Wall',
    foodCapBonus: 0,
  },
  windmill: {
    gold: 60,
    lumber: 40,
    stone: 0,
    label: 'Windmill',
    foodCapBonus: 0,
  },
  barracks: {
    gold: 80,
    lumber: 60,
    stone: 40,
    label: 'Barracks',
    foodCapBonus: 0,
  },
  siegeWorkshop: {
    gold: 100,
    lumber: 80,
    stone: 60,
    label: 'Siege Workshop',
    foodCapBonus: 0,
  },
  market: { gold: 80, lumber: 60, stone: 20, label: 'Market', foodCapBonus: 0 },
  blacksmith: {
    gold: 100,
    lumber: 60,
    stone: 80,
    label: 'Blacksmith',
    foodCapBonus: 0,
  },
  granary: {
    gold: 50,
    lumber: 80,
    stone: 20,
    label: 'Granary',
    foodCapBonus: 8,
  },
  stable: { gold: 80, lumber: 60, stone: 30, label: 'Stable', foodCapBonus: 0 },
  spikeTrap: {
    gold: 30,
    lumber: 20,
    stone: 10,
    label: 'Spike Trap',
    foodCapBonus: 0,
  },
  frostTower: {
    gold: FROST_TOWER_GOLD_COST,
    lumber: FROST_TOWER_LUMBER_COST,
    stone: FROST_TOWER_STONE_COST,
    label: 'Frost Tower',
    foodCapBonus: 0,
  },
  ballista: {
    gold: 100,
    lumber: 60,
    stone: 80,
    label: 'Ballista Tower',
    foodCapBonus: 0,
  },
  poisonTower: {
    gold: 70,
    lumber: 40,
    stone: 50,
    label: 'Poison Tower',
    foodCapBonus: 0,
  },
  supplyStore: {
    gold: 80,
    lumber: 40,
    stone: 20,
    label: 'Farm Supply Store',
    foodCapBonus: 0,
  },
};

// Tech tree prerequisites: building type → required building type (must be fully built)
export const BUILDING_REQUIRES: Partial<Record<BuildingType, BuildingType>> = {
  barracks: 'farmhouse',
  stable: 'barracks',
  blacksmith: 'barracks',
  siegeWorkshop: 'blacksmith',
  ballista: 'watchtower',
  supplyStore: 'market',
};

export const BUILDING_EMOJI: Record<BuildingType, string> = {
  farmhouse: '🏠',
  lumberShed: '🪵',
  watchtower: '🗼',
  wall: '🧱',
  windmill: '💨',
  barracks: '🏯',
  siegeWorkshop: '⚙️',
  market: '🏪',
  blacksmith: '🔨',
  granary: '🌾',
  stable: '🐴',
  spikeTrap: '🪤',
  frostTower: '❄️',
  ballista: '🏹',
  poisonTower: '☠️',
  supplyStore: '🛒',
  miningCamp: '⛏️',
};

export const BUILDING_DESCS: Partial<Record<BuildingType, string>> = {
  watchtower: 'Ranged attack · garrison 3 units',
  barracks: 'Trains swordsmen · upgrade to guard',
  frostTower: 'Slows enemies · 5-tile range',
  ballista: 'High dmg · long range · single target',
  poisonTower: 'Poisons AoE · 3-tile range',
  siegeWorkshop: 'Builds catapults & trebuchets',
  market: 'Passive gold income +2/5s',
  blacksmith: 'Upgrade unit attack & armor',
  stable: 'Trains cavalry units',
  granary: '+15 food cap',
  lumberShed: 'Lumber drop-off · gather bonus',
  windmill: '+2🪙 every 5s',
  spikeTrap: 'Damage grunts that step on it',
  farmhouse: '+5 food cap per level',
  supplyStore: 'Hero item shop · buy with gold',
  miningCamp: 'Gold/stone drop-off site',
};

export const BUILDING_MAX_HP: Record<BuildingType, number> = {
  farmhouse: 200,
  lumberShed: 150,
  watchtower: 180,
  wall: 120,
  windmill: 100,
  barracks: 250,
  siegeWorkshop: 220,
  market: 160,
  blacksmith: 200,
  granary: 140,
  stable: 200,
  spikeTrap: 60,
  frostTower: FROST_TOWER_HP,
  ballista: BALLISTA_HP,
  poisonTower: POISON_TOWER_HP,
  supplyStore: 180,
  miningCamp: 150,
};
export const BUILDING_GRUNT_DAMAGE = 8; // damage per hit from grunt to building
export const CONSTRUCTION_MS = 6000; // time to construct a building

// ---------- Production & traps ----------
export const TRAIN_TIME_MS = 8000;
export const TRAP_DAMAGE = 20;
export const TRAP_COOLDOWN_MS = 30000;
export const TRAP_RADIUS = 0.8;

// ---------- Blacksmith upgrade costs [level 0→1, level 1→2] ----------
export const BLACKSMITH_STEEL_EDGE_COSTS: { gold: number; stone: number }[] = [
  { gold: 80, stone: 60 },
  { gold: 160, stone: 120 },
];
export const BLACKSMITH_IRON_HIDE_COSTS: { gold: number; lumber: number }[] = [
  { gold: 80, lumber: 50 },
  { gold: 160, lumber: 100 },
];

// ---------- Farmhouse upgrade research costs ----------
export const UPGRADE_MAX = 2;

export const UPGRADE_COSTS: Record<
  keyof Upgrades,
  { gold: number; lumber: number; stone: number }[]
> = {
  sharperTools: [
    { gold: 75, lumber: 0, stone: 25 },
    { gold: 150, lumber: 0, stone: 50 },
  ],
  swiftHarvest: [
    { gold: 50, lumber: 75, stone: 0 },
    { gold: 100, lumber: 150, stone: 0 },
  ],
  ironWill: [
    { gold: 75, lumber: 50, stone: 0 },
    { gold: 150, lumber: 100, stone: 0 },
  ],
};

// ---------- Unit training costs ----------
export const TRAIN_FARMER_COST = 30;
export const TRAIN_SWORDSMAN_COST = 50;
export const TRAIN_CAVALRY_COST = 60;
export const TRAIN_CATAPULT_COST = {
  gold: 150,
  lumber: 80,
} as const satisfies GoldLumberCost;
export const TRAIN_TREBUCHET_COST = {
  gold: 200,
  lumber: 80,
  stone: 60,
} as const satisfies GoldLumberStoneCost;
export const TRAIN_HERO_COST = 150;
export const TRAIN_QUEUE_MAX = 5;

// ---------- Tech / research upgrade costs ----------
export const GUARD_TOWER_COST = {
  gold: 120,
  stone: 80,
} as const satisfies GoldStoneCost;
export const VETERAN_TRAINING_COST = {
  gold: 100,
  lumber: 60,
} as const satisfies GoldLumberCost;
export const WAR_DRUMS_COST = {
  gold: 120,
  lumber: 40,
} as const satisfies GoldLumberCost;