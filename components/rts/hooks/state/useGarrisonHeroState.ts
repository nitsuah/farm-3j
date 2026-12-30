import { useState, useEffect, useRef } from 'react';

import { fromSaveWorker, heroReviveDelayMs } from '../../game/units';
import type { SaveData } from '../../game/types';
import type { WorkerState } from '../../RTSUI';
import { useSecondCountdown } from './useSecondCountdown';

// Barn and tower garrisons, the hero and hero abilities.
// Tower garrisons from a save, without towers that are no longer there.
function savedTowerGarrison(save: SaveData | null) {
  const towers = new Set(
    save?.placedBuildings?.filter(b => b.type === 'watchtower').map(b => b.id)
  );
  return Object.fromEntries(
    Object.entries(save?.towerGarrison ?? {})
      .filter(([id]) => towers.has(Number(id)))
      .map(([id, units]) => [Number(id), units.map(fromSaveWorker)])
  ) as Record<number, WorkerState[]>;
}

export function useGarrisonHeroState(INITIAL_SAVE: SaveData | null = null) {
  // ---- Garrison ----
  const [garrisoned, setGarrisoned] = useState<WorkerState[]>(
    () => INITIAL_SAVE?.garrisoned?.map(fromSaveWorker) ?? []
  );
  const garrisonedRef = useRef(garrisoned);
  useEffect(() => {
    garrisonedRef.current = garrisoned;
  }, [garrisoned]);

  // Tower garrison: maps tower building id → garrisoned units (max 3)
  const [towerGarrison, setTowerGarrison] = useState<
    Record<number, WorkerState[]>
  >(() => savedTowerGarrison(INITIAL_SAVE));
  const towerGarrisonRef = useRef(towerGarrison);
  useEffect(() => {
    towerGarrisonRef.current = towerGarrison;
  }, [towerGarrison]);

  // ---- Hero state ----
  // Saves from before the flag was written still have the hero on the field.
  const hasHero = [
    ...(INITIAL_SAVE?.workers ?? []),
    ...garrisoned,
    ...Object.values(towerGarrison).flat(),
  ].some(w => w.unitType === 'hero');
  const [heroRecruited, setHeroRecruited] = useState(
    INITIAL_SAVE?.heroRecruited ?? hasHero
  );
  // Saved while the hero was down: start the revival countdown again.
  const [heroReviveAt, setHeroReviveAt] = useState<number | null>(() =>
    INITIAL_SAVE?.heroRecruited && !hasHero
      ? Date.now() + heroReviveDelayMs(INITIAL_SAVE.wave)
      : null
  );
  const [heroReviveCountdown, setHeroReviveCountdown] = useState(0);
  const heroXpRef = useRef<{ xp: number; level: number } | null>(
    INITIAL_SAVE?.heroXp ?? null
  );
  const [heroAbilityCooldown, setHeroAbilityCooldown] = useState(0);
  useSecondCountdown(heroAbilityCooldown > 0, setHeroAbilityCooldown);
  const [heroShoutCooldown, setHeroShoutCooldown] = useState(0);
  useSecondCountdown(heroShoutCooldown > 0, setHeroShoutCooldown);

  // ---- Battle shout ----
  const [battleShoutUntil, setBattleShoutUntil] = useState(0);
  const battleShoutUntilRef = useRef(0);
  useEffect(() => {
    battleShoutUntilRef.current = battleShoutUntil;
  }, [battleShoutUntil]);

  // ---- Harvest boon / earthquake ----
  const [harvestBoonCooldown, setHarvestBoonCooldown] = useState(0);
  const [harvestBoonActive, setHarvestBoonActive] = useState(false);
  const [earthquakeCooldown, setEarthquakeCooldown] = useState(0);
  const [earthquakeEffect, setEarthquakeEffect] = useState<{
    x: number;
    y: number;
    at: number;
  } | null>(null);
  const harvestBoonRef = useRef(false);
  useEffect(() => {
    harvestBoonRef.current = harvestBoonActive;
  }, [harvestBoonActive]);
  useSecondCountdown(harvestBoonCooldown > 0, setHarvestBoonCooldown);
  useSecondCountdown(earthquakeCooldown > 0, setEarthquakeCooldown);

  return {
    // Garrison
    garrisoned,
    setGarrisoned,
    garrisonedRef,
    towerGarrison,
    setTowerGarrison,
    towerGarrisonRef,
    // Hero
    heroRecruited,
    setHeroRecruited,
    heroReviveAt,
    setHeroReviveAt,
    heroReviveCountdown,
    setHeroReviveCountdown,
    heroXpRef,
    heroAbilityCooldown,
    setHeroAbilityCooldown,
    heroShoutCooldown,
    setHeroShoutCooldown,
    // Battle shout
    battleShoutUntil,
    setBattleShoutUntil,
    battleShoutUntilRef,
    // Harvest boon / earthquake
    harvestBoonCooldown,
    setHarvestBoonCooldown,
    harvestBoonActive,
    setHarvestBoonActive,
    harvestBoonRef,
    earthquakeCooldown,
    setEarthquakeCooldown,
    earthquakeEffect,
    setEarthquakeEffect,
  };
}
