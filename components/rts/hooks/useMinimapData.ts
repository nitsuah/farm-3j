'use client';
import { useMemo } from 'react';

import { CREEP_CAMPS } from '../game/constants';
import type { RTSGameStateReturn } from './useRTSGameState';

// What the status column's minimap draws.
export function useMinimapData(
  {
    workers,
    enemyGrunts,
    enemyBarnHp,
    placedBuildings,
    clearedCamps,
    goldMines,
    stoneNodes,
    trees,
    enemyTowers,
    enemySiege,
    enemyShamans,
    enemyTrolls,
    enemySappers,
    enemyWitchDoctors,
    enemyWarchiefs,
    fogExplored,
    enemyWalls,
    lootCrates,
    droppedItems,
    enemyWarlords,
    enemyLurkers,
  }: RTSGameStateReturn,
  minimapPings: { x: number; y: number; t: number }[]
) {
  const minimapData = useMemo(
    () => ({
      workers: workers.map(w => ({ x: w.x, y: w.y, selected: w.selected })),
      grunts: enemyGrunts.map(g => ({ x: g.x, y: g.y })),
      enemyBarnAlive: enemyBarnHp > 0,
      buildings: placedBuildings.map(b => ({ x: b.x, y: b.y, type: b.type })),
      creepCamps: CREEP_CAMPS.map(c => ({
        x: c.x,
        y: c.y,
        cleared: clearedCamps.has(c.id),
      })),
      enemyTowers: enemyTowers
        .filter(t => t.hp > 0)
        .map(t => ({ x: t.x, y: t.y })),
      goldNodes: goldMines
        .filter(m => m.amount > 0)
        .map(m => ({ x: m.x, y: m.y })),
      stoneNodes: stoneNodes
        .filter(n => n.amount > 0)
        .map(n => ({ x: n.x, y: n.y })),
      treeNodes: trees.filter(t => t.amount > 0).map(t => ({ x: t.x, y: t.y })),
      warRams: enemySiege.filter(r => r.hp > 0).map(r => ({ x: r.x, y: r.y })),
      shamans: enemyShamans
        .filter(s => s.hp > 0)
        .map(s => ({ x: s.x, y: s.y })),
      trolls: enemyTrolls.filter(t => t.hp > 0).map(t => ({ x: t.x, y: t.y })),
      sappers: enemySappers
        .filter(s => s.hp > 0 && !s.exploded)
        .map(s => ({ x: s.x, y: s.y })),
      witchDoctors: enemyWitchDoctors
        .filter(d => d.hp > 0)
        .map(d => ({ x: d.x, y: d.y })),
      warchiefs: enemyWarchiefs
        .filter(wc2 => wc2.hp > 0)
        .map(wc2 => ({ x: wc2.x, y: wc2.y })),
      fogExplored,
      attackPings: minimapPings.filter(p => Date.now() - p.t < 2500),
      enemyWalls: enemyWalls
        .filter(ew => ew.hp > 0)
        .map(ew => ({ x: ew.x, y: ew.y })),
      lootCrates: lootCrates.map(c => ({ x: c.x, y: c.y })),
      droppedItems: droppedItems.map(d => ({ x: d.x, y: d.y })),
      warlords: enemyWarlords
        .filter(wl => wl.hp > 0)
        .map(wl => ({ x: wl.x, y: wl.y })),
      lurkers: enemyLurkers
        .filter(lk => lk.hp > 0)
        .map(lk => ({ x: lk.x, y: lk.y })),
    }),
    [
      workers,
      enemyGrunts,
      enemyBarnHp,
      placedBuildings,
      clearedCamps,
      goldMines,
      stoneNodes,
      trees,
      enemyTowers,
      enemySiege,
      enemyShamans,
      enemyTrolls,
      enemySappers,
      enemyWitchDoctors,
      enemyWarchiefs,
      fogExplored,
      minimapPings,
      enemyWalls,
      lootCrates,
      droppedItems,
      enemyWarlords,
      enemyLurkers,
    ]
  );

  return minimapData;
}
