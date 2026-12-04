// Attacks on neutral creeps.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  XP_PER_KILL,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackCreep(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    heroItemsRef,
    neutralCreepsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setNeutralCreeps,
    setWorkers,
  } = env.ctx;
  const creepId = (w.attacking as { targetType: 'creep'; creepId: number })
    .creepId;
  const creepTarget = neutralCreepsRef.current.find(c => c.id === creepId);
  if (!creepTarget) return { ...w, attacking: null, state: 'idle' };
  const distToCreep = tileDist(w.x, w.y, creepTarget.x, creepTarget.y);
  if (distToCreep > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(creepTarget.x), y: Math.round(creepTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: creepTarget.x, y: creepTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedCX = Math.round(creepTarget.x),
      capturedCY = Math.round(creepTarget.y);
    const capturedWX3 = Math.round(w.x),
      capturedWY3 = Math.round(w.y);
    const unitBonusC =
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
    const capturedVetC = w.level;
    const moraleMs1 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmgC =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusC +
        capturedVetC * VETERAN_ATK_BONUS;
      addFloatingText(capturedCX, capturedCY, `-${dmgC}`, '#a855f7');
      addFloatingText(capturedWX3, capturedWY3, `⚔️`, '#fbbf24');
      // Award XP if creep dies
      setNeutralCreeps(cs =>
        cs.map(c => {
          if (c.id !== creepId) return c;
          const newHp = Math.max(0, c.hp - dmgC);
          if (newHp <= 0 && c.hp > 0) {
            setWorkers(ws3 =>
              ws3.map(u => {
                if (u.id !== w.id) return u;
                const newXp = u.xp + XP_PER_KILL;
                const newLevel =
                  newXp >= XP_TO_LEVEL_3
                    ? 3
                    : newXp >= XP_TO_LEVEL_2
                      ? 2
                      : newXp >= XP_TO_LEVEL_1
                        ? 1
                        : 0;
                if (newLevel > u.level) {
                  addFloatingText(
                    capturedWX3,
                    capturedWY3,
                    `⭐ Level ${newLevel}!`,
                    '#fbbf24'
                  );
                  return {
                    ...u,
                    xp: newXp,
                    level: newLevel,
                    maxHp: u.maxHp + VETERAN_HP_BONUS,
                    hp: Math.min(
                      u.hp + VETERAN_HP_BONUS,
                      u.maxHp + VETERAN_HP_BONUS
                    ),
                  };
                }
                return { ...u, xp: newXp };
              })
            );
          }
          return { ...c, hp: newHp };
        })
      );
    }, moraleMs1);
  }
  return null;
}
