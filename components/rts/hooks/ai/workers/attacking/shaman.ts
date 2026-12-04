// Attacks on enemy shamans.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SHAMAN_GOLD_REWARD,
  SHAMAN_XP_REWARD,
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

export function tickAttackShaman(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyShamansRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyShamans,
    setResources,
    setWorkers,
  } = env.ctx;
  const shamanId = (w.attacking as { targetType: 'shaman'; shamanId: number })
    .shamanId;
  const shamanTarget = enemyShamansRef.current.find(
    s => s.id === shamanId && s.hp > 0
  );
  if (!shamanTarget) return { ...w, attacking: null, state: 'idle' };
  const distToShaman = tileDist(w.x, w.y, shamanTarget.x, shamanTarget.y);
  if (distToShaman > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      {
        x: Math.round(shamanTarget.x),
        y: Math.round(shamanTarget.y),
      }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: shamanTarget.x, y: shamanTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedShX = Math.round(shamanTarget.x),
      capturedShY = Math.round(shamanTarget.y);
    const capturedShamanId = shamanId;
    const unitBonusSh =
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
    const capturedVetSh = w.level;
    const moraleMs6 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusSh +
        capturedVetSh * VETERAN_ATK_BONUS;
      setEnemyShamans(ss =>
        ss.map(s =>
          s.id === capturedShamanId ? { ...s, hp: Math.max(0, s.hp - dmg) } : s
        )
      );
      addFloatingText(capturedShX, capturedShY, `-${dmg}`, '#ef4444');
      const shamCurrent = enemyShamansRef.current.find(
        s => s.id === capturedShamanId
      );
      if (shamCurrent && shamCurrent.hp - dmg <= 0) {
        setResources(r => ({
          ...r,
          gold: r.gold + SHAMAN_GOLD_REWARD,
        }));
        addFloatingText(
          capturedShX,
          capturedShY,
          `+${SHAMAN_GOLD_REWARD}g`,
          '#fbbf24'
        );
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedShX, capturedShY) <= 3;
            const xpGain = isAttacker
              ? SHAMAN_XP_REWARD
              : isNearby
                ? Math.round(SHAMAN_XP_REWARD * 0.25)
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
    }, moraleMs6);
  }
  return null;
}
