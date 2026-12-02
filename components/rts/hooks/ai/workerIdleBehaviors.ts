import { INITIAL_TILES, tileDist } from '../../game/map';
import { aStar } from '../../game/pathfinding';
import type { WorkerState, PlacedBuilding } from '../../game/types';

export function autoRepairBurningBuilding(
  w: WorkerState,
  placedBuildings: PlacedBuilding[]
): WorkerState | null {
  if (
    w.state === 'idle' &&
    w.unitType === 'farmer' &&
    !w.gathering &&
    !w.attacking
  ) {
    const burningBuilding = placedBuildings.find(
      (b) =>
        b.hp > 0 &&
        b.hp / b.maxHp < 0.25 &&
        tileDist(w.x, w.y, b.x, b.y) <= 3
    );
    if (burningBuilding) {
      const dest = { x: burningBuilding.x, y: burningBuilding.y };
      const p = aStar(
        INITIAL_TILES,
        { x: Math.round(w.x), y: Math.round(w.y) },
        dest
      );
      return {
        ...w,
        repairing: { buildingId: burningBuilding.id },
        state: 'moving' as const,
        movingTo: p[0] ?? dest,
        path: p.slice(1),
      };
    }
  }
  return null;
}

export function nextPatrolStep(w: WorkerState): WorkerState | null {
  if (w.patrol && w.state === 'idle' && !w.movingTo) {
    const nextTarget = w.patrol.heading === 'b' ? w.patrol.a : w.patrol.b;
    const newHeading =
      w.patrol.heading === 'b' ? ('a' as const) : ('b' as const);
    const p = aStar(
      INITIAL_TILES,
      { x: Math.round(w.x), y: Math.round(w.y) },
      nextTarget
    );
    return {
      ...w,
      patrol: { ...w.patrol, heading: newHeading },
      movingTo: p[0] ?? nextTarget,
      path: p.slice(1),
      state: 'moving',
    };
  }
  return null;
}
