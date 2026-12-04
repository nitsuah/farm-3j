// Watchtower and barn garrison.

import { useCallback } from 'react';

import { BARN_POS, GARRISON_CAP } from '../../game/constants';
import { Snd } from '../../game/sound';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useGarrisonHandlers(
  ctx: RTSGameContext,
  ui: RTSHandlerContext
) {
  const {
    addFloatingText,
    garrisonedRef,
    setGarrisoned,
    setResources,
    setWorkers,
    towerGarrisonRef,
  } = ctx;
  const { setTowerGarrison } = ui;

  const handleTowerGarrison = useCallback(
    (towerId: number, tx: number, ty: number) => {
      const TOWER_CAP = 3;
      setWorkers(ws => {
        const current = towerGarrisonRef.current[towerId] ?? [];
        const slots = TOWER_CAP - current.length;
        if (slots <= 0) return ws;
        const selected = ws
          .filter(
            w =>
              w.selected &&
              w.unitType !== 'catapult' &&
              w.unitType !== 'trebuchet'
          )
          .slice(0, slots);
        if (selected.length === 0) return ws;
        const ids = new Set(selected.map(w => w.id));
        setTowerGarrison(tg => ({
          ...tg,
          [towerId]: [
            ...(tg[towerId] ?? []),
            ...selected.map(w => ({
              ...w,
              selected: false,
              state: 'idle' as const,
              movingTo: null,
              path: [],
              gathering: null,
              attacking: null,
              repairing: null,
              patrol: null,
              attackMove: false,
              attackMoveTarget: null,
            })),
          ],
        }));
        setResources(r => ({ ...r, food: r.food - selected.length }));
        addFloatingText(tx, ty, `+${selected.length} 🏰`, '#22d3ee');
        return ws.filter(w => !ids.has(w.id));
      });
    },
    [addFloatingText]
  );

  const handleTowerDeploy = useCallback(
    (towerId: number, tx: number, ty: number) => {
      const units = towerGarrisonRef.current[towerId] ?? [];
      if (units.length === 0) return;
      setTowerGarrison(tg => {
        const next = { ...tg };
        delete next[towerId];
        return next;
      });
      setWorkers(ws => [
        ...ws,
        ...units.map((u, i) => ({
          ...u,
          x: tx + (i % 2 === 0 ? -1 : 1),
          y: ty + Math.floor(i / 2),
          selected: false,
        })),
      ]);
      setResources(r => ({ ...r, food: r.food + units.length }));
    },
    []
  );

  // Barn garrison

  const handleGarrison = useCallback(() => {
    setWorkers(ws => {
      const slots = GARRISON_CAP - garrisonedRef.current.length;
      if (slots <= 0) return ws;
      const toGarrison = ws.filter(w => w.selected).slice(0, slots);
      if (toGarrison.length === 0) return ws;
      Snd.garrison();
      const ids = new Set(toGarrison.map(w => w.id));
      setGarrisoned(g => [
        ...g,
        ...toGarrison.map(w => ({
          ...w,
          selected: false,
          state: 'idle' as const,
          movingTo: null,
          path: [],
          gathering: null,
          attacking: null,
          repairing: null,
          patrol: null,
        })),
      ]);
      setResources(r => ({ ...r, food: r.food - toGarrison.length }));
      return ws.filter(w => !ids.has(w.id));
    });
  }, []);

  const handleUngarrison = useCallback(() => {
    const units = garrisonedRef.current;
    if (units.length === 0) return;
    setGarrisoned([]);
    setWorkers(ws => {
      const newId = Math.max(...ws.map(w => w.id), ...units.map(u => u.id), 0);
      void newId;
      const deployed = units.map((u, i) => ({
        ...u,
        x: BARN_POS.x + (i % 3) - 1,
        y: BARN_POS.y + Math.floor(i / 3) + 1,
      }));
      setResources(r => ({ ...r, food: r.food + units.length }));
      return [...ws, ...deployed];
    });
  }, []);

  return {
    handleTowerGarrison,
    handleTowerDeploy,
    handleGarrison,
    handleUngarrison,
  };
}
