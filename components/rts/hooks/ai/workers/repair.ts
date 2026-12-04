// Building repair ticks and passive healing next to the barn.

import type { WorkerState } from '../../../game/types';
import {
  BARN_POS,
  REPAIR_AMOUNT,
  REPAIR_INTERVAL_MS,
  REPAIR_RADIUS,
} from '../../../game/constants';
import { tileDist } from '../../../game/map';
import type { WorkerTickEnv } from './env';

// Worker in 'repairing' state ticks HP up on the target building.
export function tickBuildingRepair(w: WorkerState, env: WorkerTickEnv): void {
  const {
    buildingRepairTimeoutsRef,
    addFloatingText,
    setPlacedBuildings,
    setWorkers,
  } = env.ctx;
  if (w.state === 'repairing' && w.repairing) {
    const bid = w.repairing.buildingId;
    if (!buildingRepairTimeoutsRef.current[w.id]) {
      const capturedWId = w.id;
      buildingRepairTimeoutsRef.current[capturedWId] = window.setTimeout(() => {
        delete buildingRepairTimeoutsRef.current[capturedWId];
        let stillDamaged = false;
        setPlacedBuildings(bs =>
          bs.map(b => {
            if (b.id !== bid) return b;
            const newHp = Math.min(b.maxHp, b.hp + 5);
            stillDamaged = newHp < b.maxHp;
            addFloatingText(b.x, b.y, '+5🔧', '#34d399');
            return { ...b, hp: newHp };
          })
        );
        // If building is fully repaired, go idle
        if (!stillDamaged) {
          setWorkers(ws2 =>
            ws2.map(w2 =>
              w2.id === capturedWId
                ? { ...w2, repairing: null, state: 'idle' as const }
                : w2
            )
          );
        }
      }, REPAIR_INTERVAL_MS);
    }
  } else if (
    buildingRepairTimeoutsRef.current[w.id] &&
    w.state !== 'repairing'
  ) {
    clearTimeout(buildingRepairTimeoutsRef.current[w.id]);
    delete buildingRepairTimeoutsRef.current[w.id];
  }
}

// Idle workers near the barn slowly regenerate HP.
export function tickBarnHeal(w: WorkerState, env: WorkerTickEnv): void {
  const { repairTimeoutsRef, addFloatingText, setWorkers } = env.ctx;
  if (
    w.state === 'idle' &&
    w.hp < w.maxHp &&
    tileDist(w.x, w.y, BARN_POS.x, BARN_POS.y) <= REPAIR_RADIUS
  ) {
    if (!repairTimeoutsRef.current[w.id]) {
      const capturedId = w.id;
      repairTimeoutsRef.current[capturedId] = window.setTimeout(() => {
        delete repairTimeoutsRef.current[capturedId];
        setWorkers(ws2 =>
          ws2.map(w2 => {
            if (
              w2.id !== capturedId ||
              w2.state !== 'idle' ||
              w2.hp >= w2.maxHp
            )
              return w2;
            addFloatingText(
              Math.round(w2.x),
              Math.round(w2.y),
              `+${REPAIR_AMOUNT}`,
              '#4ade80'
            );
            return {
              ...w2,
              hp: Math.min(w2.maxHp, w2.hp + REPAIR_AMOUNT),
            };
          })
        );
      }, REPAIR_INTERVAL_MS);
    }
  } else if (repairTimeoutsRef.current[w.id] && w.state !== 'idle') {
    clearTimeout(repairTimeoutsRef.current[w.id]);
    delete repairTimeoutsRef.current[w.id];
  }
}
