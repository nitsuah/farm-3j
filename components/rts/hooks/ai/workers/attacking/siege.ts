// Attacks on rams and demolishers.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  DEMOLISHER_XP_REWARD,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  WAR_RAM_XP_REWARD,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackSiege(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemySiegeRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemySiege,
    setWorkers,
  } = env.ctx;
  const siegeId = (w.attacking as { targetType: 'siege'; siegeId: number })
    .siegeId;
  const siegeTarget = enemySiegeRef.current.find(
    r => r.id === siegeId && r.hp > 0
  );
  if (!siegeTarget) return { ...w, attacking: null, state: 'idle' };
  const distToSiege = tileDist(w.x, w.y, siegeTarget.x, siegeTarget.y);
  if (distToSiege > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(siegeTarget.x), y: Math.round(siegeTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: siegeTarget.x, y: siegeTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedSX = Math.round(siegeTarget.x),
      capturedSY = Math.round(siegeTarget.y);
    const capturedSiegeId = siegeId;
    const unitBonusS =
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
    const capturedVetS = w.level;
    const moraleMs5 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusS +
        capturedVetS * VETERAN_ATK_BONUS;
      setEnemySiege(rs =>
        rs.map(r =>
          r.id === capturedSiegeId ? { ...r, hp: Math.max(0, r.hp - dmg) } : r
        )
      );
      addFloatingText(capturedSX, capturedSY, `-${dmg}`, '#ef4444');
      // XP for killing a ram/demolisher
      const ramCurrent = enemySiegeRef.current.find(
        r => r.id === capturedSiegeId
      );
      if (ramCurrent && ramCurrent.hp - dmg <= 0) {
        const siegeXp =
          ramCurrent.siegeType === 'demolisher'
            ? DEMOLISHER_XP_REWARD
            : WAR_RAM_XP_REWARD;
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedSX, capturedSY) <= 3;
            const xpGain = isAttacker
              ? siegeXp
              : isNearby
                ? Math.round(siegeXp * 0.25)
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
    }, moraleMs5);
  }
  return null;
}
