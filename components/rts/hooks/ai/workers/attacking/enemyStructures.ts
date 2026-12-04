// Attacks on enemy towers and walls.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_DAMAGE_BONUS,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
} from '../../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackEnemyTower(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyTowersRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyTowers,
  } = env.ctx;
  const towerId = (w.attacking as { targetType: 'enemyTower'; towerId: number })
    .towerId;
  const towerTarget = enemyTowersRef.current.find(
    t => t.id === towerId && t.hp > 0
  );
  if (!towerTarget) return { ...w, attacking: null, state: 'idle' };
  const distToTower = tileDist(w.x, w.y, towerTarget.x, towerTarget.y);
  if (distToTower > 1.8) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: Math.max(0, towerTarget.x - 1), y: towerTarget.y }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: towerTarget.x - 1, y: towerTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedTX = towerTarget.x,
      capturedTY = towerTarget.y;
    const capturedTId = towerId;
    const unitBonusT =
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
    const capturedVetT = w.level;
    const moraleMs3 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusT +
        capturedVetT * VETERAN_ATK_BONUS;
      setEnemyTowers(ts =>
        ts.map(t =>
          t.id === capturedTId ? { ...t, hp: Math.max(0, t.hp - dmg) } : t
        )
      );
      addFloatingText(capturedTX, capturedTY, `-${dmg}`, '#ef4444');
    }, moraleMs3);
  }
  return null;
}

export function tickAttackEnemyWall(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    enemyWallsRef,
    heroItemsRef,
    shrineWarBuffRef,
    upgradesRef,
    addFloatingText,
    setEnemyWalls,
  } = env.ctx;
  const wallId = (w.attacking as { targetType: 'enemyWall'; wallId: number })
    .wallId;
  const wallTarget = enemyWallsRef.current.find(
    ew => ew.id === wallId && ew.hp > 0
  );
  if (!wallTarget) return { ...w, attacking: null, state: 'idle' };
  if (tileDist(w.x, w.y, wallTarget.x, wallTarget.y) > 1.5) {
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      { x: wallTarget.x, y: wallTarget.y }
    );
    return {
      ...w,
      movingTo: p[0] ?? { x: wallTarget.x, y: wallTarget.y },
      path: p.slice(1),
      state: 'moving',
    };
  }
  if (!attackT[w.id]) {
    const capturedWallId = wallId;
    const capturedWX2 = wallTarget.x,
      capturedWY2 = wallTarget.y;
    const unitBonusW =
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
    const capturedVetW = w.level;
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonusW +
        capturedVetW * VETERAN_ATK_BONUS;
      setEnemyWalls(ews =>
        ews.map(ew =>
          ew.id === capturedWallId
            ? { ...ew, hp: Math.max(0, ew.hp - dmg) }
            : ew
        )
      );
      addFloatingText(capturedWX2, capturedWY2, `-${dmg}`, '#ef4444');
    }, 1200);
  }
  return null;
}
