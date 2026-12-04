import { useState, useEffect, useRef } from 'react';

import type { WorkerState } from '../../RTSUI';
import type { SaveData } from '../../game/types';
import { makeUnit } from '../../game/units';

// Player units and their per-second ability cooldowns.
export function useUnitState(INITIAL_SAVE: SaveData | null) {
  // ---- Workers ----
  const [workers, setWorkers] = useState<WorkerState[]>(() => {
    if (INITIAL_SAVE?.workers?.length) {
      return INITIAL_SAVE.workers.map(w => ({
        ...makeUnit(w.id, w.x, w.y, w.unitType),
        hp: w.hp,
        maxHp: w.maxHp,
        group: w.group,
        xp: w.xp ?? 0,
        level: w.level ?? 0,
        gathering: w.gathering ?? null,
        state:
          w.state === 'gathering' ||
          w.state === 'moving' ||
          w.state === 'returning'
            ? (w.state as WorkerState['state'])
            : 'idle',
      }));
    }
    const goldMine = { x: 4, y: 5 };
    const tree0 = { x: 4, y: 2 };
    const tree1 = { x: 5, y: 2 };
    const mkGatherer = (
      id: number,
      sx: number,
      sy: number,
      gtype: 'gold' | 'tree',
      idx: number,
      dest: { x: number; y: number }
    ) => ({
      ...makeUnit(id, sx, sy, 'farmer'),
      gathering: { type: gtype, idx } as { type: 'gold' | 'tree'; idx: number },
      movingTo: dest,
      path: [] as { x: number; y: number }[],
      state: 'moving' as const,
    });
    return [
      { ...makeUnit(1, 3, 3, 'farmer'), selected: true },
      mkGatherer(2, 4, 3, 'gold', 0, goldMine),
      mkGatherer(3, 3, 4, 'gold', 0, goldMine),
      mkGatherer(4, 4, 4, 'tree', 0, tree0),
      mkGatherer(5, 5, 3, 'tree', 1, tree1),
    ];
  });
  const workersRef = useRef(workers);
  useEffect(() => {
    workersRef.current = workers;
  }, [workers]);

  // Tick down per-unit cooldowns every second
  useEffect(() => {
    const id = setInterval(() => {
      setWorkers(ws => {
        const hasCooldown = ws.some(
          w => w.chargeCooldown > 0 || w.sprintCooldown > 0
        );
        if (!hasCooldown) return ws;
        return ws.map(w =>
          w.chargeCooldown > 0 || w.sprintCooldown > 0
            ? {
                ...w,
                chargeCooldown: Math.max(0, w.chargeCooldown - 1),
                sprintCooldown: Math.max(0, w.sprintCooldown - 1),
              }
            : w
        );
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  return {
    // Workers
    workers,
    setWorkers,
    workersRef,
  };
}
