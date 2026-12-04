// Attacks on the enemy warchief.

import type { HeroItemId, WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  WARCHIEF_GOLD_REWARD,
  WARCHIEF_XP_REWARD,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackWarchief(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    dropItemIdRef,
    enemyWarchiefsRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    onAchievement,
    setDroppedItems,
    setEnemyWarchiefs,
    setResources,
    setWorkers,
  } = env.ctx;
  const wcId = (w.attacking as { targetType: 'warchief'; warchiefId: number })
    .warchiefId;
  const wcTarget = enemyWarchiefsRef.current.find(
    wc2 => wc2.id === wcId && wc2.hp > 0
  );
  if (!wcTarget) return { ...w, attacking: null, state: 'idle' };
  const distToWC = tileDist(w.x, w.y, wcTarget.x, wcTarget.y);
  if (distToWC > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(wcTarget.x), y: Math.round(wcTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: wcTarget.x, y: wcTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedWCX = Math.round(wcTarget.x),
      capturedWCY = Math.round(wcTarget.y);
    const capturedWCId = wcId;
    const unitBonusWC =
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
    const capturedVetWC = w.level;
    const moraleWC = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusWC +
        capturedVetWC * VETERAN_ATK_BONUS;
      setEnemyWarchiefs(wcs =>
        wcs.map(wc2 =>
          wc2.id === capturedWCId
            ? { ...wc2, hp: Math.max(0, wc2.hp - dmg) }
            : wc2
        )
      );
      addFloatingText(capturedWCX, capturedWCY, `-${dmg}`, '#ef4444');
      const wcCurrent = enemyWarchiefsRef.current.find(
        wc2 => wc2.id === capturedWCId
      );
      if (wcCurrent && wcCurrent.hp - dmg <= 0) {
        onAchievement('warchief_slayer');
        setResources(r => ({
          ...r,
          gold: r.gold + WARCHIEF_GOLD_REWARD,
        }));
        addFloatingText(
          capturedWCX,
          capturedWCY,
          `👑 +${WARCHIEF_GOLD_REWARD}🪙`,
          '#fbbf24'
        );
        const wcPool: HeroItemId[] = [
          'battle_sword',
          'shield_pendant',
          'tome_xp',
          'healing_potion',
        ];
        const wcDrop = wcPool[Math.floor(Math.random() * wcPool.length)]!;
        setDroppedItems(ds => [
          ...ds,
          {
            id: dropItemIdRef.current++,
            itemId: wcDrop,
            x: capturedWCX,
            y: capturedWCY,
          },
        ]);
        addFloatingText(
          capturedWCX,
          capturedWCY,
          `👑 ${HERO_ITEM_DATA[wcDrop].emoji} Dropped!`,
          '#c084fc'
        );
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedWCX, capturedWCY) <= 3;
            const xpGain = isAttacker
              ? WARCHIEF_XP_REWARD
              : isNearby
                ? Math.round(WARCHIEF_XP_REWARD * 0.25)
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
    }, moraleWC);
  }
  return null;
}
