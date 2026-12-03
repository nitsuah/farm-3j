export const HUNGER_DECAY_PER_SECOND = 0.5;
export const GRAZE_RESTORE_PER_SECOND = 2.0;
export const MAX_HUNGER = 100;
export const MIN_HUNGER = 0;

export function foodDecayTick(
  entity: { hunger?: number; lastNeedUpdate?: number },
  now: number
): { hunger: number; lastNeedUpdate: number } {
  const last = entity.lastNeedUpdate ?? now;
  const deltaSeconds = (now - last) / 1000;
  if (deltaSeconds <= 0)
    return { hunger: entity.hunger ?? 0, lastNeedUpdate: now };
  const currentHunger = entity.hunger ?? 0;
  const newHunger = Math.min(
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
  const currentHunger = entity.hunger ?? 0;
  const newHunger = Math.max(
    MIN_HUNGER,
    currentHunger - GRAZE_RESTORE_PER_SECOND * deltaSeconds
  );
  return { hunger: newHunger };
}
