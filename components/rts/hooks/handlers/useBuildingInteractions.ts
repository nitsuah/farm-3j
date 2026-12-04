// Assisting, cancelling and repairing placed buildings.

import type React from 'react';
import { useCallback } from 'react';

import { BUILDING_COSTS } from '../../game/constants';
import { aStar } from '../../game/pathfinding';
import { INITIAL_TILES } from '../../game/map';
import type { RTSGameContext } from '../context';

export function useBuildingInteractions(
  ctx: RTSGameContext,
  anySelected: boolean
) {
  const { addFloatingText, setPlacedBuildings, setResources, setWorkers } = ctx;

  const handleAssistConstruction = useCallback(
    (buildingId: number, bx: number, by: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (anySelected) {
        // Send selected farmers to assist
        const target = { x: bx, y: by };
        setWorkers(ws =>
          ws.map(w => {
            if (!w.selected || w.unitType !== 'farmer') return w;
            const start = { x: Math.round(w.x), y: Math.round(w.y) };
            const path = aStar(INITIAL_TILES, start, target);
            return {
              ...w,
              movingTo: path[0] ?? target,
              path: path.slice(1),
              gathering: null,
              attacking: null,
              repairing: null,
              assistBuildId: buildingId,
              patrol: null,
              state: 'moving' as const,
            };
          })
        );
        addFloatingText(bx, by, '🔨 Assist!', '#fbbf24');
      } else {
        // Cancel construction — 50% resource refund
        setPlacedBuildings(bs => {
          const b = bs.find(x => x.id === buildingId);
          if (!b) return bs;
          const cost = BUILDING_COSTS[b.type];
          if (cost) {
            setResources(r => ({
              ...r,
              gold: r.gold + Math.floor(cost.gold * 0.5),
              lumber: r.lumber + Math.floor(cost.lumber * 0.5),
              stone: r.stone + Math.floor(cost.stone * 0.5),
            }));
          }
          setWorkers(ws =>
            ws.map(w =>
              w.assistBuildId === buildingId
                ? { ...w, assistBuildId: undefined, state: 'idle' as const }
                : w
            )
          );
          addFloatingText(bx, by, '❌ Cancelled', '#f87171');
          return bs.filter(x => x.id !== buildingId);
        });
      }
    },
    [anySelected, addFloatingText]
  );

  const handleRepairBuilding = useCallback(
    (buildingId: number, bx: number, by: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const target = { x: bx, y: by };
      setWorkers(ws =>
        ws.map(w => {
          if (
            !w.selected ||
            w.unitType === 'catapult' ||
            w.unitType === 'trebuchet'
          )
            return w;
          const start = { x: Math.round(w.x), y: Math.round(w.y) };
          const path = aStar(INITIAL_TILES, start, target);
          return {
            ...w,
            movingTo: path[0] ?? target,
            path: path.slice(1),
            gathering: null,
            attacking: null,
            repairing: { buildingId },
            patrol: null,
            state: 'moving' as const,
          };
        })
      );
    },
    [anySelected]
  );

  return { handleAssistConstruction, handleRepairBuilding };
}
