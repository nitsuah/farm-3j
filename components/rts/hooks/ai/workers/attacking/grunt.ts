// Attacks on enemy grunts.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  BOSS_XP_REWARD,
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

export function tickAttackGrunt(
  w: AttackingWorker<'grunt'>,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyGruntsRef,
    gruntHitRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyGrunts,
    setWorkers,
  } = env.ctx;
  const target = enemyGruntsRef.current.find(
    g =>
      g.id === (w.attacking as { targetType: 'grunt'; gruntId: number }).gruntId
  );
  if (!target) return { ...w, attacking: null, state: 'idle' };
  const distToGrunt = tileDist(w.x, w.y, target.x, target.y);
  if (distToGrunt > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(target.x), y: Math.round(target.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: target.x, y: target.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const gruntId = w.attacking.gruntId;
    const capturedGX = Math.round(target.x),
      capturedGY = Math.round(target.y);
    const capturedWX = Math.round(w.x),
      capturedWY = Math.round(w.y);
    const capturedWorkerId = w.id;
    const unitBonus =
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
    const moraleMs2 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[capturedWorkerId];
      setWorkers(ws2 => {
        const attacker = ws2.find(u => u.id === capturedWorkerId);
        const veteranBonus = attacker ? attacker.level * VETERAN_ATK_BONUS : 0;
        const dmg =
          ATTACK_DAMAGE +
          upgradesRef.current.sharperTools * 5 +
          blacksmithUpgradesRef.current.steelEdge * 5 +
          (shrineWarBuffRef.current ? 5 : 0) +
          (barracksTechRef.current.warDrums ? 8 : 0) +
          unitBonus +
          veteranBonus;
        gruntHitRef.current.set(gruntId, Date.now());
        addFloatingText(capturedGX, capturedGY, `-${dmg}`, '#f97316');
        addFloatingText(capturedWX, capturedWY, `⚔️`, '#fbbf24');
        setEnemyGrunts(gs =>
          gs.map(g => {
            if (g.id !== gruntId) return g;
            const newHp = Math.max(0, g.hp - dmg);
            if (newHp <= 0 && g.hp > 0) {
              // Award XP to attacker
              return { ...g, hp: 0 };
            }
            return { ...g, hp: newHp };
          })
        );
        // Award XP to attacker + 25% shared XP to nearby allies within 3 tiles
        return ws2.map(u => {
          const gruntCurrent = enemyGruntsRef.current.find(
            g => g.id === gruntId
          );
          const veteranDmg =
            ATTACK_DAMAGE +
            upgradesRef.current.sharperTools * 5 +
            blacksmithUpgradesRef.current.steelEdge * 5 +
            (shrineWarBuffRef.current ? 5 : 0) +
            (barracksTechRef.current.warDrums ? 8 : 0) +
            unitBonus +
            u.level * VETERAN_ATK_BONUS;
          const gruntDies = gruntCurrent && gruntCurrent.hp - veteranDmg <= 0;
          if (!gruntDies) return u;
          const isAttacker = u.id === capturedWorkerId;
          const isNearby =
            !isAttacker &&
            u.hp > 0 &&
            tileDist(u.x, u.y, capturedWX, capturedWY) <= 3;
          const baseXp = gruntCurrent.isBoss ? BOSS_XP_REWARD : XP_PER_KILL;
          const xpGain = isAttacker
            ? baseXp
            : isNearby
              ? Math.round(baseXp * 0.25)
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
            const hpGain = VETERAN_HP_BONUS;
            return {
              ...u,
              xp: newXp,
              level: newLevel,
              maxHp: u.maxHp + hpGain,
              hp: Math.min(u.hp + hpGain, u.maxHp + hpGain),
            };
          }
          return { ...u, xp: newXp };
        });
      });
    }, moraleMs2);
  }
  return null;
}
