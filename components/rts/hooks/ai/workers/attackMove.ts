// Attack-move orders: engage enemies met on the march, then resume it.

import type { WorkerState } from '../../../game/types';
import { INITIAL_TILES, tileDist } from '../../../game/map';
import { aStar } from '../../../game/pathfinding';
import type { WorkerTickEnv } from './env';

export function scanAttackMove(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState | null {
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
  } = env.ctx;
  // Attack-move: scan for nearby enemies while marching
  if (w.attackMove && w.state === 'moving' && !w.attacking) {
    const AM_SCAN = 2.5;
    const nearGrunt = enemyGruntsRef.current.find(
      g => g.hp > 0 && tileDist(w.x, w.y, g.x, g.y) <= AM_SCAN
    );
    if (nearGrunt)
      return {
        ...w,
        attacking: {
          targetType: 'grunt' as const,
          gruntId: nearGrunt.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearCreep = neutralCreepsRef.current.find(
      c => c.hp > 0 && tileDist(w.x, w.y, c.x, c.y) <= AM_SCAN
    );
    if (nearCreep)
      return {
        ...w,
        attacking: {
          targetType: 'creep' as const,
          creepId: nearCreep.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearRam = enemySiegeRef.current.find(
      r => r.hp > 0 && tileDist(w.x, w.y, r.x, r.y) <= AM_SCAN
    );
    if (nearRam)
      return {
        ...w,
        attacking: {
          targetType: 'siege' as const,
          siegeId: nearRam.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearShaman = enemyShamansRef.current.find(
      s => s.hp > 0 && tileDist(w.x, w.y, s.x, s.y) <= AM_SCAN
    );
    if (nearShaman)
      return {
        ...w,
        attacking: {
          targetType: 'shaman' as const,
          shamanId: nearShaman.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearTroll = enemyTrollsRef.current.find(
      t => t.hp > 0 && tileDist(w.x, w.y, t.x, t.y) <= AM_SCAN
    );
    if (nearTroll)
      return {
        ...w,
        attacking: {
          targetType: 'troll' as const,
          trollId: nearTroll.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearSapper = enemySappersRef.current.find(
      s => s.hp > 0 && !s.exploded && tileDist(w.x, w.y, s.x, s.y) <= AM_SCAN
    );
    if (nearSapper)
      return {
        ...w,
        attacking: {
          targetType: 'sapper' as const,
          sapperId: nearSapper.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearNecro = enemyNecromancersRef.current.find(
      n => n.hp > 0 && tileDist(w.x, w.y, n.x, n.y) <= AM_SCAN
    );
    if (nearNecro)
      return {
        ...w,
        attacking: {
          targetType: 'necromancer' as const,
          necromancerId: nearNecro.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearWD = enemyWitchDoctorsRef.current.find(
      d => d.hp > 0 && tileDist(w.x, w.y, d.x, d.y) <= AM_SCAN
    );
    if (nearWD)
      return {
        ...w,
        attacking: {
          targetType: 'witchDoctor' as const,
          witchDoctorId: nearWD.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearWC = enemyWarchiefsRef.current.find(
      wc2 => wc2.hp > 0 && tileDist(w.x, w.y, wc2.x, wc2.y) <= AM_SCAN
    );
    if (nearWC)
      return {
        ...w,
        attacking: {
          targetType: 'warchief' as const,
          warchiefId: nearWC.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearWL = enemyWarlordsRef.current.find(
      wl => wl.hp > 0 && tileDist(w.x, w.y, wl.x, wl.y) <= AM_SCAN
    );
    if (nearWL)
      return {
        ...w,
        attacking: {
          targetType: 'warlord' as const,
          warlordId: nearWL.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
    const nearLKAM = enemyLurkersRef.current.find(
      lk => lk.hp > 0 && tileDist(w.x, w.y, lk.x, lk.y) <= AM_SCAN
    );
    if (nearLKAM)
      return {
        ...w,
        attacking: {
          targetType: 'lurker' as const,
          lurkerId: nearLKAM.id,
        },
        state: 'attacking' as const,
        movingTo: null,
        path: [],
      };
  }
  return null;
}

export function resumeAttackMove(
  w: WorkerState,
  _env: WorkerTickEnv
): WorkerState | null {
  // When attack-move unit finishes its target, resume march to original destination
  if (w.attackMove && w.state === 'idle' && w.attackMoveTarget) {
    const dest = w.attackMoveTarget;
    const atDest = tileDist(w.x, w.y, dest.x, dest.y) < 0.5;
    if (!atDest) {
      const p = aStar(
        INITIAL_TILES,
        { x: Math.round(w.x), y: Math.round(w.y) },
        dest
      );
      return {
        ...w,
        movingTo: p[0] ?? dest,
        path: p.slice(1),
        state: 'moving' as const,
      };
    }
    return { ...w, attackMove: false, attackMoveTarget: null };
  }
  return null;
}
