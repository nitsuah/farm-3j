'use client';
import { useCallback, useState } from 'react';

import {
  ALL_ACHIEVEMENTS,
  unlockAchievement,
  type Achievement,
} from '../game/achievements';
import { Snd } from '../game/sound';
import { useAchievementTracking } from './useAchievementTracking';
import type { RTSGameStateReturn } from './useRTSGameState';

// Achievement unlocking, its toast and the panel toggle.
export function useAchievements({
  killCount,
  wave,
  totalGold,
  workers,
  heroItems,
  placedBuildings,
  blacksmithUpgrades,
}: RTSGameStateReturn) {
  const [achievementToast, setAchievementToast] = useState<Achievement | null>(
    null
  );
  const [achievementPanelOpen, setAchievementPanelOpen] = useState(false);

  const triggerAchievement = useCallback((id: string) => {
    const isNew = unlockAchievement(id);
    if (!isNew) return;
    const achv = ALL_ACHIEVEMENTS.find(a => a.id === id);
    if (!achv) return;
    Snd.achievementUnlock();
    setAchievementToast(achv);
    window.setTimeout(() => setAchievementToast(null), 4500);
  }, []);

  // Achievement tracking
  useAchievementTracking({
    killCount,
    wave,
    totalGold,
    workers,
    heroItems,
    placedBuildings,
    blacksmithUpgrades,
    onAchievement: triggerAchievement,
  });

  return {
    achievementToast,
    achievementPanelOpen,
    setAchievementPanelOpen,
    triggerAchievement,
  };
}
