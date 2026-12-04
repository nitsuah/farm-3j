// Gathering: return when full, otherwise schedule the next harvest tick.

import type { WorkerState } from '../../../game/types';
import {
  BARN_POS,
  CARRY_CAP,
  GATHER_INTERVAL_MS,
  LUMBER_SHED_BONUS_MS,
} from '../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../game/map';
import { aStar } from '../../../game/pathfinding';
import type { WorkerTickEnv } from './env';

export function tickGathering(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState | null {
  const { gatherT } = env;
  const {
    gatherTimeoutsRef,
    goldMinesRef,
    harvestBoonRef,
    placedBuildingsRef,
    shrinePlentyBuffRef,
    stoneNodesRef,
    treesRef,
    upgradesRef,
    addFloatingText,
    setGoldMines,
    setStoneNodes,
    setTrees,
    setWorkers,
  } = env.ctx;
  if (w.state === 'gathering' && w.gathering) {
    const gType = w.gathering.type;
    if (gType === 'tree') {
      if (w.carrying.lumber >= CARRY_CAP) {
        const sheds = placedBuildingsRef.current.filter(
          b => b.type === 'lumberShed' && b.hp > 0
        );
        const dropSite =
          sheds.reduce<{ x: number; y: number } | null>((best, s) => {
            const d = tileDist(w.x, w.y, s.x, s.y);
            return !best || d < tileDist(w.x, w.y, best.x, best.y)
              ? { x: s.x, y: s.y }
              : best;
          }, null) ?? BARN_POS;
        const p = aStar(
          INITIAL_TILES,
          { x: Math.round(w.x), y: Math.round(w.y) },
          dropSite
        );
        return {
          ...w,
          state: 'returning',
          movingTo: p[0] ?? dropSite,
          path: p.slice(1),
        };
      }
      if (!gatherT[w.id]) {
        const lumberShedCount = placedBuildingsRef.current.filter(
          b => b.type === 'lumberShed'
        ).length;
        const boonDiv = harvestBoonRef.current ? 2 : 1;
        const plentyDiv = shrinePlentyBuffRef.current ? 1.15 : 1;
        const gatherMs = Math.max(
          400,
          (GATHER_INTERVAL_MS -
            upgradesRef.current.swiftHarvest * 200 -
            lumberShedCount * LUMBER_SHED_BONUS_MS) /
            boonDiv /
            plentyDiv
        );
        gatherT[w.id] = window.setTimeout(() => {
          delete gatherTimeoutsRef.current[w.id];
          const idx = w.gathering!.idx;
          setWorkers(ws2 =>
            ws2.map(w2 => {
              if (w2.id !== w.id || w2.state !== 'gathering' || !w2.gathering)
                return w2;
              if (
                (treesRef.current[idx]?.amount ?? 0) > 0 &&
                w2.carrying.lumber < CARRY_CAP
              ) {
                setTrees(ts =>
                  ts.map((t, i) => {
                    if (i !== idx) return t;
                    const next = Math.max(0, t.amount - CARRY_CAP);
                    if (next === 0)
                      addFloatingText(t.x, t.y, '🌲 Depleted!', '#92400e');
                    return { ...t, amount: next };
                  })
                );
                const sheds2 = placedBuildingsRef.current.filter(
                  b => b.type === 'lumberShed' && b.hp > 0
                );
                const dropSite2 =
                  sheds2.reduce<{ x: number; y: number } | null>((best, s) => {
                    const d = tileDist(w2.x, w2.y, s.x, s.y);
                    return !best || d < tileDist(w2.x, w2.y, best.x, best.y)
                      ? { x: s.x, y: s.y }
                      : best;
                  }, null) ?? BARN_POS;
                const p = aStar(
                  INITIAL_TILES,
                  { x: Math.round(w2.x), y: Math.round(w2.y) },
                  dropSite2
                );
                return {
                  ...w2,
                  carrying: {
                    gold: 0,
                    lumber: w2.carrying.lumber + CARRY_CAP,
                    stone: 0,
                  },
                  state: 'returning',
                  movingTo: p[0] ?? dropSite2,
                  path: p.slice(1),
                };
              }
              return w2;
            })
          );
        }, gatherMs);
      }
    } else if (gType === 'gold') {
      if (w.carrying.gold >= CARRY_CAP) {
        const p = aStar(
          INITIAL_TILES,
          { x: Math.round(w.x), y: Math.round(w.y) },
          BARN_POS
        );
        return {
          ...w,
          state: 'returning',
          movingTo: p[0] ?? BARN_POS,
          path: p.slice(1),
        };
      }
      if (!gatherT[w.id]) {
        const gatherMs = Math.max(
          400,
          (GATHER_INTERVAL_MS - upgradesRef.current.swiftHarvest * 200) /
            (harvestBoonRef.current ? 2 : 1) /
            (shrinePlentyBuffRef.current ? 1.15 : 1)
        );
        const mineIdx = w.gathering.idx;
        gatherT[w.id] = window.setTimeout(() => {
          delete gatherTimeoutsRef.current[w.id];
          setWorkers(ws2 =>
            ws2.map(w2 => {
              if (w2.id !== w.id || w2.state !== 'gathering' || !w2.gathering)
                return w2;
              const mine = goldMinesRef.current[mineIdx];
              if (mine && mine.amount > 0 && w2.carrying.gold < CARRY_CAP) {
                setGoldMines(gms =>
                  gms.map((gm, i) => {
                    if (i !== mineIdx) return gm;
                    const next = Math.max(0, gm.amount - CARRY_CAP);
                    if (next === 0)
                      addFloatingText(
                        gm.x,
                        gm.y,
                        '🪙 Mine Depleted!',
                        '#92400e'
                      );
                    return { ...gm, amount: next };
                  })
                );
                const camps = placedBuildingsRef.current.filter(
                  b => b.type === 'miningCamp' && b.hp > 0
                );
                const goldDrop =
                  camps.reduce<{ x: number; y: number } | null>((best, c) => {
                    const d = tileDist(w2.x, w2.y, c.x, c.y);
                    return !best || d < tileDist(w2.x, w2.y, best.x, best.y)
                      ? { x: c.x, y: c.y }
                      : best;
                  }, null) ?? BARN_POS;
                const p = aStar(
                  INITIAL_TILES,
                  { x: Math.round(w2.x), y: Math.round(w2.y) },
                  goldDrop
                );
                return {
                  ...w2,
                  carrying: {
                    gold: w2.carrying.gold + CARRY_CAP,
                    lumber: 0,
                    stone: 0,
                  },
                  state: 'returning',
                  movingTo: p[0] ?? goldDrop,
                  path: p.slice(1),
                };
              }
              return w2;
            })
          );
        }, gatherMs);
      }
    } else if (gType === 'stone') {
      if (w.carrying.stone >= CARRY_CAP) {
        const stoneCamps = placedBuildingsRef.current.filter(
          b => b.type === 'miningCamp' && b.hp > 0
        );
        const stoneDrop =
          stoneCamps.reduce<{ x: number; y: number } | null>((best, c) => {
            const d = tileDist(w.x, w.y, c.x, c.y);
            return !best || d < tileDist(w.x, w.y, best.x, best.y)
              ? { x: c.x, y: c.y }
              : best;
          }, null) ?? BARN_POS;
        const p = aStar(
          INITIAL_TILES,
          { x: Math.round(w.x), y: Math.round(w.y) },
          stoneDrop
        );
        return {
          ...w,
          state: 'returning',
          movingTo: p[0] ?? stoneDrop,
          path: p.slice(1),
        };
      }
      if (!gatherT[w.id]) {
        const idx = w.gathering.idx;
        const gatherMs = Math.max(
          400,
          (GATHER_INTERVAL_MS - upgradesRef.current.swiftHarvest * 200) /
            (harvestBoonRef.current ? 2 : 1) /
            (shrinePlentyBuffRef.current ? 1.15 : 1)
        );
        gatherT[w.id] = window.setTimeout(() => {
          delete gatherTimeoutsRef.current[w.id];
          setWorkers(ws2 =>
            ws2.map(w2 => {
              if (w2.id !== w.id || w2.state !== 'gathering' || !w2.gathering)
                return w2;
              if (
                (stoneNodesRef.current[idx]?.amount ?? 0) > 0 &&
                w2.carrying.stone < CARRY_CAP
              ) {
                setStoneNodes(ns =>
                  ns.map((n, i) => {
                    if (i !== idx) return n;
                    const next = Math.max(0, n.amount - CARRY_CAP);
                    if (next === 0)
                      addFloatingText(
                        n.x,
                        n.y,
                        '🪨 Quarry Depleted!',
                        '#92400e'
                      );
                    return { ...n, amount: next };
                  })
                );
                const stoneCamps2 = placedBuildingsRef.current.filter(
                  b => b.type === 'miningCamp' && b.hp > 0
                );
                const stoneDrop2 =
                  stoneCamps2.reduce<{ x: number; y: number } | null>(
                    (best, c) => {
                      const d = tileDist(w2.x, w2.y, c.x, c.y);
                      return !best || d < tileDist(w2.x, w2.y, best.x, best.y)
                        ? { x: c.x, y: c.y }
                        : best;
                    },
                    null
                  ) ?? BARN_POS;
                const p = aStar(
                  INITIAL_TILES,
                  { x: Math.round(w2.x), y: Math.round(w2.y) },
                  stoneDrop2
                );
                return {
                  ...w2,
                  carrying: {
                    gold: 0,
                    lumber: 0,
                    stone: w2.carrying.stone + CARRY_CAP,
                  },
                  state: 'returning',
                  movingTo: p[0] ?? stoneDrop2,
                  path: p.slice(1),
                };
              }
              return w2;
            })
          );
        }, gatherMs);
      }
    }
  }
  return null;
}
