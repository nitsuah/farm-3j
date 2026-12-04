import { useState, useEffect, useRef, useMemo } from 'react';

import { BARN_POS, BARN_VISION, GRID_SIZE } from '../../game/constants';
import { computeVisible, INITIAL_TILES } from '../../game/map';
import { loadSave, loadSaveSync, type SaveSlot } from '../../game/persistence';
import type { SaveData, TileType } from '../../game/types';

// Save loading, terrain tiles and fog of war.
export function useMapState(slot: SaveSlot) {
  // ---- Load save once per mount ----
  const [INITIAL_SAVE] = useState<SaveData | null>(() => loadSaveSync(slot));

  // Background cloud-save sync: if a newer cloud save exists, mirror it to
  // localStorage for the next session (does not affect current game state).
  useEffect(() => {
    loadSave(slot).catch(() => {}); // intentional: only sync from cloud once on mount
  }, []); // eslint-disable-line

  // ---- Tiles ----
  const tiles = useMemo<TileType[][]>(() => INITIAL_TILES, []);

  // ---- Fog ----
  const [fogExplored, setFogExplored] = useState<boolean[][]>(() => {
    const saved = INITIAL_SAVE?.fogExplored;
    if (saved && saved.length === GRID_SIZE && saved[0]?.length === GRID_SIZE)
      return saved;
    return computeVisible([{ x: BARN_POS.x, y: BARN_POS.y, r: BARN_VISION }]);
  });
  const fogExploredRef = useRef(fogExplored);
  const [fogVisible, setFogVisible] = useState<boolean[][]>(() =>
    computeVisible([{ x: BARN_POS.x, y: BARN_POS.y, r: BARN_VISION }])
  );
  const fogVisibleRef = useRef(fogVisible);
  useEffect(() => {
    fogExploredRef.current = fogExplored;
  }, [fogExplored]);
  useEffect(() => {
    fogVisibleRef.current = fogVisible;
  }, [fogVisible]);

  return {
    // Save
    INITIAL_SAVE,
    // Tiles
    tiles,
    // Fog
    fogExplored,
    setFogExplored,
    fogExploredRef,
    fogVisible,
    setFogVisible,
    fogVisibleRef,
  };
}
