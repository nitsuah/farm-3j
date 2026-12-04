import { useState, useEffect, useRef } from 'react';

import { BUILDING_MAX_HP } from '../../game/constants';
import type { PlacedBuilding, SaveData } from '../../game/types';

// Player-placed buildings.
export function useBuildingState(INITIAL_SAVE: SaveData | null) {
  // ---- Buildings ----
  const [placedBuildings, setPlacedBuildings] = useState<PlacedBuilding[]>(() =>
    (INITIAL_SAVE?.placedBuildings ?? []).map((b: PlacedBuilding) =>
      b.hp != null
        ? b
        : {
            ...b,
            hp: BUILDING_MAX_HP[b.type] ?? 100,
            maxHp: BUILDING_MAX_HP[b.type] ?? 100,
          }
    )
  );
  const buildingIdRef = useRef(INITIAL_SAVE?.buildingNextId ?? 1);
  const placedBuildingsRef = useRef(placedBuildings);
  useEffect(() => {
    placedBuildingsRef.current = placedBuildings;
  }, [placedBuildings]);

  return {
    // Buildings
    placedBuildings,
    setPlacedBuildings,
    buildingIdRef,
    placedBuildingsRef,
  };
}
