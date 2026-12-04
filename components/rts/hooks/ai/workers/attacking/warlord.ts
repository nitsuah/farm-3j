// Attacks on the enemy warlord.

import type { HeroItemId, WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
  VETERAN_HP_BONUS,
  WARLORD_GOLD_REWARD,
  WARLORD_XP_REWARD,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackWarlord(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    dropItemIdRef,
    enemyWarlordsRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    onAchievement,
    setDroppedItems,
    setEnemyWarlords,
    setResources,
    setWorkers,
  } = env.ctx;
  const wlId = (w.attacking as { targetType: 'warlord'; warlordId: number })
    .warlordId;
  const wlTarget = enemyWarlordsRef.current.find(
    wl => wl.id === wlId && wl.hp > 0
  );
  if (!wlTarget) return { ...w, attacking: null, state: 'idle' };
  const distToWL = tileDist(w.x, w.y, wlTarget.x, wlTarget.y);
  if (distToWL > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.round(wlTarget.x), y: Math.round(wlTarget.y) }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: wlTarget.x, y: wlTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedWLX = Math.round(wlTarget.x),
      capturedWLY = Math.round(wlTarget.y);
    const capturedWLId = wlId;
    const unitBonusWL =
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
    const capturedVetWL = w.level;
    const moraleWL = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusWL +
        capturedVetWL * VETERAN_ATK_BONUS;
      setEnemyWarlords(wls =>
        wls.map(wl =>
          wl.id === capturedWLId ? { ...wl, hp: Math.max(0, wl.hp - dmg) } : wl
        )
      );
      addFloatingText(capturedWLX, capturedWLY, `-${dmg}`, '#ef4444');
      const wlCurrent = enemyWarlordsRef.current.find(
        wl => wl.id === capturedWLId
      );
      if (wlCurrent && wlCurrent.hp - dmg <= 0) {
        onAchievement('warlord_slayer');
        setResources(r => ({
          ...r,
          gold: r.gold + WARLORD_GOLD_REWARD,
        }));
        addFloatingText(
          capturedWLX,
          capturedWLY,
          `⚔ +${WARLORD_GOLD_REWARD}🪙`,
          '#c4b5fd'
        );
        // Warlord drops a rare item (always battle_sword or boots_speed)
        const wlDropPool: HeroItemId[] = ['battle_sword', 'boots_speed'];
        const wlDrop =
          wlDropPool[Math.floor(Math.random() * wlDropPool.length)]!;
        setDroppedItems(ds => [
          ...ds,
          {
            id: dropItemIdRef.current++,
            itemId: wlDrop,
            x: capturedWLX,
            y: capturedWLY,
          },
        ]);
        addFloatingText(
          capturedWLX,
          capturedWLY,
          `⚔ ${HERO_ITEM_DATA[wlDrop].emoji} Dropped!`,
          '#c084fc'
        );
        setWorkers(ws2 =>
          ws2.map(u => {
            const isAttacker = u.id === w.id;
            const isNearby =
              !isAttacker &&
              u.hp > 0 &&
              tileDist(u.x, u.y, capturedWLX, capturedWLY) <= 3;
            const xpGain = isAttacker
              ? WARLORD_XP_REWARD
              : isNearby
                ? Math.round(WARLORD_XP_REWARD * 0.25)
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
    }, moraleWL);
  }
  return null;
}
