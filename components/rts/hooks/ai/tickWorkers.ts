// Per-frame worker state-machine tick � extracted from useGameLoop.tsx
// Do not change game logic here; this is a structural extraction only.
// Each unit-state branch lives in ./workers/; the order below is significant.

import type { WorkerState } from '../../game/types';
import type { RTSGameContext } from '../context';
import {
  autoRepairBurningBuilding,
  nextPatrolStep,
} from './workerIdleBehaviors';
import { scanAggressiveStance } from './workers/aggressiveStance';
import { resumeAttackMove, scanAttackMove } from './workers/attackMove';
import { tickAttacking } from './workers/attacking';
import { createWorkerTickEnv } from './workers/env';
import { tickGathering } from './workers/gathering';
import { tickHoldPosition } from './workers/holdPosition';
import { tickMovement } from './workers/movement';
import { tickBarnHeal, tickBuildingRepair } from './workers/repair';
import {
  tickCatapultAutoFire,
  tickTrebuchetAutoFire,
} from './workers/siegeAutoFire';

export function tickWorkers(
  ws: WorkerState[],
  ctx: RTSGameContext,
  dt: number
): WorkerState[] {
  const { placedBuildingsRef } = ctx;
  const env = createWorkerTickEnv(ctx, dt);
  const alive = ws.filter(w => w.hp > 0);

  return alive.map(w => {
    // Stun check: War Stomp from Warchief freezes unit in place
    if (w.stunUntil && Date.now() < w.stunUntil) return w;

    // Attack-move: scan for nearby enemies while marching
    const engaged = scanAttackMove(w, env);
    if (engaged) return engaged;
    // Hold position: stay put, auto-attack nearby enemies without chasing
    if (w.holdPosition) return tickHoldPosition(w, env);
    // Aggressive stance: idle combat units auto-engage nearby enemies
    const aggro = scanAggressiveStance(w, env);
    if (aggro) return aggro;
    // When attack-move unit finishes its target, resume march
    const resumed = resumeAttackMove(w, env);
    if (resumed) return resumed;

    const moved = tickMovement(w, env);
    if (moved) return moved;

    const gathered = tickGathering(w, env);
    if (gathered) return gathered;

    const attacked = tickAttacking(w, env);
    if (attacked) return attacked;

    // Siege units fire on their own while idle
    tickCatapultAutoFire(w, env);
    tickTrebuchetAutoFire(w, env);

    // Repair ticks and passive healing only schedule or clear timers
    tickBuildingRepair(w, env);
    tickBarnHeal(w, env);

    const burning = autoRepairBurningBuilding(w, placedBuildingsRef.current);
    if (burning) return burning;
    const patrolled = nextPatrolStep(w);
    if (patrolled) return patrolled;

    return w;
  });
}
