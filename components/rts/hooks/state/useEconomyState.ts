import { useState, useEffect, useRef } from 'react';

import type { Resources } from '../../game/types';

// Upkeep derived from population, and the training queue.
export function useEconomyState(resources: Resources) {
  // ---- Upkeep ----
  const upkeepPct =
    resources.foodCap > 0 ? resources.food / resources.foodCap : 0;
  const upkeepMult = upkeepPct <= 0.5 ? 1 : upkeepPct <= 0.8 ? 0.7 : 0.4;
  const upkeepMultRef = useRef(upkeepMult);
  useEffect(() => {
    upkeepMultRef.current = upkeepMult;
  }, [upkeepMult]);

  // ---- Training queue ----
  const [trainingQueue, setTrainingQueue] = useState<
    { type: 'swordsman' | 'cavalry' }[]
  >([]);
  const [trainingProgress, setTrainingProgress] = useState(0);
  const trainingQueueRef = useRef<{ type: 'swordsman' | 'cavalry' }[]>([]);
  const trainingElapsedRef = useRef(0);
  useEffect(() => {
    trainingQueueRef.current = trainingQueue;
  }, [trainingQueue]);

  return {
    // Upkeep
    upkeepPct,
    upkeepMult,
    upkeepMultRef,
    // Training
    trainingQueue,
    setTrainingQueue,
    trainingQueueRef,
    trainingElapsedRef,
    trainingProgress,
    setTrainingProgress,
  };
}
