'use client';
import { useEffect, useRef, useState } from 'react';

import { saveHighScore } from '../game/persistence';
import { Snd } from '../game/sound';
import type { RTSGameStateReturn } from './useRTSGameState';

// Records the high score and plays the jingle once when the game ends.
export function useGameEndTracking({
  gameOver,
  wave,
  killCount,
  totalGold,
}: RTSGameStateReturn) {
  const startTimeRef = useRef(Date.now());
  const [gameEndTime, setGameEndTime] = useState<number | null>(null);
  useEffect(() => {
    if (gameOver && !gameEndTime) {
      const endTime = Date.now();
      setGameEndTime(endTime);
      void saveHighScore({
        wave,
        kills: killCount,
        result: gameOver,
        gold: totalGold,
        time: Math.floor((endTime - startTimeRef.current) / 1000),
        date: new Date().toLocaleDateString(),
      });
      if (gameOver === 'victory') Snd.victory();
      else Snd.defeat();
    }
  }, [gameOver, gameEndTime, wave, killCount, totalGold]);

  return { startTimeRef, gameEndTime };
}
