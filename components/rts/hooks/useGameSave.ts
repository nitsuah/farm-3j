'use client';
import { useCallback, useEffect, useRef, useState } from 'react';

import { writeSave, type SaveSlot } from '../game/persistence';
import type { DifficultyConfig } from '../RTSGameRoot';
import type { RTSGameStateReturn } from './useRTSGameState';

// The save action, its status flash and the 30 s auto-save.
export function useGameSave(
  {
    resources,
    farmhouse,
    killCount,
    totalGold,
    totalLumber,
    totalStone,
    enemyBarnHp,
    rallyPoint,
    fogExplored,
    guardTowerResearched,
    barracksTech,
    blacksmithUpgrades,
    heroRecruited,
    heroXpRef,
    gameOver,
    workersRef,
    treesRef,
    goldMinesRef,
    stoneNodesRef,
    placedBuildingsRef,
    buildingIdRef,
    upgradesRef,
    waveRef,
    playerBarnHpRef,
  }: RTSGameStateReturn,
  difficulty: DifficultyConfig | undefined,
  slot: SaveSlot
) {
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');

  const doSave = useCallback(() => {
    writeSave(
      {
        version: 1,
        resources,
        workers: workersRef.current.map(w => ({
          id: w.id,
          x: Math.round(w.x),
          y: Math.round(w.y),
          hp: w.hp,
          maxHp: w.maxHp,
          unitType: w.unitType,
          group: w.group,
          xp: w.xp,
          level: w.level,
          gathering: w.gathering,
          state: w.state,
        })),
        trees: treesRef.current,
        goldMines: goldMinesRef.current,
        stoneNodes: stoneNodesRef.current,
        placedBuildings: placedBuildingsRef.current,
        buildingNextId: buildingIdRef.current,
        farmhouse,
        upgrades: upgradesRef.current,
        wave: waveRef.current,
        killCount,
        totalGold,
        totalLumber,
        totalStone,
        playerBarnHp: playerBarnHpRef.current,
        enemyBarnHp,
        rallyPoint,
        fogExplored,
        guardTowerResearched,
        barracksTech,
        blacksmithUpgrades,
        heroRecruited,
        heroXp: heroXpRef.current,
        savedAt: Date.now(),
        difficultyId: difficulty?.id,
      },
      slot
    );
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  }, [
    resources,
    farmhouse,
    killCount,
    totalGold,
    totalLumber,
    totalStone,
    enemyBarnHp,
    rallyPoint,
    fogExplored,
    guardTowerResearched,
    barracksTech,
    blacksmithUpgrades,
    heroRecruited,
  ]);

  // Auto-save every 30 seconds. The ref keeps income, which replaces doSave
  // constantly, from restarting the countdown.
  const doSaveRef = useRef(doSave);
  useEffect(() => {
    doSaveRef.current = doSave;
  }, [doSave]);
  useEffect(() => {
    if (gameOver) return;
    const id = setInterval(() => doSaveRef.current(), 30000);
    return () => clearInterval(id);
  }, [gameOver]);

  return { saveStatus, doSave };
}
