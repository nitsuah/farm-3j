// Movement along the current path, arrival handling and cavalry trample.

import type { WorkerState } from '../../../game/types';
import {
  CATAPULT_SPEED,
  CAVALRY_SPEED,
  CAVALRY_SPRINT_SPEED_MULT,
  CAVALRY_TRAMPLE_DAMAGE,
  CAVALRY_TRAMPLE_RADIUS,
  HERO_ITEM_DATA,
  TREBUCHET_SPEED,
  WORKER_SPEED,
} from '../../../game/constants';
import { INITIAL_TILES, tileDist } from '../../../game/map';
import { aStar } from '../../../game/pathfinding';
import { depositAtDropoff } from './dropoff';
import type { WorkerTickEnv } from './env';

export function tickMovement(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState | null {
  const { dt } = env;
  const {
    enemyGruntsRef,
    heroItemsRef,
    lootCratesRef,
    addFloatingText,
    setEnemyGrunts,
    setLootCrates,
    setResources,
  } = env.ctx;
  if (!w.movingTo) return null;
  const dx = w.movingTo.x - w.x,
    dy = w.movingTo.y - w.y;
  const d = Math.sqrt(dx * dx + dy * dy);
  const epsilon = 0.12;
  if (d < epsilon) {
    // Advance along A* path
    if (w.path.length > 0) {
      const [next, ...rest] = w.path;
      return {
        ...w,
        x: w.movingTo.x,
        y: w.movingTo.y,
        movingTo: next ?? null,
        path: rest,
      };
    }
    // Arrived at final destination
    if (w.gathering && w.state !== 'returning')
      return {
        ...w,
        x: w.movingTo.x,
        y: w.movingTo.y,
        movingTo: null,
        path: [],
        state: 'gathering',
      };
    if (w.attacking && w.state !== 'returning')
      return {
        ...w,
        x: w.movingTo.x,
        y: w.movingTo.y,
        movingTo: null,
        path: [],
        state: 'attacking',
      };
    if (w.repairing && w.state !== 'returning')
      return {
        ...w,
        x: w.movingTo.x,
        y: w.movingTo.y,
        movingTo: null,
        path: [],
        state: 'repairing',
      };
    const deposited = depositAtDropoff(w, env, epsilon);
    if (deposited) return deposited;
    // Consume next queued waypoint instead of going idle
    if (w.waypoints && w.waypoints.length > 0) {
      const [nextWP, ...restWPs] = w.waypoints;
      if (nextWP) {
        const p = aStar(
          INITIAL_TILES,
          { x: w.movingTo.x, y: w.movingTo.y },
          nextWP
        );
        return {
          ...w,
          x: w.movingTo.x,
          y: w.movingTo.y,
          movingTo: p[0] ?? nextWP,
          path: p.slice(1),
          waypoints: restWPs,
          state: 'moving' as const,
        };
      }
    }
    // Loot crate pickup: if unit steps onto a crate tile, collect it
    const arrivedAt = w.movingTo;
    const crateHere = arrivedAt
      ? lootCratesRef.current.find(
          c =>
            Math.round(c.x) === Math.round(arrivedAt.x) &&
            Math.round(c.y) === Math.round(arrivedAt.y)
        )
      : undefined;
    if (crateHere && w.unitType === 'farmer') {
      setLootCrates(cs => cs.filter(c => c.id !== crateHere.id));
      setResources(r => ({
        ...r,
        gold: r.gold + crateHere.gold,
        lumber: r.lumber + crateHere.lumber,
        stone: r.stone + crateHere.stone,
      }));
      const label = [
        crateHere.gold > 0 && `+${crateHere.gold}🪙`,
        crateHere.lumber > 0 && `+${crateHere.lumber}🌲`,
        crateHere.stone > 0 && `+${crateHere.stone}🪨`,
      ]
        .filter(Boolean)
        .join(' ');
      addFloatingText(
        Math.round(w.movingTo.x),
        Math.round(w.movingTo.y),
        label,
        '#fbbf24'
      );
    }
    return {
      ...w,
      x: w.movingTo.x,
      y: w.movingTo.y,
      movingTo: null,
      path: [],
      state: 'idle',
    };
  }
  // Cavalry trample: deal passive damage to grunts within radius while moving
  if (w.unitType === 'cavalry') {
    enemyGruntsRef.current.forEach(g => {
      if (g.hp > 0 && tileDist(w.x, w.y, g.x, g.y) <= CAVALRY_TRAMPLE_RADIUS) {
        setEnemyGrunts(gs =>
          gs.map(eg =>
            eg.id === g.id
              ? {
                  ...eg,
                  hp: Math.max(0, eg.hp - CAVALRY_TRAMPLE_DAMAGE * dt),
                }
              : eg
          )
        );
      }
    });
  }
  const sprintMult = w.sprinting ? CAVALRY_SPRINT_SPEED_MULT : 1;
  const itemSpeedBonus =
    w.unitType === 'hero'
      ? heroItemsRef.current.reduce(
          (s, it) => s + (HERO_ITEM_DATA[it.itemId].speedBonus ?? 0),
          0
        )
      : 0;
  const moveSpeed =
    (w.unitType === 'catapult'
      ? CATAPULT_SPEED
      : w.unitType === 'trebuchet'
        ? TREBUCHET_SPEED
        : w.unitType === 'cavalry'
          ? CAVALRY_SPEED
          : WORKER_SPEED + itemSpeedBonus) * sprintMult;
  return {
    ...w,
    x: w.x + (dx / d) * Math.min(moveSpeed * dt, d),
    y: w.y + (dy / d) * Math.min(moveSpeed * dt, d),
  };
}
