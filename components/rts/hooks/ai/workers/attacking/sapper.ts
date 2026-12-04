// Attacks on enemy sappers.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackSapper(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemySappersRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemySappers,
  } = env.ctx;
  const sapperId = (w.attacking as { targetType: 'sapper'; sapperId: number })
    .sapperId;
  const sapperTarget = enemySappersRef.current.find(
    s => s.id === sapperId && s.hp > 0 && !s.exploded
  );
  if (!sapperTarget) return { ...w, attacking: null, state: 'idle' };
  const distToSapper = tileDist(w.x, w.y, sapperTarget.x, sapperTarget.y);
  if (distToSapper > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      {
        x: Math.round(sapperTarget.x),
        y: Math.round(sapperTarget.y),
      }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: sapperTarget.x, y: sapperTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedSpX = Math.round(sapperTarget.x),
      capturedSpY = Math.round(sapperTarget.y);
    const capturedSapperId = sapperId;
    const unitBonusSp =
      w.unitType === 'hero'
        ? HERO_DAMAGE_BONUS +
          heroItemsRef.current.reduce(
            (s, it) => s + (HERO_ITEM_DATA[it.itemId].dmgBonus ?? 0),
            0
          )
        : w.unitType === 'swordsman'
          ? SWORDSMAN_DAMAGE_BONUS
          : w.unitType === 'cavalry'
            ? CAVALRY_DAMAGE_BONUS
            : 0;
    const capturedVetSp = w.level;
    const moraleMs8 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusSp +
        capturedVetSp * VETERAN_ATK_BONUS;
      setEnemySappers(ss =>
        ss.map(s =>
          s.id === capturedSapperId ? { ...s, hp: Math.max(0, s.hp - dmg) } : s
        )
      );
      addFloatingText(capturedSpX, capturedSpY, `-${dmg}`, '#ef4444');
    }, moraleMs8);
  }
  return null;
}
