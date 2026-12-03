export const HUNGER_DECAY_PER_SECOND: number = 0.5;
export const GRAZE_RESTORE_PER_SECOND: number = 2.0;
export const MAX_HUNGER: number = 100;
export const MIN_HUNGER: number = 0;

export function foodDecayTick(
  entity: { hunger?: number; lastNeedUpdate?: number },
  now: number
): { hunger: number; lastNeedUpdate: number } {
  const last: number = entity.lastNeedUpdate ?? now;
  const deltaSeconds: number = (now - last) / 1000;
  if (deltaSeconds <= 0)
    return { hunger: entity.hunger ?? 0, lastNeedUpdate: last };
  const currentHunger: number = entity.hunger ?? 0;
  const newHunger: number = Math.min(
    MAX_HUNGER,
    currentHunger + HUNGER_DECAY_PER_SECOND * deltaSeconds
  );
  return { hunger: newHunger, lastNeedUpdate: now };
}

export function grazeRestore(
  entity: { hunger?: number },
  deltaSeconds: number
): { hunger: number } {
  if (deltaSeconds <= 0) return { hunger: entity.hunger ?? 0 };
  const currentHunger: number = entity.hunger ?? 0;
  const newHunger: number = Math.max(
    MIN_HUNGER,
    currentHunger - GRAZE_RESTORE_PER_SECOND * deltaSeconds
  );
  return { hunger: newHunger };
}
