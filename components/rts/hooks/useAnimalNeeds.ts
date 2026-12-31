import { useCallback, useRef, useState } from 'react';

import { type AnimalNeeds, tickHunger } from '../game/animals';

/**
 * Hunger for each chicken, ticked by the game loop so pause and game speed
 * apply. `hunger` is in whole points, so the screen re-renders only when a
 * number a player can see changes.
 */
export function useAnimalNeeds(animals: { x: number; y: number }[]) {
  const animalsRef = useRef(animals);
  animalsRef.current = animals;
  const clockRef = useRef(0);
  const needsRef = useRef<AnimalNeeds[]>(
    animals.map(() => ({ hunger: 0, lastNeedUpdate: 0 }))
  );
  const [hunger, setHunger] = useState<number[]>(() => animals.map(() => 0));
  const shownRef = useRef(hunger);

  const tickAnimals = useCallback((dt: number) => {
    clockRef.current += dt * 1000;
    needsRef.current = needsRef.current.map((needs, i) =>
      tickHunger(needs, animalsRef.current[i]!, clockRef.current)
    );
    const next = needsRef.current.map(n => Math.round(n.hunger));
    if (next.some((h, i) => h !== shownRef.current[i])) {
      shownRef.current = next;
      setHunger(next);
    }
  }, []);

  return { hunger, needsRef, tickAnimals };
}
