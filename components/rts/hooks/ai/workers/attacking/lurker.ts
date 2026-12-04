// Attacks on enemy lurkers.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  LURKER_XP_REWARD,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackLurker(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyLurkersRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyLurkers,
    setWorkers,
  } = env.ctx;
  const lkId = (w.attacking as { targetType: 'lurker'; lurkerId: number })
    .lurkerId;
  const lkTarget = enemyLurkersRef.current.find(
    lk => lk.id === lkId && lk.hp > 0
  );
  if (!lkTarget) return { ...w, attacking: null, state: 'idle' };
  const distToLK = tileDist(w.x, w.y, lkTarget.x, lkTarget.y);
  if (distToLK > 1.5) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(lkTarget.x), y: Math.round(lkTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: lkTarget.x, y: lkTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedLKX = Math.round(lkTarget.x),
      capturedLKY = Math.round(lkTarget.y);
    const capturedLKId = lkId;
    const unitBonusLK =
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
    const capturedVetLK = w.level;
    const moraleLK = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusLK +
        capturedVetLK * VETERAN_ATK_BONUS;
      setEnemyLurkers(lks =>
        lks.map(lk =>
          lk.id === capturedLKId ? { ...lk, hp: Math.max(0, lk.hp - dmg) } : lk
        )
      );
      addFloatingText(capturedLKX, capturedLKY, `-${dmg}`, '#99f6e4');
      const lkCurrent = enemyLurkersRef.current.find(
        lk => lk.id === capturedLKId
      );
      if (lkCurrent && lkCurrent.hp - dmg <= 0) {
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedLKX, capturedLKY) <= 3;
            const xpGain = isAttacker
              ? LURKER_XP_REWARD
              : isNearby
                ? Math.round(LURKER_XP_REWARD * 0.25)
                : 0;
            if (xpGain === 0) return u;
            const newXp = u.xp + xpGain;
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
                Math.round(u.x),
                Math.round(u.y),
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
    }, moraleLK);
  }
  return null;
}
