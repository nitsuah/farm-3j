// Attacks on enemy trolls.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  TROLL_XP_REWARD,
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

export function tickAttackTroll(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyTrollsRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyTrolls,
    setWorkers,
  } = env.ctx;
  const trollId = (w.attacking as { targetType: 'troll'; trollId: number })
    .trollId;
  const trollTarget = enemyTrollsRef.current.find(
    t => t.id === trollId && t.hp > 0
  );
  if (!trollTarget) return { ...w, attacking: null, state: 'idle' };
  const distToTroll = tileDist(w.x, w.y, trollTarget.x, trollTarget.y);
  if (distToTroll > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(trollTarget.x), y: Math.round(trollTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: trollTarget.x, y: trollTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedTrX = Math.round(trollTarget.x),
      capturedTrY = Math.round(trollTarget.y);
    const capturedTrollId = trollId;
    const unitBonusTr =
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
    const capturedVetTr = w.level;
    const moraleMs7 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusTr +
        capturedVetTr * VETERAN_ATK_BONUS;
      setEnemyTrolls(ts =>
        ts.map(t =>
          t.id === capturedTrollId ? { ...t, hp: Math.max(0, t.hp - dmg) } : t
        )
      );
      addFloatingText(capturedTrX, capturedTrY, `-${dmg}`, '#ef4444');
      const trCurrent = enemyTrollsRef.current.find(
        t => t.id === capturedTrollId
      );
      if (trCurrent && trCurrent.hp - dmg <= 0) {
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedTrX, capturedTrY) <= 3;
            const xpGain = isAttacker
              ? TROLL_XP_REWARD
              : isNearby
                ? Math.round(TROLL_XP_REWARD * 0.25)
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
    }, moraleMs7);
  }
  return null;
}
