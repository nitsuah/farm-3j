/**
 * "Inventory full" feedback in the hero auto-pickup (useCombatResolution).
 * useCombatResolution has no React hooks inside, so it is called directly.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { HERO_MAX_ITEMS } from '../../game/constants';
import { useCombatResolution } from '../useCombatResolution';
import { makeDroppedItem, makeMockCtx, makeWorker } from './makeMockCtx';

function fullInventoryCtx(
  itemId: 'boots_speed' | 'tome_xp' = 'boots_speed'
): ReturnType<typeof makeMockCtx> {
  const ctx = makeMockCtx();
  ctx.workersRef.current = [
    makeWorker({ id: 99, hp: 100, x: 5, y: 5, unitType: 'hero' }),
  ];
  ctx.droppedItemsRef.current = [
    makeDroppedItem({ id: 4, itemId, x: 5, y: 5 }),
  ];
  ctx.heroItemsRef.current = Array.from(
    { length: HERO_MAX_ITEMS },
    (_, i) => ({
      id: 100 + i,
      itemId: 'boots_speed' as const,
    })
  );
  return ctx;
}

function fullNotices(ctx: ReturnType<typeof makeMockCtx>) {
  return vi
    .mocked(ctx.addFloatingText)
    .mock.calls.filter(([, , text]) => text.includes('Inventory full'));
}

describe('hero pickup with a full inventory', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(10_000);
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows "Inventory full" at the hero tile and leaves the item on the ground', () => {
    const ctx = fullInventoryCtx();
    useCombatResolution(ctx)(1 / 60);
    expect(ctx.addFloatingText).toHaveBeenCalledWith(
      5,
      5,
      'Inventory full',
      expect.any(String)
    );
    expect(ctx.setHeroItems).not.toHaveBeenCalled();
    expect(ctx.setDroppedItems).not.toHaveBeenCalled();
    expect(ctx.pendingPickupRef.current.has(4)).toBe(false);
  });

  it('shows the notice once per 2s, not once per frame', () => {
    const ctx = fullInventoryCtx();
    const tick = useCombatResolution(ctx);
    tick(1 / 60);
    vi.setSystemTime(10_000 + 1999);
    tick(1 / 60);
    expect(fullNotices(ctx)).toHaveLength(1);
    vi.setSystemTime(10_000 + 2000);
    tick(1 / 60);
    expect(fullNotices(ctx)).toHaveLength(2);
  });

  it('keeps the throttle when the tick function is recreated (re-render)', () => {
    const ctx = fullInventoryCtx();
    useCombatResolution(ctx)(1 / 60);
    useCombatResolution(ctx)(1 / 60);
    expect(fullNotices(ctx)).toHaveLength(1);
  });

  it('shows no notice when there is room', () => {
    const ctx = fullInventoryCtx();
    ctx.heroItemsRef.current = [];
    useCombatResolution(ctx)(1 / 60);
    expect(fullNotices(ctx)).toHaveLength(0);
    expect(ctx.setHeroItems).toHaveBeenCalledTimes(1);
  });

  it('still picks up tome_xp with a full inventory, with no notice', () => {
    const ctx = fullInventoryCtx('tome_xp');
    useCombatResolution(ctx)(1 / 60);
    expect(fullNotices(ctx)).toHaveLength(0);
    expect(ctx.setWorkers).toHaveBeenCalledTimes(1);
    expect(ctx.setDroppedItems).toHaveBeenCalledTimes(1);
  });
});