// Auto-fire for idle catapults and trebuchets.

import type { EnemyGrunt, WorkerState } from '../../../game/types';
import {
  BARN_POS,
  CATAPULT_DAMAGE,
  CATAPULT_FIRE_MS,
  CATAPULT_RANGE,
  CATAPULT_SPLASH_DAMAGE,
  CATAPULT_SPLASH_RANGE,
  ENEMY_BARN_POS,
  GRUNT_MAX_HP,
  TREBUCHET_DAMAGE,
  TREBUCHET_FIRE_MS,
  TREBUCHET_MIN_RANGE,
  TREBUCHET_RANGE,
} from '../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../game/map';
import { aStar } from '../../../game/pathfinding';
import type { WorkerTickEnv } from './env';

// Catapult auto-fire: idle catapult fires AoE splash at nearest grunt in range
export function tickCatapultAutoFire(w: WorkerState, env: WorkerTickEnv): void {
  const { attackT } = env;
  const {
    attackTimeoutsRef,
    enemyGruntsRef,
    addFloatingText,
    addProjectile,
    setEnemyGrunts,
  } = env.ctx;
  if (w.unitType === 'catapult' && w.state === 'idle' && !attackT[w.id]) {
    const nearestGrunt = enemyGruntsRef.current.reduce<EnemyGrunt | null>(
      (best, g) => {
        const d = tileDist(w.x, w.y, g.x, g.y);
        if (d > CATAPULT_RANGE) return best;
        if (!best || d < tileDist(w.x, w.y, best.x, best.y)) return g;
        return best;
      },
      null
    );
    if (nearestGrunt) {
      const cx = nearestGrunt.x,
        cy = nearestGrunt.y;
      const capturedWX = Math.round(w.x),
        capturedWY = Math.round(w.y);
      addProjectile(
        capturedWX,
        capturedWY,
        Math.round(cx),
        Math.round(cy),
        'rock',
        CATAPULT_FIRE_MS
      );
      attackT[w.id] = window.setTimeout(() => {
        delete attackTimeoutsRef.current[w.id];
        addFloatingText(capturedWX, capturedWY, '🪨 Fire!', '#f97316');
        setEnemyGrunts(gs =>
          gs.map(g => {
            const d = tileDist(g.x, g.y, cx, cy);
            if (d <= CATAPULT_SPLASH_RANGE) {
              const dmg = d === 0 ? CATAPULT_DAMAGE : CATAPULT_SPLASH_DAMAGE;
              addFloatingText(
                Math.round(g.x),
                Math.round(g.y),
                `-${dmg}`,
                '#f97316'
              );
              return { ...g, hp: Math.max(0, g.hp - dmg) };
            }
            return g;
          })
        );
      }, CATAPULT_FIRE_MS);
    }
  }
}

// Trebuchet auto-fire: idle trebuchet fires at enemy barn or enemy towers in range (min range enforced)
export function tickTrebuchetAutoFire(
  w: WorkerState,
  env: WorkerTickEnv
): void {
  const { attackT } = env;
  const {
    attackTimeoutsRef,
    enemyBarnHpRef,
    enemyTowersRef,
    gruntIdRef,
    placedBuildingsRef,
    sallyForthThresholdsRef,
    waveRef,
    addFloatingText,
    addProjectile,
    setEnemyBarnHp,
    setEnemyGrunts,
    setEnemyTowers,
    setGameOver,
  } = env.ctx;
  if (w.unitType === 'trebuchet' && w.state === 'idle' && !attackT[w.id]) {
    const barnDist = tileDist(w.x, w.y, ENEMY_BARN_POS.x, ENEMY_BARN_POS.y);
    const barnAlive = enemyBarnHpRef.current > 0;
    const towerTarget = enemyTowersRef.current.find(
      t =>
        t.hp > 0 &&
        tileDist(w.x, w.y, t.x, t.y) <= TREBUCHET_RANGE &&
        tileDist(w.x, w.y, t.x, t.y) >= TREBUCHET_MIN_RANGE
    );
    const shootBarn =
      barnAlive &&
      barnDist <= TREBUCHET_RANGE &&
      barnDist >= TREBUCHET_MIN_RANGE;
    if (shootBarn || towerTarget) {
      const capturedWX = Math.round(w.x),
        capturedWY = Math.round(w.y);
      const targetPos = towerTarget
        ? {
            x: towerTarget.x,
            y: towerTarget.y,
            isTower: true,
            towerId: towerTarget.id,
          }
        : {
            x: ENEMY_BARN_POS.x,
            y: ENEMY_BARN_POS.y,
            isTower: false,
            towerId: -1,
          };
      addProjectile(
        capturedWX,
        capturedWY,
        targetPos.x,
        targetPos.y,
        'rock',
        TREBUCHET_FIRE_MS
      );
      attackT[w.id] = window.setTimeout(() => {
        delete attackTimeoutsRef.current[w.id];
        addFloatingText(capturedWX, capturedWY, '🪨 FIRE!', '#b45309');
        if (targetPos.isTower) {
          addFloatingText(
            targetPos.x,
            targetPos.y,
            `-${TREBUCHET_DAMAGE}`,
            '#b45309'
          );
          setEnemyTowers(ts =>
            ts.map(t =>
              t.id === targetPos.towerId
                ? { ...t, hp: Math.max(0, t.hp - TREBUCHET_DAMAGE) }
                : t
            )
          );
        } else {
          addFloatingText(
            ENEMY_BARN_POS.x,
            ENEMY_BARN_POS.y,
            `-${TREBUCHET_DAMAGE}`,
            '#b45309'
          );
          setEnemyBarnHp(hp => {
            const nHp = Math.max(0, hp - TREBUCHET_DAMAGE);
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
            return nHp;
          });
        }
      }, TREBUCHET_FIRE_MS);
    }
  }
}
