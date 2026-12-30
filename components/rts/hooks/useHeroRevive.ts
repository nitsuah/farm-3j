'use client';
import { useEffect } from 'react';

import { BARN_POS, HERO_MAX_HP } from '../game/constants';
import { heroReviveDelayMs, makeUnit, nextUnitId } from '../game/units';
import type { useFloatingText } from './useFloatingText';
import type { RTSGameStateReturn } from './useRTSGameState';

// Hero death, the auto-revive countdown and the paid instant revive.
export function useHeroRevive(
  {
    workers,
    setWorkers,
    resources,
    setResources,
    wave,
    waveRef,
    gameOver,
    heroRecruited,
    heroReviveAt,
    setHeroReviveAt,
    setHeroReviveCountdown,
    heroXpRef,
    garrisonedRef,
    towerGarrisonRef,
  }: RTSGameStateReturn,
  addFloatingText: ReturnType<typeof useFloatingText>['addFloatingText']
) {
  // Hero revive timer — ticks down, spawns hero on completion
  useEffect(() => {
    if (heroReviveAt === null) {
      setHeroReviveCountdown(0);
      return;
    }
    const id = setInterval(() => {
      const remaining = Math.max(
        0,
        Math.ceil((heroReviveAt - Date.now()) / 1000)
      );
      setHeroReviveCountdown(remaining);
      if (remaining <= 0) {
        clearInterval(id);
        setHeroReviveAt(null);
        setWorkers(ws => {
          const newId = nextUnitId(
            ws,
            garrisonedRef.current,
            towerGarrisonRef.current
          );
          const hero = makeUnit(newId, BARN_POS.x, BARN_POS.y, 'hero');
          const saved = heroXpRef.current;
          return [
            ...ws,
            saved
              ? {
                  ...hero,
                  xp: saved.xp,
                  level: saved.level,
                  maxHp: HERO_MAX_HP + saved.level * 10,
                  hp: HERO_MAX_HP + saved.level * 10,
                }
              : hero,
          ];
        });
        addFloatingText(
          BARN_POS.x,
          BARN_POS.y,
          '🦸 Barnabas Returns!',
          '#fbbf24'
        );
      }
    }, 500);
    return () => clearInterval(id);
  }, [heroReviveAt, addFloatingText]);

  // Detect hero death â†' start auto-revive timer
  useEffect(() => {
    if (!heroRecruited || heroReviveAt !== null || gameOver) return;
    const hero = workers.find(w => w.unitType === 'hero');
    if (!hero || hero.hp > 0) return;
    heroXpRef.current = { xp: hero.xp, level: hero.level };
    const reviveDelay = heroReviveDelayMs(waveRef.current);
    setHeroReviveAt(Date.now() + reviveDelay);
    setWorkers(ws => ws.filter(w => w.unitType !== 'hero'));
    addFloatingText(hero.x, hero.y, '🦸 Barnabas Fallen!', '#f97316');
  }, [workers, heroRecruited, heroReviveAt, gameOver, addFloatingText]);

  const onInstantRevive = () => {
    const cost = Math.min(200, 80 + wave * 5);
    if (resources.gold < cost) return;
    setResources(r => ({ ...r, gold: r.gold - cost }));
    setHeroReviveAt(null);
    const saved = heroXpRef.current;
    setWorkers(ws => {
      const newId = nextUnitId(
        ws,
        garrisonedRef.current,
        towerGarrisonRef.current
      );
      const hero = makeUnit(newId, BARN_POS.x, BARN_POS.y, 'hero');
      return [
        ...ws,
        saved
          ? {
              ...hero,
              xp: saved.xp,
              level: saved.level,
              maxHp: HERO_MAX_HP + saved.level * 10,
              hp: HERO_MAX_HP + saved.level * 10,
            }
          : hero,
      ];
    });
    addFloatingText(BARN_POS.x, BARN_POS.y, '🦸 Revived!', '#fbbf24');
  };

  return { onInstantRevive };
}
