import { beforeEach, describe, it, expect } from 'vitest';
import {
  autoRepairBurningBuilding,
  nextPatrolStep,
} from '../ai/workerIdleBehaviors';
import { makeWorker } from './makeMockCtx';
import type { PlacedBuilding } from '../../game/types';

describe('autoRepairBurningBuilding', () => {
  let placedBuildings: PlacedBuilding[];
  beforeEach(() => {
    placedBuildings = [];
  });

  it('returns null when worker is not idle', () => {
    const w = makeWorker({ id: 1, state: 'moving', unitType: 'farmer' });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when worker is not a farmer', () => {
    const w = makeWorker({ id: 1, state: 'idle', unitType: 'swordsman' });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when worker is gathering', () => {
    const w = makeWorker({
      id: 1,
      state: 'idle',
      unitType: 'farmer',
      gathering: { type: 'gold', idx: 0 },
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when worker is attacking', () => {
    const w = makeWorker({
      id: 1,
      state: 'idle',
      unitType: 'farmer',
      attacking: { targetType: 'grunt', gruntId: 1 },
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when no building is below 25% HP', () => {
    placedBuildings.push({
      id: 1,
      x: 5,
      y: 5,
      hp: 100,
      maxHp: 100,
      type: 'farmhouse',
    });
    const w = makeWorker({
      id: 1,
      x: 6,
      y: 6,
      state: 'idle',
      unitType: 'farmer',
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when building is at exactly 25% HP', () => {
    placedBuildings.push({
      id: 1,
      x: 5,
      y: 5,
      hp: 25,
      maxHp: 100,
      type: 'farmhouse',
    });
    const w = makeWorker({
      id: 1,
      x: 6,
      y: 6,
      state: 'idle',
      unitType: 'farmer',
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when building is dead (hp <= 0)', () => {
    placedBuildings.push({
      id: 1,
      x: 5,
      y: 5,
      hp: 0,
      maxHp: 100,
      type: 'farmhouse',
    });
    const w = makeWorker({
      id: 1,
      x: 6,
      y: 6,
      state: 'idle',
      unitType: 'farmer',
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns null when burning building is farther than 3 tiles', () => {
    placedBuildings.push({
      id: 1,
      x: 15,
      y: 15,
      hp: 20,
      maxHp: 100,
      type: 'farmhouse',
    });
    const w = makeWorker({
      id: 1,
      x: 5,
      y: 5,
      state: 'idle',
      unitType: 'farmer',
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).toBeNull();
  });

  it('returns repairing state with buildingId when idle farmer within 3 tiles of building below 25% HP', () => {
    placedBuildings.push({
      id: 42,
      x: 5,
      y: 5,
      hp: 20,
      maxHp: 100,
      type: 'farmhouse',
    });
    const w = makeWorker({
      id: 1,
      x: 6,
      y: 6,
      state: 'idle',
      unitType: 'farmer',
    });
    const result = autoRepairBurningBuilding(w, placedBuildings);
    expect(result).not.toBeNull();
    expect(result!.repairing).toEqual({ buildingId: 42 });
    expect(result!.state).toBe('moving');
    expect(result!.movingTo).toBeDefined();
    expect(Array.isArray(result!.path)).toBe(true);
  });
});

describe('nextPatrolStep', () => {
  it('returns null when worker has no patrol', () => {
    const w = makeWorker({ id: 1, state: 'idle' });
    const result = nextPatrolStep(w);
    expect(result).toBeNull();
  });

  it('returns null when worker is not idle', () => {
    const w = makeWorker({
      id: 1,
      state: 'moving',
      patrol: { a: { x: 0, y: 0 }, b: { x: 10, y: 10 }, heading: 'b' },
    });
    const result = nextPatrolStep(w);
    expect(result).toBeNull();
  });

  it('returns null when worker has movingTo set', () => {
    const w = makeWorker({
      id: 1,
      state: 'idle',
      movingTo: { x: 5, y: 5 },
      patrol: { a: { x: 0, y: 0 }, b: { x: 10, y: 10 }, heading: 'b' },
    });
    const result = nextPatrolStep(w);
    expect(result).toBeNull();
  });

  it('flips heading from b to a and sets movingTo to a', () => {
    const w = makeWorker({
      id: 1,
      x: 5,
      y: 5,
      state: 'idle',
      patrol: { a: { x: 0, y: 0 }, b: { x: 10, y: 10 }, heading: 'b' },
    });
    const result = nextPatrolStep(w);
    expect(result).not.toBeNull();
    expect(result!.patrol?.heading).toBe('a');
    expect(result!.state).toBe('moving');
    expect(result!.movingTo).toBeDefined();
    expect(Array.isArray(result!.path)).toBe(true);
  });

  it('flips heading from a to b and sets movingTo to b', () => {
    const w = makeWorker({
      id: 1,
      x: 5,
      y: 5,
      state: 'idle',
      patrol: { a: { x: 0, y: 0 }, b: { x: 10, y: 10 }, heading: 'a' },
    });
    const result = nextPatrolStep(w);
    expect(result).not.toBeNull();
    expect(result!.patrol?.heading).toBe('b');
    expect(result!.state).toBe('moving');
    expect(result!.movingTo).toBeDefined();
    expect(Array.isArray(result!.path)).toBe(true);
  });
});
