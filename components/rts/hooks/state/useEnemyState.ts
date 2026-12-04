import { useState, useEffect, useRef } from 'react';

import { ARCHER_TOWER_HP, ARCHER_TOWER_POS } from '../../game/constants';
import type {
  EnemyGrunt,
  EnemyLurker,
  EnemyNecromancer,
  EnemySapper,
  EnemyShaman,
  EnemySiege,
  EnemyTower,
  EnemyTroll,
  EnemyWarchief,
  EnemyWarlord,
  EnemyWitchDoctor,
  NeutralCreep,
  SaveData,
  UnitType,
} from '../../game/types';
import { makeCreeps } from './factories';

// Enemy forces, neutral creeps, the wave counter and death markers.
export function useEnemyState(INITIAL_SAVE: SaveData | null) {
  // ---- Enemy grunts ----
  const [enemyGrunts, setEnemyGrunts] = useState<EnemyGrunt[]>([]);
  const enemyGruntsRef = useRef(enemyGrunts);
  useEffect(() => {
    enemyGruntsRef.current = enemyGrunts;
  }, [enemyGrunts]);
  const gruntIdRef = useRef(1);
  const gruntAttackTimeoutsRef = useRef<Record<number, number>>({});

  // ---- Neutral creeps ----
  const [neutralCreeps, setNeutralCreeps] = useState<NeutralCreep[]>(() =>
    makeCreeps()
  );
  const neutralCreepsRef = useRef(neutralCreeps);
  useEffect(() => {
    neutralCreepsRef.current = neutralCreeps;
  }, [neutralCreeps]);
  const [clearedCamps, setClearedCamps] = useState<Set<number>>(
    () => new Set()
  );
  const campClearedAtRef = useRef<Record<number, number>>({});
  const creepAttackTimeoutsRef = useRef<Record<number, number>>({});
  const creepIdCounterRef = useRef(1000);

  // ---- Wave / tick ----
  const [wave, setWave] = useState(() => INITIAL_SAVE?.wave ?? 0);
  const waveRef = useRef(INITIAL_SAVE?.wave ?? 0);
  useEffect(() => {
    waveRef.current = wave;
  }, [wave]);
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = window.setInterval(() => setTick(t => t + 1), 1000);
    return () => clearInterval(id);
  }, []);

  // ---- Enemy towers & walls ----
  const [enemyTowers, setEnemyTowers] = useState<EnemyTower[]>(() => [
    {
      id: -1,
      x: ARCHER_TOWER_POS.x,
      y: ARCHER_TOWER_POS.y,
      hp: ARCHER_TOWER_HP,
      maxHp: ARCHER_TOWER_HP,
    },
  ]);
  const enemyTowersRef = useRef<EnemyTower[]>([
    {
      id: -1,
      x: ARCHER_TOWER_POS.x,
      y: ARCHER_TOWER_POS.y,
      hp: ARCHER_TOWER_HP,
      maxHp: ARCHER_TOWER_HP,
    },
  ]);
  useEffect(() => {
    enemyTowersRef.current = enemyTowers;
  }, [enemyTowers]);
  const enemyTowerTimersRef = useRef<Record<number, number>>({});
  const [enemyWalls, setEnemyWalls] = useState<EnemyTower[]>([]);
  const enemyWallsRef = useRef<EnemyTower[]>([]);
  useEffect(() => {
    enemyWallsRef.current = enemyWalls;
  }, [enemyWalls]);
  const enemyWallIdRef = useRef(7000);

  // ---- Enemy siege ----
  const [enemySiege, setEnemySiege] = useState<EnemySiege[]>([]);
  const enemySiegeRef = useRef<EnemySiege[]>([]);
  useEffect(() => {
    enemySiegeRef.current = enemySiege;
  }, [enemySiege]);
  const siegeIdRef = useRef(1000);

  // ---- Enemy shamans ----
  const [enemyShamans, setEnemyShamans] = useState<EnemyShaman[]>([]);
  const enemyShamansRef = useRef<EnemyShaman[]>([]);
  useEffect(() => {
    enemyShamansRef.current = enemyShamans;
  }, [enemyShamans]);
  const shamanIdRef = useRef(2000);
  const shamanHealTimersRef = useRef<Record<number, number>>({});

  // ---- Enemy necromancers ----
  const [enemyNecromancers, setEnemyNecromancers] = useState<
    EnemyNecromancer[]
  >([]);
  const enemyNecromancersRef = useRef<EnemyNecromancer[]>([]);
  useEffect(() => {
    enemyNecromancersRef.current = enemyNecromancers;
  }, [enemyNecromancers]);
  const necromancerIdRef = useRef(7000);
  const necromancerRaiseTimersRef = useRef<Record<number, number>>({});

  // ---- Enemy witch doctors ----
  const [enemyWitchDoctors, setEnemyWitchDoctors] = useState<
    EnemyWitchDoctor[]
  >([]);
  const enemyWitchDoctorsRef = useRef<EnemyWitchDoctor[]>([]);
  useEffect(() => {
    enemyWitchDoctorsRef.current = enemyWitchDoctors;
  }, [enemyWitchDoctors]);
  const witchDoctorIdRef = useRef(8000);
  const witchDoctorBuffTimersRef = useRef<Record<number, number>>({});

  // ---- Enemy warchiefs ----
  const [enemyWarchiefs, setEnemyWarchiefs] = useState<EnemyWarchief[]>([]);
  const enemyWarchiefsRef = useRef<EnemyWarchief[]>([]);
  useEffect(() => {
    enemyWarchiefsRef.current = enemyWarchiefs;
  }, [enemyWarchiefs]);
  const warchiefIdRef = useRef(9000);

  // ---- Enemy warlords ----
  const [enemyWarlords, setEnemyWarlords] = useState<EnemyWarlord[]>([]);
  const enemyWarlordsRef = useRef<EnemyWarlord[]>([]);
  useEffect(() => {
    enemyWarlordsRef.current = enemyWarlords;
  }, [enemyWarlords]);
  const warlordIdRef = useRef(10000);

  // ---- Enemy lurkers ----
  const [enemyLurkers, setEnemyLurkers] = useState<EnemyLurker[]>([]);
  const enemyLurkersRef = useRef<EnemyLurker[]>([]);
  useEffect(() => {
    enemyLurkersRef.current = enemyLurkers;
  }, [enemyLurkers]);
  const lurkerIdRef = useRef(11000);
  const lurkerAttackTimeoutsRef = useRef<Record<number, number>>({});

  // ---- Enemy trolls ----
  const [enemyTrolls, setEnemyTrolls] = useState<EnemyTroll[]>([]);
  const enemyTrollsRef = useRef<EnemyTroll[]>([]);
  useEffect(() => {
    enemyTrollsRef.current = enemyTrolls;
  }, [enemyTrolls]);
  const trollIdRef = useRef(3000);
  const trollAttackTimersRef = useRef<Record<number, number>>({});

  // ---- Enemy sappers ----
  const [enemySappers, setEnemySappers] = useState<EnemySapper[]>([]);
  const enemySappersRef = useRef<EnemySapper[]>([]);
  useEffect(() => {
    enemySappersRef.current = enemySappers;
  }, [enemySappers]);
  const sapperIdRef = useRef(4000);

  // ---- Dead unit positions ----
  const [deadGruntPositions, setDeadGruntPositions] = useState<
    { x: number; y: number; t: number }[]
  >([]);
  const deadGruntPositionsRef = useRef<{ x: number; y: number; t: number }[]>(
    []
  );
  useEffect(() => {
    deadGruntPositionsRef.current = deadGruntPositions;
  }, [deadGruntPositions]);
  const [deadWorkerPositions, setDeadWorkerPositions] = useState<
    { x: number; y: number; t: number; unitType: UnitType }[]
  >([]);
  const deadWorkerIdsRef = useRef<Set<number>>(new Set());

  return {
    // Enemy grunts
    enemyGrunts,
    setEnemyGrunts,
    enemyGruntsRef,
    gruntIdRef,
    gruntAttackTimeoutsRef,
    // Neutral creeps
    neutralCreeps,
    setNeutralCreeps,
    neutralCreepsRef,
    clearedCamps,
    setClearedCamps,
    campClearedAtRef,
    creepAttackTimeoutsRef,
    creepIdCounterRef,
    // Wave
    wave,
    setWave,
    waveRef,
    // Enemy towers & walls
    enemyTowers,
    setEnemyTowers,
    enemyTowersRef,
    enemyTowerTimersRef,
    enemyWalls,
    setEnemyWalls,
    enemyWallsRef,
    enemyWallIdRef,
    // Enemy siege
    enemySiege,
    setEnemySiege,
    enemySiegeRef,
    siegeIdRef,
    // Enemy shamans
    enemyShamans,
    setEnemyShamans,
    enemyShamansRef,
    shamanIdRef,
    shamanHealTimersRef,
    // Enemy necromancers
    enemyNecromancers,
    setEnemyNecromancers,
    enemyNecromancersRef,
    necromancerIdRef,
    necromancerRaiseTimersRef,
    // Enemy witch doctors
    enemyWitchDoctors,
    setEnemyWitchDoctors,
    enemyWitchDoctorsRef,
    witchDoctorIdRef,
    witchDoctorBuffTimersRef,
    // Enemy warchiefs
    enemyWarchiefs,
    setEnemyWarchiefs,
    enemyWarchiefsRef,
    warchiefIdRef,
    // Enemy warlords
    enemyWarlords,
    setEnemyWarlords,
    enemyWarlordsRef,
    warlordIdRef,
    // Enemy lurkers
    enemyLurkers,
    setEnemyLurkers,
    enemyLurkersRef,
    lurkerIdRef,
    lurkerAttackTimeoutsRef,
    // Enemy trolls
    enemyTrolls,
    setEnemyTrolls,
    enemyTrollsRef,
    trollIdRef,
    trollAttackTimersRef,
    // Enemy sappers
    enemySappers,
    setEnemySappers,
    enemySappersRef,
    sapperIdRef,
    // Dead positions
    deadGruntPositions,
    setDeadGruntPositions,
    deadGruntPositionsRef,
    deadWorkerPositions,
    setDeadWorkerPositions,
    deadWorkerIdsRef,
  };
}
