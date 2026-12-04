// Attacks on the enemy barn: damage, sally-forth, last stand and counter damage.

import type { WorkerState } from '../../../../game/types';
import {
  ATTACK_DAMAGE,
  BARN_POS,
  CAVALRY_DAMAGE_BONUS,
  ENEMY_BARN_MAX_HP,
  ENEMY_BARN_POS,
  ENEMY_COUNTER_DAMAGE,
  GRUNT_MAX_HP,
  HERO_DAMAGE_BONUS,
  HERO_ITEM_DATA,
  SWORDSMAN_DAMAGE_BONUS,
  VETERAN_ATK_BONUS,
} from '../../../../game/constants';
import { INITIAL_TILES } from '../../../../game/map';
import { aStar } from '../../../../game/pathfinding';
import type { WorkerTickEnv } from '../env';
import type { AttackingWorker } from './types';

export function tickAttackEnemyBarn(
  w: AttackingWorker,
  env: WorkerTickEnv
): WorkerState | null {
  const { attackT, getMoraleMs } = env;
  const {
    attackTimeoutsRef,
    barracksTechRef,
    blacksmithUpgradesRef,
    gruntIdRef,
    heroItemsRef,
    lastStandEnrageRef,
    placedBuildingsRef,
    sallyForthThresholdsRef,
    shrineWarBuffRef,
    upgradesRef,
    waveRef,
    addFloatingText,
    setEnemyBarnHp,
    setEnemyGrunts,
    setGameOver,
    setWaveAnnouncement,
    setWorkers,
  } = env.ctx;
  if (!attackT[w.id]) {
    const capturedWX = Math.round(w.x),
      capturedWY = Math.round(w.y);
    const unitBonus2 =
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
    const capturedVetLevel = w.level;
    const moraleMs4 = getMoraleMs(w.x, w.y);
    attackT[w.id] = window.setTimeout(() => {
      delete attackTimeoutsRef.current[w.id];
      const dmg =
        ATTACK_DAMAGE +
        upgradesRef.current.sharperTools * 5 +
        blacksmithUpgradesRef.current.steelEdge * 5 +
        (shrineWarBuffRef.current ? 5 : 0) +
        (barracksTechRef.current.warDrums ? 8 : 0) +
        unitBonus2 +
        capturedVetLevel * VETERAN_ATK_BONUS;
      setWorkers(ws2 =>
        ws2.map(w2 => {
          if (w2.id !== w.id || w2.state !== 'attacking' || !w2.attacking)
            return w2;
          setEnemyBarnHp(hp => {
            const nHp = Math.max(0, hp - dmg);
            if (nHp <= 0) {
              setGameOver('victory');
              return nHp;
            }
            const crossed = [...sallyForthThresholdsRef.current].filter(
              t => hp > t && nHp <= t
            );
            if (crossed.length > 0) {
              crossed.forEach(t => sallyForthThresholdsRef.current.delete(t));
              const wSet = new Set(
                placedBuildingsRef.current
                  .filter(b => b.type === 'wall')
                  .map(b => `${b.x},${b.y}`)
              );
              const gruntHp = Math.round(
                GRUNT_MAX_HP + (waveRef.current - 1) * 10
              );
              const defenders = [
                { ox: -1, oy: 0 },
                { ox: 0, oy: 1 },
              ].map(({ ox, oy }) => {
                const sx = ENEMY_BARN_POS.x + ox,
                  sy = ENEMY_BARN_POS.y + oy;
                const path = aStar(
                  INITIAL_TILES,
                  { x: sx, y: sy },
                  BARN_POS,
                  true,
                  wSet
                );
                return {
                  id: gruntIdRef.current++,
                  x: sx,
                  y: sy,
                  hp: gruntHp,
                  maxHp: gruntHp,
                  movingTo: path[0] ?? BARN_POS,
                  path: path.slice(1),
                  state: 'moving' as const,
                  isBoss: false,
                };
              });
              setEnemyGrunts(gs => [...gs, ...defenders]);
              addFloatingText(
                ENEMY_BARN_POS.x,
                ENEMY_BARN_POS.y,
                '⚔️ DEFENDERS!',
                '#ef4444'
              );
            }
            // Last-stand enrage: enemy barn below 50% → all grunts go berserk
            if (!lastStandEnrageRef.current && nHp <= ENEMY_BARN_MAX_HP * 0.5) {
              lastStandEnrageRef.current = true;
              const enrageUntil = Date.now() + 60000;
              setEnemyGrunts(gs =>
                gs.map(g =>
                  g.hp > 0 ? { ...g, enragedUntil: enrageUntil } : g
                )
              );
              addFloatingText(
                ENEMY_BARN_POS.x,
                ENEMY_BARN_POS.y,
                '💢 LAST STAND!',
                '#dc2626'
              );
              setWaveAnnouncement('💢 ENEMY LAST STAND — ALL GRUNTS ENRAGED!');
              window.setTimeout(() => setWaveAnnouncement(null), 4000);
            }
            return nHp;
          });
          addFloatingText(
            ENEMY_BARN_POS.x,
            ENEMY_BARN_POS.y,
            `-${dmg}`,
            '#ef4444'
          );
          const heroArmorBonus =
            w2.unitType === 'hero'
              ? heroItemsRef.current.reduce(
                  (s, it) => s + (HERO_ITEM_DATA[it.itemId].armorBonus ?? 0),
                  0
                )
              : 0;
          const counterDmg = Math.max(
            1,
            ENEMY_COUNTER_DAMAGE -
              blacksmithUpgradesRef.current.ironHide * 2 -
              heroArmorBonus
          );
          addFloatingText(capturedWX, capturedWY, `-${counterDmg}`, '#fca5a5');
          return { ...w2, hp: Math.max(0, w2.hp - counterDmg) };
        })
      );
    }, moraleMs4);
  }
  return null;
}
