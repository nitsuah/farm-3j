import { useState, useEffect, useRef } from 'react';

import type { Upgrades } from '../../RTSUI';
import type { SaveData } from '../../game/types';

// Totals, farmhouse, rally point, stance and researched upgrades.
export function useProgressionState(INITIAL_SAVE: SaveData | null) {
  // ---- Kill / resource totals ----
  const [killCount, setKillCount] = useState(
    () => INITIAL_SAVE?.killCount ?? 0
  );
  const [totalGold, setTotalGold] = useState(
    () => INITIAL_SAVE?.totalGold ?? 0
  );
  const [totalLumber, setTotalLumber] = useState(
    () => INITIAL_SAVE?.totalLumber ?? 0
  );
  const [totalStone, setTotalStone] = useState(
    () => INITIAL_SAVE?.totalStone ?? 0
  );

  // ---- Farmhouse ----
  const [farmhouse, setFarmhouse] = useState<{ built: boolean; level: number }>(
    () => INITIAL_SAVE?.farmhouse ?? { built: false, level: 0 }
  );

  // ---- Rally point ----
  const [rallyPoint, setRallyPoint] = useState<{
    x: number;
    y: number;
  } | null>(() => INITIAL_SAVE?.rallyPoint ?? null);
  const rallyPointRef = useRef(rallyPoint);
  useEffect(() => {
    rallyPointRef.current = rallyPoint;
  }, [rallyPoint]);

  // ---- Stance ----
  const [stance, setStance] = useState<'aggressive' | 'passive'>('aggressive');
  const stanceRef = useRef<'aggressive' | 'passive'>('aggressive');
  useEffect(() => {
    stanceRef.current = stance;
  }, [stance]);

  // ---- Upgrades ----
  const [upgrades, setUpgrades] = useState<Upgrades>(
    () =>
      INITIAL_SAVE?.upgrades ?? {
        sharperTools: 0,
        swiftHarvest: 0,
        ironWill: 0,
      }
  );
  const upgradesRef = useRef(upgrades);
  useEffect(() => {
    upgradesRef.current = upgrades;
  }, [upgrades]);

  // ---- Blacksmith upgrades ----
  const [blacksmithUpgrades, setBlacksmithUpgrades] = useState(
    () => INITIAL_SAVE?.blacksmithUpgrades ?? { steelEdge: 0, ironHide: 0 }
  );
  const blacksmithUpgradesRef = useRef(blacksmithUpgrades);
  useEffect(() => {
    blacksmithUpgradesRef.current = blacksmithUpgrades;
  }, [blacksmithUpgrades]);

  // ---- Guard tower research ----
  const [guardTowerResearched, setGuardTowerResearched] = useState(
    () => INITIAL_SAVE?.guardTowerResearched ?? false
  );
  const guardTowerRef = useRef(guardTowerResearched);
  useEffect(() => {
    guardTowerRef.current = guardTowerResearched;
  }, [guardTowerResearched]);

  // ---- Barracks tech ----
  const [barracksTech, setBarracksTech] = useState(
    () =>
      INITIAL_SAVE?.barracksTech ?? {
        veteranTraining: false,
        warDrums: false,
      }
  );
  const barracksTechRef = useRef(barracksTech);
  useEffect(() => {
    barracksTechRef.current = barracksTech;
  }, [barracksTech]);

  return {
    // Totals
    killCount,
    setKillCount,
    totalGold,
    setTotalGold,
    totalLumber,
    setTotalLumber,
    totalStone,
    setTotalStone,
    // Farmhouse
    farmhouse,
    setFarmhouse,
    // Rally point
    rallyPoint,
    setRallyPoint,
    rallyPointRef,
    // Stance
    stance,
    setStance,
    stanceRef,
    // Upgrades
    upgrades,
    setUpgrades,
    upgradesRef,
    // Blacksmith
    blacksmithUpgrades,
    setBlacksmithUpgrades,
    blacksmithUpgradesRef,
    // Guard tower
    guardTowerResearched,
    setGuardTowerResearched,
    guardTowerRef,
    // Barracks tech
    barracksTech,
    setBarracksTech,
    barracksTechRef,
  };
}
