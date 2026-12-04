// Earthquake and the swordsman / cavalry special abilities.

import { useCallback } from 'react';

import type { EnemyGrunt } from '../../game/types';
import {
  ATTACK_DAMAGE,
  CAVALRY_SPRINT_COOLDOWN_S,
  CAVALRY_SPRINT_DURATION_MS,
  EARTHQUAKE_COOLDOWN_S,
  EARTHQUAKE_DAMAGE,
  EARTHQUAKE_RADIUS,
  EARTHQUAKE_STUN_MS,
  SWORDSMAN_CHARGE_COOLDOWN_S,
  SWORDSMAN_CHARGE_DAMAGE_MULT,
  SWORDSMAN_DAMAGE_BONUS,
} from '../../game/constants';
import { tileDist } from '../../game/map';
import { Snd } from '../../game/sound';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useUnitAbilityHandlers(
  ctx: RTSGameContext,
  ui: RTSHandlerContext
) {
  const {
    addFloatingText,
    blacksmithUpgradesRef,
    enemyGruntsRef,
    setEnemyGrunts,
    setEnemyShamans,
    setEnemySiege,
    setEnemyTrolls,
    setEnemyWarchiefs,
    setWorkers,
    shrineWarBuffRef,
    upgradesRef,
    workersRef,
  } = ctx;
  const { earthquakeCooldown, setEarthquakeCooldown, setEarthquakeEffect } = ui;

  const handleEarthquake = useCallback(() => {
    if (earthquakeCooldown > 0) return;
    const hero = workersRef.current.find(
      w => w.unitType === 'hero' && w.hp > 0 && w.level >= 3
    );
    if (!hero) return;
    const hx = Math.round(hero.x),
      hy = Math.round(hero.y);
    const now = Date.now();
    const stunUntil = now + EARTHQUAKE_STUN_MS;
    setEnemyGrunts(gs =>
      gs.map(g =>
        tileDist(g.x, g.y, hx, hy) <= EARTHQUAKE_RADIUS
          ? {
              ...g,
              hp: Math.max(0, g.hp - EARTHQUAKE_DAMAGE),
              frozenUntil: stunUntil,
            }
          : g
      )
    );
    setEnemyShamans(ss =>
      ss.map(s =>
        tileDist(s.x, s.y, hx, hy) <= EARTHQUAKE_RADIUS
          ? { ...s, hp: Math.max(0, s.hp - EARTHQUAKE_DAMAGE) }
          : s
      )
    );
    setEnemyTrolls(ts =>
      ts.map(t =>
        tileDist(t.x, t.y, hx, hy) <= EARTHQUAKE_RADIUS
          ? { ...t, hp: Math.max(0, t.hp - EARTHQUAKE_DAMAGE) }
          : t
      )
    );
    setEnemySiege(rs =>
      rs.map(r =>
        tileDist(r.x, r.y, hx, hy) <= EARTHQUAKE_RADIUS
          ? { ...r, hp: Math.max(0, r.hp - EARTHQUAKE_DAMAGE) }
          : r
      )
    );
    setEnemyWarchiefs(ws2 =>
      ws2.map(wc =>
        tileDist(wc.x, wc.y, hx, hy) <= EARTHQUAKE_RADIUS
          ? { ...wc, hp: Math.max(0, wc.hp - EARTHQUAKE_DAMAGE) }
          : wc
      )
    );
    addFloatingText(hx, hy, '🌋 EARTHQUAKE!', '#f59e0b');
    setEarthquakeEffect({ x: hx, y: hy, at: now });
    Snd.ability();
    setEarthquakeCooldown(EARTHQUAKE_COOLDOWN_S);
  }, [earthquakeCooldown, addFloatingText]);

  // Unit special abilities

  const handleSwordsmanCharge = useCallback(() => {
    const swords = workersRef.current.filter(
      w => w.selected && w.unitType === 'swordsman' && w.chargeCooldown <= 0
    );
    if (swords.length === 0) return;
    const allGrunts = enemyGruntsRef.current.filter(g => g.hp > 0);
    if (allGrunts.length === 0) return;
    Snd.charge();
    swords.forEach(sw => {
      const nearest = allGrunts.reduce<EnemyGrunt | null>(
        (best, g) =>
          !best ||
          tileDist(sw.x, sw.y, g.x, g.y) < tileDist(best.x, best.y, sw.x, sw.y)
            ? g
            : best,
        null
      );
      if (!nearest) return;
      const dmg =
        (ATTACK_DAMAGE +
          SWORDSMAN_DAMAGE_BONUS +
          upgradesRef.current.sharperTools * 5 +
          blacksmithUpgradesRef.current.steelEdge * 5 +
          (shrineWarBuffRef.current ? 5 : 0)) *
        SWORDSMAN_CHARGE_DAMAGE_MULT;
      addFloatingText(
        Math.round(nearest.x),
        Math.round(nearest.y),
        `⚔️-${dmg}`,
        '#ef4444'
      );
      addFloatingText(
        Math.round(sw.x),
        Math.round(sw.y),
        '⚡ Charge!',
        '#fbbf24'
      );
      setEnemyGrunts(gs =>
        gs.map(g =>
          g.id === nearest.id ? { ...g, hp: Math.max(0, g.hp - dmg) } : g
        )
      );
    });
    setWorkers(ws =>
      ws.map(w =>
        swords.some(s => s.id === w.id)
          ? { ...w, chargeCooldown: SWORDSMAN_CHARGE_COOLDOWN_S }
          : w
      )
    );
  }, [addFloatingText]);

  const handleCavalrySprint = useCallback(() => {
    const cav = workersRef.current.filter(
      w => w.selected && w.unitType === 'cavalry' && w.sprintCooldown <= 0
    );
    if (cav.length === 0) return;
    Snd.charge();
    const ids = new Set(cav.map(w => w.id));
    setWorkers(ws =>
      ws.map(w =>
        ids.has(w.id)
          ? { ...w, sprinting: true, sprintCooldown: CAVALRY_SPRINT_COOLDOWN_S }
          : w
      )
    );
    cav.forEach(c =>
      addFloatingText(Math.round(c.x), Math.round(c.y), '🐴 Sprint!', '#f59e0b')
    );
    window.setTimeout(() => {
      setWorkers(ws =>
        ws.map(w => (ids.has(w.id) ? { ...w, sprinting: false } : w))
      );
    }, CAVALRY_SPRINT_DURATION_MS);
  }, [addFloatingText]);

  return { handleEarthquake, handleSwordsmanCharge, handleCavalrySprint };
}
