// Hold position: a holding unit fights what it can reach and never walks.

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import type { WorkerState } from '../../game/types';
import { tickWorkers } from '../ai/tickWorkers';
import type { RTSGameContext } from '../context';
import { makeMockCtx, makeWorker } from './makeMockCtx';

const holder = (overrides: Partial<WorkerState> = {}) =>
  makeWorker({
    x: 5,
    y: 5,
    unitType: 'swordsman',
    holdPosition: true,
    ...overrides,
  });

const foe = (x: number, y: number, hp = 100) =>
  ({ id: 7, x, y, hp, maxHp: 100 }) as never;

// Feeds each tick's output into the next one.
function tick(ctx: RTSGameContext, unit: WorkerState, times: number) {
  let current = unit;
  for (let i = 0; i < times; i++) {
    current = tickWorkers([current], ctx, 0.1)[0]!;
  }
  return current;
}

describe('tickWorkers: hold position', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('damages an enemy it auto-engages, without moving', () => {
    const ctx = makeMockCtx();
    ctx.enemyGruntsRef.current = [foe(6, 5)];

    // Grunt damage is applied from inside a setWorkers updater.
    vi.mocked(ctx.setWorkers).mockImplementation(update => {
      if (typeof update === 'function') update([]);
    });

    const unit = tick(ctx, holder(), 2);
    vi.runAllTimers();

    expect(ctx.setEnemyGrunts).toHaveBeenCalled();
    expect(unit).toMatchObject({ x: 5, y: 5, state: 'attacking' });
    expect(unit.movingTo).toBeNull();
  });

  it('drops a target that leaves its reach instead of chasing', () => {
    const ctx = makeMockCtx();
    ctx.enemyGruntsRef.current = [foe(9, 5)];

    const unit = tick(
      ctx,
      holder({
        state: 'attacking',
        attacking: { targetType: 'grunt', gruntId: 7 },
      }),
      1
    );

    expect(unit).toMatchObject({
      x: 5,
      y: 5,
      state: 'idle',
      attacking: null,
      movingTo: null,
      path: [],
    });
  });

  it('does not flicker on a lurker beyond lurker reach', () => {
    const ctx = makeMockCtx();
    ctx.enemyLurkersRef.current = [foe(6.7, 5)];

    const unit = tick(ctx, holder(), 1);

    expect(unit).toMatchObject({ state: 'idle', attacking: null });
  });

  it.each(['idle', 'moving'] as const)(
    'attacks a reachable ordered target left over on a %s unit',
    state => {
      const ctx = makeMockCtx();
      ctx.enemyTowersRef.current = [foe(6, 5)];

      const unit = tick(
        ctx,
        holder({
          state,
          movingTo: state === 'moving' ? { x: 9, y: 9 } : null,
          attacking: { targetType: 'enemyTower', towerId: 7 },
        }),
        2
      );
      vi.runAllTimers();

      expect(ctx.setEnemyTowers).toHaveBeenCalled();
      expect(unit).toMatchObject({ x: 5, y: 5, movingTo: null });
    }
  );

  it('forgets an ordered target out of reach and stays put', () => {
    const ctx = makeMockCtx();
    ctx.enemyTowersRef.current = [foe(15, 5)];

    const unit = tick(
      ctx,
      holder({ attacking: { targetType: 'enemyTower', towerId: 7 } }),
      2
    );

    expect(unit).toMatchObject({
      x: 5,
      y: 5,
      state: 'idle',
      attacking: null,
      movingTo: null,
    });
  });

  it('does not strike the enemy barn from a leftover order', () => {
    const ctx = makeMockCtx();

    const unit = tick(
      ctx,
      holder({ attacking: { targetType: 'enemyBarn' } }),
      2
    );
    vi.runAllTimers();

    expect(ctx.setWorkers).not.toHaveBeenCalled();
    expect(unit).toMatchObject({ state: 'idle', attacking: null });
  });

  it('lets a holding catapult auto-fire', () => {
    const ctx = makeMockCtx();
    ctx.enemyGruntsRef.current = [foe(7, 5)];

    tick(ctx, holder({ unitType: 'catapult' }), 1);
    vi.runAllTimers();

    expect(ctx.setEnemyGrunts).toHaveBeenCalled();
  });

  it('runs building repair for a holding unit that is repairing', () => {
    const ctx = makeMockCtx();

    tick(ctx, holder({ state: 'repairing', repairing: { buildingId: 1 } }), 1);
    vi.runAllTimers();

    expect(ctx.setPlacedBuildings).toHaveBeenCalled();
  });
});
