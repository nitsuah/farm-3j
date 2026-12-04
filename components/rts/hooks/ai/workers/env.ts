// Values computed once per tick and shared by the per-state worker handlers.

import type { ResourceNode } from '../../../game/types';
import {
  ATTACK_INTERVAL_MS,
  HERO_SHOUT_ATK_MULT,
  HERO_SHOUT_RADIUS,
} from '../../../game/constants';
import { tileDist } from '../../../game/map';
import type { RTSGameContext } from '../../context';

export interface WorkerTickEnv {
  ctx: RTSGameContext;
  dt: number;
  curTrees: ResourceNode[];
  curGoldMines: ResourceNode[];
  curStone: ResourceNode[];
  gatherT: Record<number, number>;
  attackT: Record<number, number>;
  getMoraleMs: (wx: number, wy: number) => number;
}

export function createWorkerTickEnv(
  ctx: RTSGameContext,
  dt: number
): WorkerTickEnv {
  const {
    attackTimeoutsRef,
    battleShoutUntilRef,
    gatherTimeoutsRef,
    goldMinesRef,
    stoneNodesRef,
    treesRef,
    workersRef,
  } = ctx;

  const curTrees = treesRef.current;
  const curGoldMines = goldMinesRef.current;
  const curStone = stoneNodesRef.current;
  const gatherT = gatherTimeoutsRef.current;
  const attackT = attackTimeoutsRef.current;

  // Morale aura: hero within 3 tiles speeds up attack interval by 30%
  // Battle Shout (level 2 hero ability): all units within 4 tiles get 40% faster attacks for 8s
  const heroUnit = workersRef.current.find(
    w => w.unitType === 'hero' && w.hp > 0
  );
  const shouting = battleShoutUntilRef.current > Date.now();
  const getMoraleMs = (wx: number, wy: number) => {
    if (!heroUnit) return ATTACK_INTERVAL_MS;
    const moraleMult = tileDist(wx, wy, heroUnit.x, heroUnit.y) <= 3 ? 0.7 : 1;
    const shoutMult =
      shouting && tileDist(wx, wy, heroUnit.x, heroUnit.y) <= HERO_SHOUT_RADIUS
        ? HERO_SHOUT_ATK_MULT
        : 1;
    return Math.round(ATTACK_INTERVAL_MS * moraleMult * shoutMult);
  };

  return {
    ctx,
    dt,
    curTrees,
    curGoldMines,
    curStone,
    gatherT,
    attackT,
    getMoraleMs,
  };
}
