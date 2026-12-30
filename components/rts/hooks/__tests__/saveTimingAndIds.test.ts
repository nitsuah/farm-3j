import { renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { writeSave } from '../../game/persistence';
import { makeUnit, nextUnitId } from '../../game/units';
import { useGameSave } from '../useGameSave';
import type { RTSGameStateReturn } from '../useRTSGameState';

vi.mock('../../game/persistence', () => ({ writeSave: vi.fn() }));

const unit = (id: number) => makeUnit(id, 3, 3, 'farmer');

describe('new unit ids', () => {
  it('skip units in the barn and in towers', () => {
    expect(nextUnitId([unit(1)], [unit(5)], {})).toBe(6);
    expect(nextUnitId([unit(1)], [unit(2)], { 4: [unit(7)] })).toBe(8);
    expect(nextUnitId([], [], {})).toBe(1);
  });
});

describe('autosave', () => {
  afterEach(() => vi.useRealTimers());

  it('fires every 30 s while income keeps changing', () => {
    vi.useFakeTimers();
    const ref = (current: unknown) => ({ current });
    const state = {
      workersRef: ref([]),
      garrisonedRef: ref([]),
      towerGarrisonRef: ref({}),
      trainingQueueRef: ref([]),
      placedBuildingsRef: ref([]),
      treesRef: ref([]),
      goldMinesRef: ref([]),
      stoneNodesRef: ref([]),
      buildingIdRef: ref(1),
      upgradesRef: ref({}),
      waveRef: ref(0),
      playerBarnHpRef: ref(100),
      heroXpRef: ref(null),
      gameOver: null,
    };
    const { rerender } = renderHook(
      (gold: number) =>
        useGameSave(
          { ...state, resources: { gold } } as unknown as RTSGameStateReturn,
          undefined,
          0
        ),
      { initialProps: 0 }
    );
    for (let second = 1; second <= 60; second++) {
      vi.advanceTimersByTime(1000);
      rerender(second);
    }
    expect(writeSave).toHaveBeenCalledTimes(2);
    expect(vi.mocked(writeSave).mock.lastCall![0].resources.gold).toBe(59);
  });
});
