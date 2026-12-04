// Attack orders for the selected units, one handler per target type.

import type React from 'react';
import { useCallback } from 'react';

import { ENEMY_BARN_POS } from '../../game/constants';
import { aStar } from '../../game/pathfinding';
import { INITIAL_TILES } from '../../game/map';
import type { RTSGameContext } from '../context';
import type { useMoveCommands } from './useMoveCommands';
import type { RTSHandlerContext } from './types';

export function useAttackCommands(
  ctx: RTSGameContext,
  ui: RTSHandlerContext,
  {
    anySelected,
    commandMove,
  }: {
    anySelected: boolean;
    commandMove: ReturnType<typeof useMoveCommands>['commandMove'];
  }
) {
  const {
    enemyGruntsRef,
    enemyLurkersRef,
    enemyNecromancersRef,
    enemySappersRef,
    enemyShamansRef,
    enemySiegeRef,
    enemyTrollsRef,
    enemyWarchiefsRef,
    enemyWarlordsRef,
    enemyWitchDoctorsRef,
    neutralCreepsRef,
    setWorkers,
  } = ctx;
  const { enemyBarnHp } = ui;

  const handleAttackEnemyBarn = (e: React.MouseEvent) => {
    e.preventDefault();
    if (enemyBarnHp <= 0 || !anySelected) return;
    const adjTile = { x: ENEMY_BARN_POS.x - 1, y: ENEMY_BARN_POS.y };
    commandMove(adjTile.x, adjTile.y, null, { targetType: 'enemyBarn' });
  };

  const handleAttackEnemyTower = (
    towerId: number,
    tx: number,
    ty: number,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    if (!anySelected) return;
    const adj = { x: Math.max(0, tx - 1), y: ty };
    commandMove(adj.x, adj.y, null, { targetType: 'enemyTower', towerId });
  };

  const handleAttackEnemyWall = (
    wallId: number,
    tx: number,
    ty: number,
    e: React.MouseEvent
  ) => {
    e.preventDefault();
    if (!anySelected) return;
    setWorkers(ws =>
      ws.map(w => {
        if (!w.selected) return w;
        const path = aStar(
          INITIAL_TILES,
          { x: Math.round(w.x), y: Math.round(w.y) },
          { x: tx, y: ty }
        );
        return {
          ...w,
          movingTo: path[0] ?? { x: tx, y: ty },
          path: path.slice(1),
          gathering: null,
          attacking: { targetType: 'enemyWall' as const, wallId },
          state: 'moving' as const,
        };
      })
    );
  };

  const handleAttackGrunt = useCallback(
    (gruntId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const grunt = enemyGruntsRef.current.find(g => g.id === gruntId);
      if (!grunt) return;
      const tx = Math.round(grunt.x),
        ty = Math.round(grunt.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'grunt' as const, gruntId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackSiege = useCallback(
    (siegeId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const ram = enemySiegeRef.current.find(r => r.id === siegeId);
      if (!ram) return;
      const tx = Math.round(ram.x),
        ty = Math.round(ram.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'siege' as const, siegeId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackShaman = useCallback(
    (shamanId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const shaman = enemyShamansRef.current.find(s => s.id === shamanId);
      if (!shaman) return;
      const tx = Math.round(shaman.x),
        ty = Math.round(shaman.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'shaman' as const, shamanId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackNecromancer = useCallback(
    (necroId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const necro = enemyNecromancersRef.current.find(n => n.id === necroId);
      if (!necro) return;
      const tx = Math.round(necro.x),
        ty = Math.round(necro.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: {
              targetType: 'necromancer' as const,
              necromancerId: necroId,
            },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackWitchDoctor = useCallback(
    (wdId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const wd = enemyWitchDoctorsRef.current.find(d => d.id === wdId);
      if (!wd) return;
      const tx = Math.round(wd.x),
        ty = Math.round(wd.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: {
              targetType: 'witchDoctor' as const,
              witchDoctorId: wdId,
            },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackWarchief = useCallback(
    (warchiefId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const wc = enemyWarchiefsRef.current.find(w2 => w2.id === warchiefId);
      if (!wc) return;
      const tx = Math.round(wc.x),
        ty = Math.round(wc.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'warchief' as const, warchiefId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackWarlord = useCallback(
    (warlordId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const wl = enemyWarlordsRef.current.find(w2 => w2.id === warlordId);
      if (!wl) return;
      const tx = Math.round(wl.x),
        ty = Math.round(wl.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'warlord' as const, warlordId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackLurker = useCallback(
    (lurkerId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const lk = enemyLurkersRef.current.find(l => l.id === lurkerId);
      if (!lk) return;
      const tx = Math.round(lk.x),
        ty = Math.round(lk.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'lurker' as const, lurkerId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackTroll = useCallback(
    (trollId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const troll = enemyTrollsRef.current.find(t => t.id === trollId);
      if (!troll) return;
      const tx = Math.round(troll.x),
        ty = Math.round(troll.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'troll' as const, trollId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackSapper = useCallback(
    (sapperId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const sapper = enemySappersRef.current.find(s => s.id === sapperId);
      if (!sapper) return;
      const tx = Math.round(sapper.x),
        ty = Math.round(sapper.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'sapper' as const, sapperId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  const handleAttackCreep = useCallback(
    (creepId: number, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (!anySelected) return;
      const creep = neutralCreepsRef.current.find(c => c.id === creepId);
      if (!creep) return;
      const tx = Math.round(creep.x),
        ty = Math.round(creep.y);
      setWorkers(ws =>
        ws.map(w => {
          if (!w.selected) return w;
          const path = aStar(
            INITIAL_TILES,
            { x: Math.round(w.x), y: Math.round(w.y) },
            { x: tx, y: ty }
          );
          const first = path[0] ?? { x: tx, y: ty };
          // Reuse grunt attack state but target creep — we handle damage via attackTimeoutsRef with a creep target type
          return {
            ...w,
            movingTo: first,
            path: path.slice(1),
            gathering: null,
            attacking: { targetType: 'creep' as const, creepId },
            state: 'moving',
          };
        })
      );
    },
    [anySelected]
  );

  return {
    handleAttackEnemyBarn,
    handleAttackEnemyTower,
    handleAttackEnemyWall,
    handleAttackGrunt,
    handleAttackSiege,
    handleAttackShaman,
    handleAttackNecromancer,
    handleAttackWitchDoctor,
    handleAttackWarchief,
    handleAttackWarlord,
    handleAttackLurker,
    handleAttackTroll,
    handleAttackSapper,
    handleAttackCreep,
  };
}
