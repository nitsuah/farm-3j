// Attacks on enemy witch doctors.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  WITCH_DOCTOR_GOLD_REWARD,
  WITCH_DOCTOR_XP_REWARD,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackWitchDoctor(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyWitchDoctorsRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyWitchDoctors,
    setResources,
    setWorkers,
  } = env.ctx;
  const wdId = (
    w.attacking as {
      targetType: 'witchDoctor';
      witchDoctorId: number;
    }
  ).witchDoctorId;
  const wdTarget = enemyWitchDoctorsRef.current.find(
    d => d.id === wdId && d.hp > 0
  );
  if (!wdTarget) return { ...w, attacking: null, state: 'idle' };
  const distToWD = tileDist(w.x, w.y, wdTarget.x, wdTarget.y);
  if (distToWD > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(wdTarget.x), y: Math.round(wdTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: wdTarget.x, y: wdTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedWDX = Math.round(wdTarget.x),
      capturedWDY = Math.round(wdTarget.y);
    const capturedWDId = wdId;
    const unitBonusWD =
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
    const capturedVetWD = w.level;
    const moraleWD = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusWD +
        capturedVetWD * VETERAN_ATK_BONUS;
      setEnemyWitchDoctors(ds =>
        ds.map(d =>
          d.id === capturedWDId ? { ...d, hp: Math.max(0, d.hp - dmg) } : d
        )
      );
      addFloatingText(capturedWDX, capturedWDY, `-${dmg}`, '#ef4444');
      const wdCurrent = enemyWitchDoctorsRef.current.find(
        d => d.id === capturedWDId
      );
      if (wdCurrent && wdCurrent.hp - dmg <= 0) {
        setResources(r => ({
          ...r,
          gold: r.gold + WITCH_DOCTOR_GOLD_REWARD,
        }));
        addFloatingText(
          capturedWDX,
          capturedWDY,
          `+${WITCH_DOCTOR_GOLD_REWARD}🪙`,
          '#fbbf24'
        );
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedWDX, capturedWDY) <= 3;
            const xpGain = isAttacker
              ? WITCH_DOCTOR_XP_REWARD
              : isNearby
                ? Math.round(WITCH_DOCTOR_XP_REWARD * 0.25)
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
    }, moraleWD);
  }
  return null;
}
