import { useState, useEffect, useRef } from 'react';

import { ENEMY_BARN_MAX_HP, PLAYER_BARN_MAX_HP } from '../../game/constants';
import type { SaveData } from '../../game/types';

// Wave UI, game over, wave timers, shrines, game speed and barn HP.
export function useMatchState(INITIAL_SAVE: SaveData | null) {
  // ---- Wave announcements ----
  const [waveAnnouncement, setWaveAnnouncement] = useState<string | null>(null);
  const [wavePreview, setWavePreview] = useState<string | null>(null);
  const previewTimerRef = useRef<number | null>(null);

  // ---- Game over ----
  const [gameOver, setGameOver] = useState<'victory' | 'defeat' | null>(null);
  const gameOverRef = useRef<'victory' | 'defeat' | null>(null);
  useEffect(() => {
    gameOverRef.current = gameOver;
  }, [gameOver]);

  // ---- Spawn / wave timers ----
  const spawnTimerRef = useRef<number | null>(null);
  const [nextWaveAt, setNextWaveAt] = useState<number | null>(null);
  const nextWaveAtRef = useRef<number | null>(null);
  useEffect(() => {
    nextWaveAtRef.current = nextWaveAt;
  }, [nextWaveAt]);
  const waveTimerRemainingRef = useRef<number | null>(null);

  // ---- Shrines ----
  const [capturedShrines, setCapturedShrines] = useState<Set<number>>(
    new Set()
  );
  const capturedShrinesRef = useRef<Set<number>>(new Set());
  useEffect(() => {
    capturedShrinesRef.current = capturedShrines;
  }, [capturedShrines]);
  const [shrineCapturing, setShrineCapturing] = useState<{
    shrineId: number;
    workerId: number;
    startedAt: number;
  } | null>(null);
  const shrineCapturingRef = useRef<{
    shrineId: number;
    workerId: number;
    startedAt: number;
  } | null>(null);
  useEffect(() => {
    shrineCapturingRef.current = shrineCapturing;
  }, [shrineCapturing]);
  const [shrineWarBuff, setShrineWarBuff] = useState(false);
  const shrineWarBuffRef = useRef(false);
  useEffect(() => {
    shrineWarBuffRef.current = shrineWarBuff;
  }, [shrineWarBuff]);
  const [shrinePlentyBuff, setShrinePlentyBuff] = useState(false);
  const shrinePlentyBuffRef = useRef(false);
  useEffect(() => {
    shrinePlentyBuffRef.current = shrinePlentyBuff;
  }, [shrinePlentyBuff]);

  // ---- Game speed ----
  const [gameSpeed, setGameSpeed] = useState(0);
  const gameSpeedRef = useRef(0);
  useEffect(() => {
    gameSpeedRef.current = gameSpeed;
  }, [gameSpeed]);

  // ---- Barn damage tracking ----
  const barnDmgThisWaveRef = useRef(0);
  const sallyForthThresholdsRef = useRef<Set<number>>(new Set([150, 100, 50]));
  const lastStandEnrageRef = useRef(false);

  // ---- Enemy barn HP ----
  const [enemyBarnHp, setEnemyBarnHp] = useState(
    () => INITIAL_SAVE?.enemyBarnHp ?? ENEMY_BARN_MAX_HP
  );
  const enemyBarnHpRef = useRef(INITIAL_SAVE?.enemyBarnHp ?? ENEMY_BARN_MAX_HP);
  useEffect(() => {
    enemyBarnHpRef.current = enemyBarnHp;
  }, [enemyBarnHp]);

  // ---- Player barn HP ----
  const [playerBarnHp, setPlayerBarnHp] = useState(
    () => INITIAL_SAVE?.playerBarnHp ?? PLAYER_BARN_MAX_HP
  );
  const playerBarnHpRef = useRef(
    INITIAL_SAVE?.playerBarnHp ?? PLAYER_BARN_MAX_HP
  );
  useEffect(() => {
    playerBarnHpRef.current = playerBarnHp;
  }, [playerBarnHp]);

  return {
    // Wave announcements
    waveAnnouncement,
    setWaveAnnouncement,
    wavePreview,
    setWavePreview,
    previewTimerRef,
    // Game over
    gameOver,
    setGameOver,
    gameOverRef,
    // Wave timers
    spawnTimerRef,
    nextWaveAt,
    setNextWaveAt,
    nextWaveAtRef,
    waveTimerRemainingRef,
    // Shrines
    capturedShrines,
    setCapturedShrines,
    capturedShrinesRef,
    shrineCapturing,
    setShrineCapturing,
    shrineCapturingRef,
    shrineWarBuff,
    setShrineWarBuff,
    shrineWarBuffRef,
    shrinePlentyBuff,
    setShrinePlentyBuff,
    shrinePlentyBuffRef,
    // Game speed
    gameSpeed,
    setGameSpeed,
    gameSpeedRef,
    // Barn
    barnDmgThisWaveRef,
    sallyForthThresholdsRef,
    lastStandEnrageRef,
    enemyBarnHp,
    setEnemyBarnHp,
    enemyBarnHpRef,
    playerBarnHp,
    setPlayerBarnHp,
    playerBarnHpRef,
  };
}
