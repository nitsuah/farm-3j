// Unit factory shared by initial spawn, training, and save restore.

import type { SaveWorker, WorkerState } from './types';
import {
  CATAPULT_MAX_HP,
  CAVALRY_MAX_HP,
  HERO_MAX_HP,
  SWORDSMAN_MAX_HP,
  TREBUCHET_MAX_HP,
  WORKER_MAX_HP,
} from './constants';
import type { UnitType } from './types';

export function makeUnit(
  id: number,
  x: number,
  y: number,
  unitType: UnitType
): WorkerState {
  const maxHp =
    unitType === 'hero'
      ? HERO_MAX_HP
      : unitType === 'swordsman'
        ? SWORDSMAN_MAX_HP
        : unitType === 'catapult'
          ? CATAPULT_MAX_HP
          : unitType === 'cavalry'
            ? CAVALRY_MAX_HP
            : unitType === 'trebuchet'
              ? TREBUCHET_MAX_HP
              : WORKER_MAX_HP;
  return {
    id,
    x,
    y,
    selected: false,
    movingTo: null,
    path: [],
    gathering: null,
    attacking: null,
    repairing: null,
    chargeCooldown: 0,
    sprintCooldown: 0,
    sprinting: false,
    waypoints: [],
    attackMove: false,
    attackMoveTarget: null,
    carrying: { gold: 0, lumber: 0, stone: 0 },
    state: 'idle',
    group: null,
    hp: maxHp,
    maxHp,
    patrol: null,
    holdPosition: false,
    unitType,
    xp: 0,
    level: 0,
  };
}

/** Time until a fallen hero returns: longer in later waves, at most a minute. */
export const heroReviveDelayMs = (wave: number) =>
  Math.min(60000, 20000 + wave * 2000);

// Garrisoned units are off the field but keep their ids.
export function nextUnitId(
  field: WorkerState[],
  barn: WorkerState[],
  towers: Record<number, WorkerState[]>
): number {
  const all = [...field, ...barn, ...Object.values(towers).flat()];
  return Math.max(0, ...all.map(u => u.id)) + 1;
}

// What a save keeps of a unit, and the unit it loads back as.
export function toSaveWorker(w: WorkerState): SaveWorker {
  return {
    id: w.id,
    x: Math.round(w.x),
    y: Math.round(w.y),
    hp: w.hp,
    maxHp: w.maxHp,
    unitType: w.unitType,
    group: w.group,
    xp: w.xp,
    level: w.level,
    gathering: w.gathering,
    state: w.state,
  };
}

export function fromSaveWorker(w: SaveWorker): WorkerState {
  return {
    ...makeUnit(w.id, w.x, w.y, w.unitType),
    hp: w.hp,
    maxHp: w.maxHp,
    group: w.group,
    xp: w.xp ?? 0,
    level: w.level ?? 0,
    gathering: w.gathering ?? null,
    state:
      w.state === 'gathering' || w.state === 'moving' || w.state === 'returning'
        ? (w.state as WorkerState['state'])
        : 'idle',
  };
}
