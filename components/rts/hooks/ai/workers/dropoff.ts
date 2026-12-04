// Resource deposit for returning workers and the choice of their next node.

import type { ResourceNode, WorkerState } from '../../../game/types';
import { BARN_POS } from '../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../game/map';
import { aStar } from '../../../game/pathfinding';
import { Snd } from '../../../game/sound';
import type { WorkerTickEnv } from './env';

// `epsilon` is the arrival tolerance used by tickMovement.
export function depositAtDropoff(
  w: WorkerState,
  env: WorkerTickEnv,
  epsilon: number
): WorkerState | null {
  const { curTrees, curGoldMines, curStone } = env;
  const {
    incomeAccRef,
    placedBuildingsRef,
    upkeepMultRef,
    setResources,
    setTotalGold,
    setTotalLumber,
    setTotalStone,
  } = env.ctx;
  if (!w.movingTo) return null;
  if (w.state === 'returning') {
    const movDest = w.movingTo!;
    const atBarn =
      tileDist(movDest.x, movDest.y, BARN_POS.x, BARN_POS.y) < epsilon;
    const atLumberShed =
      !atBarn &&
      w.carrying.lumber > 0 &&
      placedBuildingsRef.current.some(
        b =>
          b.type === 'lumberShed' &&
          b.hp > 0 &&
          tileDist(movDest.x, movDest.y, b.x, b.y) < epsilon
      );
    const atMiningCamp =
      !atBarn &&
      !atLumberShed &&
      (w.carrying.gold > 0 || w.carrying.stone > 0) &&
      placedBuildingsRef.current.some(
        b =>
          b.type === 'miningCamp' &&
          b.hp > 0 &&
          tileDist(movDest.x, movDest.y, b.x, b.y) < epsilon
      );
    if (atBarn || atLumberShed || atMiningCamp) {
      const goldDeposit = Math.round(w.carrying.gold * upkeepMultRef.current);
      if (goldDeposit > 0 || w.carrying.lumber > 0 || w.carrying.stone > 0)
        Snd.gold();
      setResources(r => ({
        ...r,
        gold: r.gold + goldDeposit,
        lumber: r.lumber + w.carrying.lumber,
        stone: r.stone + w.carrying.stone,
      }));
      incomeAccRef.current.gold += goldDeposit;
      incomeAccRef.current.lumber += w.carrying.lumber;
      incomeAccRef.current.stone += w.carrying.stone;
      if (w.carrying.gold > 0) setTotalGold(g => g + w.carrying.gold);
      if (w.carrying.lumber > 0) setTotalLumber(l => l + w.carrying.lumber);
      if (w.carrying.stone > 0) setTotalStone(s => s + w.carrying.stone);
      if (w.gathering) {
        if (w.gathering.type === 'tree') {
          const t = curTrees[w.gathering.idx];
          if (t && t.amount > 0) {
            const p = aStar(
              INITIAL_TILES,
              {
                x: Math.round(w.movingTo.x),
                y: Math.round(w.movingTo.y),
              },
              { x: t.x, y: t.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? { x: t.x, y: t.y },
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
            };
          }
        } else if (w.gathering.type === 'gold') {
          const mineIdx = w.gathering.idx;
          const mine = curGoldMines[mineIdx];
          if (mine && mine.amount > 0) {
            const p = aStar(
              INITIAL_TILES,
              {
                x: Math.round(w.movingTo.x),
                y: Math.round(w.movingTo.y),
              },
              { x: mine.x, y: mine.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? mine,
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
            };
          }
          // mine depleted — auto-find nearest non-empty mine
          const wx3 = Math.round(w.movingTo.x),
            wy3 = Math.round(w.movingTo.y);
          const altMine = curGoldMines.reduce<{
            node: ResourceNode;
            idx: number;
            d: number;
          } | null>((best, m, i) => {
            if (m.amount <= 0) return best;
            const d = tileDist(wx3, wy3, m.x, m.y);
            return !best || d < best.d ? { node: m, idx: i, d } : best;
          }, null);
          if (altMine) {
            const p = aStar(
              INITIAL_TILES,
              { x: wx3, y: wy3 },
              { x: altMine.node.x, y: altMine.node.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? altMine.node,
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
              gathering: { type: 'gold', idx: altMine.idx },
            };
          }
        } else if (w.gathering.type === 'stone') {
          const n = curStone[w.gathering.idx];
          if (n && n.amount > 0) {
            const p = aStar(
              INITIAL_TILES,
              {
                x: Math.round(w.movingTo.x),
                y: Math.round(w.movingTo.y),
              },
              { x: n.x, y: n.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? n,
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
            };
          }
        }
      }
      // Auto-gather: find nearest non-empty node of same type
      if (w.unitType === 'farmer' && w.gathering) {
        const gType2 = w.gathering.type;
        const wx2 = Math.round(w.movingTo.x),
          wy2 = Math.round(w.movingTo.y);
        if (gType2 === 'tree') {
          const alt = curTrees.reduce<{
            node: (typeof curTrees)[0];
            idx: number;
            d: number;
          } | null>((best, t, i) => {
            if (t.amount <= 0) return best;
            const d = tileDist(wx2, wy2, t.x, t.y);
            return !best || d < best.d ? { node: t, idx: i, d } : best;
          }, null);
          if (alt) {
            const p = aStar(
              INITIAL_TILES,
              { x: wx2, y: wy2 },
              { x: alt.node.x, y: alt.node.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? alt.node,
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
              gathering: { type: 'tree', idx: alt.idx },
            };
          }
        } else if (gType2 === 'gold') {
          // gold is a single node; if depleted, go idle
        } else if (gType2 === 'stone') {
          const alt = curStone.reduce<{
            node: (typeof curStone)[0];
            idx: number;
            d: number;
          } | null>((best, n, i) => {
            if (n.amount <= 0) return best;
            const d = tileDist(wx2, wy2, n.x, n.y);
            return !best || d < best.d ? { node: n, idx: i, d } : best;
          }, null);
          if (alt) {
            const p = aStar(
              INITIAL_TILES,
              { x: wx2, y: wy2 },
              { x: alt.node.x, y: alt.node.y }
            );
            return {
              ...w,
              x: w.movingTo.x,
              y: w.movingTo.y,
              movingTo: p[0] ?? alt.node,
              path: p.slice(1),
              carrying: { gold: 0, lumber: 0, stone: 0 },
              state: 'moving',
              gathering: { type: 'stone', idx: alt.idx },
            };
          }
        }
      }
      return {
        ...w,
        x: w.movingTo.x,
        y: w.movingTo.y,
        movingTo: null,
        path: [],
        carrying: { gold: 0, lumber: 0, stone: 0 },
        state: 'idle',
        gathering: null,
      };
    }
  }
  return null;
}
