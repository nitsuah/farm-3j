// Map queries used by building placement and JSX.

import { useCallback } from 'react';

import { BARN_POS, ENEMY_BARN_POS, GRID_SIZE } from '../../game/constants';
import { TROUGH_POS } from '../../game/animals';
import { INITIAL_TILES } from '../../game/map';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useMapHelpers(ctx: RTSGameContext, ui: RTSHandlerContext) {
  const { placedBuildings } = ctx;
  const { svgRef, trees, goldMines, stoneNodes } = ui;

  const isTileOccupied = useCallback(
    (x: number, y: number): boolean => {
      if (x < 0 || y < 0 || x >= GRID_SIZE || y >= GRID_SIZE) return true;
      if (INITIAL_TILES[x]?.[y] === 'water') return true;
      if (x === BARN_POS.x && y === BARN_POS.y) return true;
      if (x === TROUGH_POS.x && y === TROUGH_POS.y) return true;
      if (x === ENEMY_BARN_POS.x && y === ENEMY_BARN_POS.y) return true;
      if (trees.some(t => t.x === x && t.y === y && t.amount > 0)) return true;
      if (goldMines.some(m => m.x === x && m.y === y && m.amount > 0))
        return true;
      if (stoneNodes.some(s => s.x === x && s.y === y && s.amount > 0))
        return true;
      if (placedBuildings.some(b => b.x === x && b.y === y)) return true;
      return false;
    },
    [trees, goldMines, stoneNodes, placedBuildings]
  );

  const clientToSvg = useCallback((cx: number, cy: number) => {
    const svg = svgRef.current;
    if (!svg) return null;
    const pt = svg.createSVGPoint();
    pt.x = cx;
    pt.y = cy;
    const ctm = svg.getScreenCTM();
    if (!ctm) return null;
    return pt.matrixTransform(ctm.inverse());
  }, []);

  return { isTileOccupied, clientToSvg };
}
