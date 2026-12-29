// SVG mouse handlers: building placement and drag selection.

import type React from 'react';
import { useCallback } from 'react';

import {
  BUILDING_COSTS,
  BUILDING_MAX_HP,
  TILE_SIZE,
} from '../../game/constants';
import { tileAtPoint, tileToSvg } from '../../game/map';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useBuildingPlacement(
  ctx: RTSGameContext,
  ui: RTSHandlerContext,
  {
    clientToSvg,
    isTileOccupied,
  }: {
    clientToSvg: (cx: number, cy: number) => DOMPoint | null;
    isTileOccupied: (x: number, y: number) => boolean;
  }
) {
  const { setPlacedBuildings, setResources, setWorkers } = ctx;
  const {
    buildMode,
    setBuildMode,
    setGhostTile,
    setDragBox,
    isDraggingRef,
    buildingIdRef,
    resources,
    setSelectedType,
  } = ui;

  const handleSvgMouseDown = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (e.button !== 0 || buildMode) return;
      const coords = clientToSvg(e.clientX, e.clientY);
      if (!coords) return;
      isDraggingRef.current = true;
      setDragBox({
        start: { x: coords.x, y: coords.y },
        end: { x: coords.x, y: coords.y },
      });
    },
    [clientToSvg, buildMode]
  );

  const handleSvgMouseMove = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (buildMode) {
        const coords = clientToSvg(e.clientX, e.clientY);
        if (coords) {
          const { tx, ty } = tileAtPoint(coords.x, coords.y);
          setGhostTile({ x: tx, y: ty });
        }
        return;
      }
      if (!isDraggingRef.current) return;
      const coords = clientToSvg(e.clientX, e.clientY);
      if (coords)
        setDragBox(db =>
          db ? { ...db, end: { x: coords.x, y: coords.y } } : null
        );
    },
    [clientToSvg, buildMode]
  );

  const handleSvgMouseUp = useCallback(
    (e: React.MouseEvent<SVGSVGElement>) => {
      if (buildMode && e.button === 0) {
        const coords = clientToSvg(e.clientX, e.clientY);
        if (coords) {
          const { tx, ty } = tileAtPoint(coords.x, coords.y);
          if (!isTileOccupied(tx, ty)) {
            const cost = BUILDING_COSTS[buildMode];
            if (
              resources.gold >= cost.gold &&
              resources.lumber >= cost.lumber &&
              resources.stone >= cost.stone
            ) {
              setResources(r => ({
                ...r,
                gold: r.gold - cost.gold,
                lumber: r.lumber - cost.lumber,
                stone: r.stone - cost.stone,
              }));
              setPlacedBuildings(bs => {
                const maxHp = BUILDING_MAX_HP[buildMode];
                return [
                  ...bs,
                  {
                    id: buildingIdRef.current++,
                    type: buildMode,
                    x: tx,
                    y: ty,
                    hp: 1,
                    maxHp,
                    constructing: true,
                    constructedAt: Date.now(),
                  },
                ];
              });
            }
            setBuildMode(null);
            setGhostTile(null);
          }
        }
        return;
      }
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setDragBox(db => {
        if (!db) return null;
        const coords = clientToSvg(e.clientX, e.clientY);
        const end = coords ?? db.end;
        if (
          Math.abs(end.x - db.start.x) > 8 ||
          Math.abs(end.y - db.start.y) > 8
        ) {
          const minX = Math.min(db.start.x, end.x),
            maxX = Math.max(db.start.x, end.x);
          const minY = Math.min(db.start.y, end.y),
            maxY = Math.max(db.start.y, end.y);
          setWorkers(ws => {
            const hit = ws.filter(w => {
              const { isoX, isoY } = tileToSvg(w.x, w.y);
              const wx = isoX + TILE_SIZE / 2,
                wy = isoY + 18;
              return wx >= minX && wx <= maxX && wy >= minY && wy <= maxY;
            });
            if (hit.length === 0) return ws;
            setSelectedType('worker');
            const hitIds = new Set(hit.map(w => w.id));
            return ws.map(w => ({ ...w, selected: hitIds.has(w.id) }));
          });
        }
        return null;
      });
    },
    [clientToSvg, buildMode, isTileOccupied]
  );

  return { handleSvgMouseDown, handleSvgMouseMove, handleSvgMouseUp };
}
