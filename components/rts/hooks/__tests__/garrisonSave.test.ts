import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { writeSave } from '../../game/persistence';
import type { PlacedBuilding, SaveData } from '../../game/types';
import { makeUnit } from '../../game/units';
import { useGarrisonHeroState } from '../state/useGarrisonHeroState';
import { useUnitState } from '../state/useUnitState';
import { useGameSave } from '../useGameSave';
import type { RTSGameStateReturn } from '../useRTSGameState';

vi.mock('../../game/persistence', () => ({ writeSave: vi.fn() }));

const tower = { id: 4, type: 'watchtower' } as PlacedBuilding;

// Saves a match with these garrisons, then loads what was written.
function reload(
  garrisons: Partial<RTSGameStateReturn>,
  buildings: PlacedBuilding[] = [tower]
) {
  const ref = (current: unknown) => ({ current });
  const { garrisoned = [], towerGarrison = {} } = garrisons;
  const { result } = renderHook(() =>
    useGameSave(
      {
        workersRef: ref([]),
        placedBuildingsRef: ref(buildings),
        heroXpRef: ref(null),
        gameOver: false,
        treesRef: ref([]),
        goldMinesRef: ref([]),
        stoneNodesRef: ref([]),
        buildingIdRef: ref(5),
        upgradesRef: ref({}),
        waveRef: ref(2),
        playerBarnHpRef: ref(100),
        garrisonedRef: ref(garrisoned),
        towerGarrisonRef: ref(towerGarrison),
        trainingQueueRef: ref([]),
        heroRecruited: !!garrisons.heroRecruited,
      } as unknown as RTSGameStateReturn,
      undefined,
      1
    )
  );
  act(() => result.current.doSave());
  const save = JSON.parse(
    JSON.stringify(vi.mocked(writeSave).mock.lastCall![0])
  ) as SaveData;
  return renderHook(() => ({
    ...useGarrisonHeroState(save),
    workers: useUnitState(save).workers,
  })).result.current;
}

const unit = (id: number, type: Parameters<typeof makeUnit>[3]) => ({
  ...makeUnit(id, 3, 3, type),
  xp: 40,
});

describe('garrisons across a reload', () => {
  it('keeps the barn garrison, without spawning a fresh crew', () => {
    const state = reload({ garrisoned: [unit(1, 'swordsman')] });
    expect(state.garrisoned).toMatchObject([
      { id: 1, unitType: 'swordsman', xp: 40 },
    ]);
    expect(state.workers).toEqual([]);
  });

  it('keeps a tower garrison', () => {
    const state = reload({ towerGarrison: { 4: [unit(2, 'farmer')] } });
    expect(state.towerGarrison[4]).toMatchObject([{ id: 2 }]);
  });

  it('drops the units of a tower that is gone', () => {
    const state = reload({ towerGarrison: { 4: [unit(2, 'farmer')] } }, []);
    expect(state.towerGarrison).toEqual({});
  });

  it('does not treat a garrisoned hero as fallen', () => {
    const state = reload({
      garrisoned: [unit(3, 'hero')],
      heroRecruited: true,
    });
    expect(state.garrisoned).toMatchObject([{ unitType: 'hero' }]);
    expect(state.heroReviveAt).toBeNull();
  });
});
