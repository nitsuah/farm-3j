import { useCallback, useEffect, useRef } from 'react';

import { computeGruntHp, computeGruntCount } from './spawnHelpers';
import { getWallTileSet } from '../game/mapSelectors';
import { BARN_POS, GRUNT_SPAWN_MS } from '../game/constants';
import { Snd } from '../game/sound';
import {
  spawnTowers,
  spawnWalls,
  spawnGrunts,
  spawnSiegeUnits,
  spawnSupportUnits,
  spawnMagicUnits,
  spawnLurkers,
  buildWavePreview,
} from './ai/spawnWaves';

import type { RTSGameContext } from './context';

export function useWaveSpawner(ctx: RTSGameContext) {
  const {
    difficulty,
    onAchievement,
    addFloatingText,
    barnDmgThisWaveRef,
    enemyWallIdRef,
    gameOver,
    gameOverRef,
    gameSpeed,
    gruntIdRef,
    necromancerIdRef,
    nextWaveAtRef,
    placedBuildingsRef,
    previewTimerRef,
    sapperIdRef,
    setEnemyGrunts,
    setEnemyLurkers,
    setEnemyNecromancers,
    setEnemySappers,
    setEnemyShamans,
    setEnemySiege,
    setEnemyTowers,
    setEnemyTrolls,
    setEnemyWalls,
    setEnemyWarchiefs,
    setEnemyWarlords,
    setEnemyWitchDoctors,
    setNextWaveAt,
    setResources,
    setWave,
    setWaveAnnouncement,
    setWavePreview,
    shamanIdRef,
    siegeIdRef,
    spawnTimerRef,
    trollIdRef,
    lurkerIdRef,
    warchiefIdRef,
    warlordIdRef,
    waveRef,
    waveTimerRemainingRef,
    witchDoctorIdRef,
  } = ctx;

  // Wave-based grunt spawner
  const doSpawnWave = useCallback(() => {
    if (gameOverRef.current) return;
    const newWave = waveRef.current + 1;

    // Wave clear bonus: if barn took no damage last wave, award bonus gold
    if (newWave > 1 && barnDmgThisWaveRef.current === 0) {
      const bonus = 20 + newWave * 3;
      setResources(r => ({ ...r, gold: r.gold + bonus }));
      addFloatingText(
        BARN_POS.x,
        BARN_POS.y,
        `✨ Flawless! +${bonus}🪙`,
        '#fbbf24'
      );
      onAchievement('flawless');
    }
    barnDmgThisWaveRef.current = 0;
    waveRef.current = newWave;
    setWave(newWave);
    Snd.waveWarning();

    // Compute wall set once for all spawn functions
    const wallSet: Set<string> = getWallTileSet(placedBuildingsRef.current);

    // Spawn towers/walls/grunts/siege/support/magic/lurkers
    spawnTowers(ctx, newWave);
    spawnWalls(ctx, newWave);
    spawnGrunts(ctx, newWave, wallSet);
    spawnSiegeUnits(ctx, newWave, wallSet);
    spawnSupportUnits(ctx, newWave, wallSet);
    spawnMagicUnits(ctx, newWave, wallSet);
    spawnLurkers(ctx, newWave, wallSet);

    const nextDelay = Math.max(
      12000,
      Math.round(
        (GRUNT_SPAWN_MS - (newWave - 1) * 800) *
          (difficulty?.waveIntervalMult ?? 1)
      )
    );
    setNextWaveAt(Date.now() + nextDelay);
    spawnTimerRef.current = window.setTimeout(doSpawnWave, nextDelay);

    // Wave preview
    buildWavePreview(ctx, newWave, nextDelay);
  }, [
    difficulty,
    onAchievement,
    addFloatingText,
    barnDmgThisWaveRef,
    enemyWallIdRef,
    gameOverRef,
    gruntIdRef,
    necromancerIdRef,
    nextWaveAtRef,
    placedBuildingsRef,
    previewTimerRef,
    sapperIdRef,
    setEnemyGrunts,
    setEnemyLurkers,
    setEnemyNecromancers,
    setEnemySappers,
    setEnemyShamans,
    setEnemySiege,
    setEnemyTowers,
    setEnemyTrolls,
    setEnemyWalls,
    setEnemyWarchiefs,
    setEnemyWarlords,
    setEnemyWitchDoctors,
    setNextWaveAt,
    setResources,
    setWave,
    setWaveAnnouncement,
    setWavePreview,
    shamanIdRef,
    siegeIdRef,
    spawnTimerRef,
    trollIdRef,
    lurkerIdRef,
    warchiefIdRef,
    warlordIdRef,
    waveRef,
    waveTimerRemainingRef,
    witchDoctorIdRef,
  ]);

  useEffect(() => {
    if (gameOver) {
      if (spawnTimerRef.current) {
        clearTimeout(spawnTimerRef.current);
        spawnTimerRef.current = null;
      }
      return;
    }
    // Don't start wave timer while paused — pause/resume effect handles it
    if (gameSpeed === 0) return;
    const firstDelay = Math.round(
      GRUNT_SPAWN_MS * (difficulty?.waveIntervalMult ?? 1)
    );
    setNextWaveAt(Date.now() + firstDelay);
    spawnTimerRef.current = window.setTimeout(doSpawnWave, firstDelay);
    return () => {
      if (spawnTimerRef.current) clearTimeout(spawnTimerRef.current);
    };
  }, [gameOver, doSpawnWave, gameSpeed]);

  // Pause / resume wave spawn timer when gameSpeed toggles between 0 and running
  const doSpawnWaveRef = useRef(doSpawnWave);
  useEffect(() => {
    doSpawnWaveRef.current = doSpawnWave;
  }, [doSpawnWave]);
  useEffect(() => {
    if (gameOver) return;
    if (gameSpeed === 0) {
      // Pausing: cancel timer and save remaining time
      if (spawnTimerRef.current !== null && nextWaveAtRef.current !== null) {
        clearTimeout(spawnTimerRef.current);
        spawnTimerRef.current = null;
        waveTimerRemainingRef.current = Math.max(
          1000,
          nextWaveAtRef.current - Date.now()
        );
      }
    } else {
      // Unpausing: restart timer if we saved remaining time
      if (
        waveTimerRemainingRef.current !== null &&
        spawnTimerRef.current === null
      ) {
        const remaining = waveTimerRemainingRef.current;
        waveTimerRemainingRef.current = null;
        setNextWaveAt(Date.now() + remaining);
        spawnTimerRef.current = window.setTimeout(
          () => doSpawnWaveRef.current(),
          remaining
        );
      }
    }
  }, [gameSpeed, gameOver]);
}
