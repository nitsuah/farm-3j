// Hero abilities: rallying cry, battle shout and harvest boon.

import { useCallback } from 'react';

import {
  HERO_ABILITY_COOLDOWN_S,
  HERO_ABILITY_DAMAGE,
  HERO_ABILITY_RADIUS,
  HERO_SHOUT_COOLDOWN_S,
  HERO_SHOUT_DURATION_MS,
  HERO_SHOUT_RADIUS,
} from '../../game/constants';
import { tileDist } from '../../game/map';
import { Snd } from '../../game/sound';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useHeroAbilityHandlers(
  ctx: RTSGameContext,
  ui: RTSHandlerContext
) {
  const { addFloatingText, setEnemyGrunts, workers, workersRef } = ctx;
  const {
    heroAbilityCooldown,
    setHeroAbilityCooldown,
    heroShoutCooldown,
    setHeroShoutCooldown,
    setBattleShoutUntil,
    harvestBoonCooldown,
    harvestBoonActive,
    setHarvestBoonCooldown,
    setHarvestBoonActive,
    harvestBoonRef,
  } = ui;

  const handleHeroAbility = useCallback(() => {
    if (heroAbilityCooldown > 0) return;
    const hero = workersRef.current.find(w => w.unitType === 'hero');
    if (!hero) return;
    const hx = Math.round(hero.x),
      hy = Math.round(hero.y);
    setEnemyGrunts(gs =>
      gs.map(g => {
        if (tileDist(g.x, g.y, hx, hy) <= HERO_ABILITY_RADIUS) {
          addFloatingText(
            Math.round(g.x),
            Math.round(g.y),
            `-${HERO_ABILITY_DAMAGE}🗡️`,
            '#f59e0b'
          );
          return { ...g, hp: Math.max(0, g.hp - HERO_ABILITY_DAMAGE) };
        }
        return g;
      })
    );
    addFloatingText(hx, hy, '⚡ Rallying Cry!', '#fbbf24');
    Snd.ability();
    setHeroAbilityCooldown(HERO_ABILITY_COOLDOWN_S);
  }, [heroAbilityCooldown, addFloatingText]);

  const handleBattleShout = useCallback(() => {
    if (heroShoutCooldown > 0) return;
    const hero = workersRef.current.find(
      w => w.unitType === 'hero' && w.hp > 0 && w.level >= 2
    );
    if (!hero) return;
    const until = Date.now() + HERO_SHOUT_DURATION_MS;
    setBattleShoutUntil(until);
    addFloatingText(
      Math.round(hero.x),
      Math.round(hero.y),
      '📯 Battle Shout!',
      '#fb923c'
    );
    Snd.ability();
    workersRef.current
      .filter(
        w =>
          w.hp > 0 &&
          w.id !== hero.id &&
          tileDist(w.x, w.y, hero.x, hero.y) <= HERO_SHOUT_RADIUS
      )
      .forEach(w => {
        addFloatingText(
          Math.round(w.x),
          Math.round(w.y),
          '⚡ HASTED!',
          '#fbbf24'
        );
      });
    setHeroShoutCooldown(HERO_SHOUT_COOLDOWN_S);
  }, [heroShoutCooldown, addFloatingText]);

  const handleHarvestBoon = useCallback(() => {
    if (harvestBoonCooldown > 0 || harvestBoonActive) return;
    const hero = workersRef.current.find(w => w.unitType === 'hero');
    if (!hero) return;
    setHarvestBoonActive(true);
    harvestBoonRef.current = true;
    addFloatingText(
      Math.round(hero.x),
      Math.round(hero.y),
      '🌾 Harvest Boon!',
      '#86efac'
    );
    workers.forEach(w => {
      if (w.unitType === 'farmer')
        addFloatingText(Math.round(w.x), Math.round(w.y), '⚡', '#86efac');
    });
    setHarvestBoonCooldown(40);
    window.setTimeout(() => {
      setHarvestBoonActive(false);
      harvestBoonRef.current = false;
    }, 10000);
  }, [harvestBoonCooldown, harvestBoonActive, addFloatingText, workers]);

  return { handleHeroAbility, handleBattleShout, handleHarvestBoon };
}
