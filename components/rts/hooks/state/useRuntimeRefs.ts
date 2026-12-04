import { useRef } from 'react';

// Mutable bookkeeping shared by the game loop and gameplay hooks.
export function useRuntimeRefs() {
  // ---- Night ref (used by gameplay hooks via context) ----
  const isNightRef = useRef(false);

  // ---- Misc income / tracking refs ----
  const incomeAccRef = useRef({ gold: 0, lumber: 0, stone: 0 });
  const sapperKillCountRef = useRef<number>(0);

  // ---- Timer / timeout refs ----
  const gatherTimeoutsRef = useRef<Record<number, number>>({});
  const attackTimeoutsRef = useRef<Record<number, number>>({});
  const repairTimeoutsRef = useRef<Record<number, number>>({});
  const watchtowerTimersRef = useRef<Record<number, number>>({});
  const trapTriggeredRef = useRef<Record<number, number>>({});
  const buildingAttackTimeoutsRef = useRef<Record<number, number>>({});
  const siegeAttackTimeoutsRef = useRef<Record<number, number>>({});
  const buildingRepairTimeoutsRef = useRef<Record<number, number>>({});

  // ---- Animation / fog refs ----
  const animationRef = useRef<number | null>(null);
  const prevTimeRef = useRef<number | null>(null);
  const lastFogUpdateRef = useRef<number>(0);

  // ---- Hit-flash refs ----
  const workerHitRef = useRef<Map<number, number>>(new Map());
  const gruntHitRef = useRef<Map<number, number>>(new Map());

  return {
    // Night ref
    isNightRef,
    // Income / tracking
    incomeAccRef,
    sapperKillCountRef,
    // Timer refs
    gatherTimeoutsRef,
    attackTimeoutsRef,
    repairTimeoutsRef,
    watchtowerTimersRef,
    trapTriggeredRef,
    buildingAttackTimeoutsRef,
    siegeAttackTimeoutsRef,
    buildingRepairTimeoutsRef,
    // Animation
    animationRef,
    prevTimeRef,
    lastFogUpdateRef,
    // Hit flash
    workerHitRef,
    gruntHitRef,
  };
}
