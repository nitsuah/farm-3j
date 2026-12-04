// Attacks on enemy necromancers.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  NECROMANCER_XP_REWARD,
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

export function tickAttackNecromancer(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyNecromancersRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyNecromancers,
    setWorkers,
  } = env.ctx;
  const necroId = (
    w.attacking as {
      targetType: 'necromancer';
      necromancerId: number;
    }
  ).necromancerId;
  const necroTarget = enemyNecromancersRef.current.find(
    n => n.id === necroId && n.hp > 0
  );
  if (!necroTarget) return { ...w, attacking: null, state: 'idle' };
  const distToNecro = tileDist(w.x, w.y, necroTarget.x, necroTarget.y);
  if (distToNecro > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(necroTarget.x), y: Math.round(necroTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: necroTarget.x, y: necroTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedNcX = Math.round(necroTarget.x),
      capturedNcY = Math.round(necroTarget.y);
    const capturedNecroId = necroId;
    const unitBonusNc =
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
    const capturedVetNc = w.level;
    const moraleMs9 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusNc +
        capturedVetNc * VETERAN_ATK_BONUS;
      setEnemyNecromancers(ns =>
        ns.map(n =>
          n.id === capturedNecroId ? { ...n, hp: Math.max(0, n.hp - dmg) } : n
        )
      );
      addFloatingText(capturedNcX, capturedNcY, `-${dmg}`, '#ef4444');
      const necroCurrent = enemyNecromancersRef.current.find(
        n => n.id === capturedNecroId
      );
      if (necroCurrent && necroCurrent.hp - dmg <= 0) {
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedNcX, capturedNcY) <= 3;
            const xpGain = isAttacker
              ? NECROMANCER_XP_REWARD
              : isNearby
                ? Math.round(NECROMANCER_XP_REWARD * 0.25)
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
    }, moraleMs9);
  }
  return null;
}
