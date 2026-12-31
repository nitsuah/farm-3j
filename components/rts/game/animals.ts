// The barn chickens: their feed trough, hunger and where they step next.

import { GAME_CONFIG } from '@/lib/farm/constants';
import { tickAnimalNeeds } from '@/lib/farm/gameLogic';

import { tileDist } from './map';

export const TROUGH_POS = { x: 0, y: 1 };
/** A chicken closer than this many tiles to the trough is grazing. */
export const TROUGH_RANGE_TILES = 1.5;
/** A chicken this hungry heads for the trough instead of wandering. */
export const SEEK_HUNGER = 30;

/** Hunger is 0 when fed and 100 when starving (lib/farm). */
export interface AnimalNeeds {
  hunger: number;
  lastNeedUpdate: number;
}

type Tile = { x: number; y: number };

const inTroughRange = (at: Tile) =>
  tileDist(at.x, at.y, TROUGH_POS.x, TROUGH_POS.y) < TROUGH_RANGE_TILES;

// lib/farm measures reach in its own units, so tiles are scaled to match.
const UNITS_PER_TILE = GAME_CONFIG.FEEDING_DISTANCE / TROUGH_RANGE_TILES;
const toFarm = (at: Tile) => ({
  x: at.x * UNITS_PER_TILE,
  y: at.y * UNITS_PER_TILE,
});

/** Advance one animal's hunger to `now` (game-time ms). */
export function tickHunger(
  needs: AnimalNeeds,
  at: Tile,
  now: number
): AnimalNeeds {
  const next = tickAnimalNeeds(
    { id: 'chicken', type: 'chicken', ...toFarm(at), ...needs },
    now,
    // The trough never runs out.
    [
      {
        id: 'trough',
        type: 'trough',
        ...toFarm(TROUGH_POS),
        foodLevel: GAME_CONFIG.TROUGH_CAPACITY,
      },
    ]
  );
  return next ? { ...needs, ...next } : needs;
}

/** The directions a chicken will try, best first. None means it stays put. */
export function stepChoices<D extends { dx: number; dy: number }>(
  at: Tile,
  hunger: number,
  wander: D[]
): D[] {
  if (inTroughRange(at) && Math.round(hunger) > 0) return [];
  if (hunger < SEEK_HUNGER) return wander;
  const left = (d: D) =>
    tileDist(at.x + d.dx, at.y + d.dy, TROUGH_POS.x, TROUGH_POS.y);
  return [...wander].sort((a, b) => left(a) - left(b));
}
