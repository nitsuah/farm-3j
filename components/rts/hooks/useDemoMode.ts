'use client';
import { useEffect, useRef } from 'react';

import type { DifficultyConfig } from '../RTSGameRoot';
import type { RTSGameContext } from './context';
import type { RTSGameStateReturn } from './useRTSGameState';
import { useBotCommands } from './useBotCommands';
import { useBotController, type BotSnapshot } from './useBotController';

// ---------- Bot / Demo mode ----------
export function useDemoMode(
  gameState: RTSGameStateReturn,
  gameCtx: RTSGameContext,
  difficulty: DifficultyConfig | undefined,
  onNewGame: (() => void) | undefined
) {
  const {
    resources,
    workers,
    placedBuildings,
    tiles,
    wave,
    farmhouse,
    gameOver,
    buildingIdRef,
  } = gameState;
  const isDemo = difficulty?.id === 'demo';
  const botSnapshotRef = useRef<BotSnapshot | null>(null);
  useEffect(() => {
    botSnapshotRef.current = {
      resources,
      workers,
      placedBuildings,
      tiles,
      wave,
      farmhouse,
      gameOver,
    };
  }, [resources, workers, placedBuildings, tiles, wave, farmhouse, gameOver]);

  const botCommands = useBotCommands(gameCtx, buildingIdRef, botSnapshotRef);

  useBotController(gameCtx, botCommands, botSnapshotRef, isDemo);

  // Demo mode: auto-restart 5 s after game over so it loops as a showcase
  useEffect(() => {
    if (!isDemo || !gameOver) return;
    const id = window.setTimeout(() => {
      if (onNewGame) onNewGame();
    }, 5000);
    return () => window.clearTimeout(id);
  }, [isDemo, gameOver, onNewGame]);

  return isDemo;
}
