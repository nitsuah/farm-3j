'use client';
import type { SaveSlot } from '../game/persistence';
import type { DifficultyConfig } from '../RTSGameRoot';
import { DEFAULT_TREES, DEFAULT_GOLD_MINES } from './defaultWorld';
import { useBuildingState } from './state/useBuildingState';
import { useEconomyState } from './state/useEconomyState';
import { useEnemyState } from './state/useEnemyState';
import { useGarrisonHeroState } from './state/useGarrisonHeroState';
import { useLootState } from './state/useLootState';
import { useMapState } from './state/useMapState';
import { useMatchState } from './state/useMatchState';
import { useProgressionState } from './state/useProgressionState';
import { useResourceState } from './state/useResourceState';
import { useRuntimeRefs } from './state/useRuntimeRefs';
import { useUnitState } from './state/useUnitState';

export { DEFAULT_TREES, DEFAULT_GOLD_MINES };
export { makeWorker, makeCreeps } from './state/factories';

export function useRTSGameState(
  slot: SaveSlot,
  difficulty: DifficultyConfig | undefined
) {
  // The domain hooks are called in a fixed order: it is also the order in which
  // their state is declared and their effects run.
  const map = useMapState(slot);
  const { INITIAL_SAVE } = map;
  const buildings = useBuildingState(INITIAL_SAVE);
  const stockpile = useResourceState(INITIAL_SAVE, difficulty);
  const units = useUnitState(INITIAL_SAVE);
  const enemies = useEnemyState(INITIAL_SAVE);
  const loot = useLootState();
  const match = useMatchState(INITIAL_SAVE);
  const garrisonHero = useGarrisonHeroState(INITIAL_SAVE);
  const progression = useProgressionState(INITIAL_SAVE);
  const economy = useEconomyState(stockpile.resources, INITIAL_SAVE);
  const runtime = useRuntimeRefs();

  // ---------------------------------------------------------------------------
  // Return all state, setters, and refs
  // ---------------------------------------------------------------------------
  return {
    ...map,
    ...buildings,
    ...stockpile,
    ...units,
    ...enemies,
    ...loot,
    ...match,
    ...garrisonHero,
    ...progression,
    ...economy,
    ...runtime,
  };
}

export type RTSGameStateReturn = ReturnType<typeof useRTSGameState>;
