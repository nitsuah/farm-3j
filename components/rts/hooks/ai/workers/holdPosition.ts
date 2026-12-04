// Hold position: stay put, fight whatever is within reach and never chase.

import type { WorkerState } from '../../../game/types';
import { tileDist } from '../../../game/map';
import { tickAttacking } from './attacking';
import type { WorkerTickEnv } from './env';
import { tickBarnHeal, tickBuildingRepair } from './repair';
import { tickCatapultAutoFire, tickTrebuchetAutoFire } from './siegeAutoFire';

export function tickHoldPosition(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState {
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
  } = env.ctx;
  if (
    w.state === 'idle' &&
    !w.attacking &&
    w.unitType !== 'farmer' &&
    w.unitType !== 'catapult' &&
    w.unitType !== 'trebuchet'
  ) {
    const HP_RANGE = 1.8;
    // Matches the reach in tickAttackLurker, so a lurker is not engaged early
    const LURKER_RANGE = 1.5;
    const nearGruntH = enemyGruntsRef.current.find(
      g => g.hp > 0 && tileDist(w.x, w.y, g.x, g.y) <= HP_RANGE
    );
    if (nearGruntH)
      return {
        ...w,
        attacking: {
          targetType: 'grunt' as const,
          gruntId: nearGruntH.id,
        },
        state: 'attacking' as const,
      };
    const nearRamH = enemySiegeRef.current.find(
      r => r.hp > 0 && tileDist(w.x, w.y, r.x, r.y) <= HP_RANGE
    );
    if (nearRamH)
      return {
        ...w,
        attacking: {
          targetType: 'siege' as const,
          siegeId: nearRamH.id,
        },
        state: 'attacking' as const,
      };
    const nearShamanH = enemyShamansRef.current.find(
      s => s.hp > 0 && tileDist(w.x, w.y, s.x, s.y) <= HP_RANGE
    );
    if (nearShamanH)
      return {
        ...w,
        attacking: {
          targetType: 'shaman' as const,
          shamanId: nearShamanH.id,
        },
        state: 'attacking' as const,
      };
    const nearTrollH = enemyTrollsRef.current.find(
      t => t.hp > 0 && tileDist(w.x, w.y, t.x, t.y) <= HP_RANGE
    );
    if (nearTrollH)
      return {
        ...w,
        attacking: {
          targetType: 'troll' as const,
          trollId: nearTrollH.id,
        },
        state: 'attacking' as const,
      };
    const nearSapperH = enemySappersRef.current.find(
      s => s.hp > 0 && !s.exploded && tileDist(w.x, w.y, s.x, s.y) <= HP_RANGE
    );
    if (nearSapperH)
      return {
        ...w,
        attacking: {
          targetType: 'sapper' as const,
          sapperId: nearSapperH.id,
        },
        state: 'attacking' as const,
      };
    const nearNecroH = enemyNecromancersRef.current.find(
      n => n.hp > 0 && tileDist(w.x, w.y, n.x, n.y) <= HP_RANGE
    );
    if (nearNecroH)
      return {
        ...w,
        attacking: {
          targetType: 'necromancer' as const,
          necromancerId: nearNecroH.id,
        },
        state: 'attacking' as const,
      };
    const nearWDH = enemyWitchDoctorsRef.current.find(
      d => d.hp > 0 && tileDist(w.x, w.y, d.x, d.y) <= HP_RANGE
    );
    if (nearWDH)
      return {
        ...w,
        attacking: {
          targetType: 'witchDoctor' as const,
          witchDoctorId: nearWDH.id,
        },
        state: 'attacking' as const,
      };
    const nearWCH = enemyWarchiefsRef.current.find(
      wc2 => wc2.hp > 0 && tileDist(w.x, w.y, wc2.x, wc2.y) <= HP_RANGE
    );
    if (nearWCH)
      return {
        ...w,
        attacking: {
          targetType: 'warchief' as const,
          warchiefId: nearWCH.id,
        },
        state: 'attacking' as const,
      };
    const nearWLH = enemyWarlordsRef.current.find(
      wl => wl.hp > 0 && tileDist(w.x, w.y, wl.x, wl.y) <= HP_RANGE
    );
    if (nearWLH)
      return {
        ...w,
        attacking: {
          targetType: 'warlord' as const,
          warlordId: nearWLH.id,
        },
        state: 'attacking' as const,
      };
    const nearLKH = enemyLurkersRef.current.find(
      lk => lk.hp > 0 && tileDist(w.x, w.y, lk.x, lk.y) <= LURKER_RANGE
    );
    if (nearLKH)
      return {
        ...w,
        attacking: {
          targetType: 'lurker' as const,
          lurkerId: nearLKH.id,
        },
        state: 'attacking' as const,
      };
  }
  // After killing target, go back to idle (don't chase)
  if (w.state === 'attacking' && w.attacking) {
    const isGruntDead =
      w.attacking.targetType === 'grunt' &&
      !enemyGruntsRef.current.find(
        g =>
          g.id ===
            (w.attacking as { targetType: 'grunt'; gruntId: number }).gruntId &&
          g.hp > 0
      );
    const isRamDead =
      w.attacking.targetType === 'siege' &&
      !enemySiegeRef.current.find(
        r =>
          r.id ===
            (w.attacking as { targetType: 'siege'; siegeId: number }).siegeId &&
          r.hp > 0
      );
    if (isGruntDead || isRamDead)
      return { ...w, attacking: null, state: 'idle' };
  }
  // An order left over from before holding (or issued while holding) is only
  // kept if the target is in reach. The enemy barn handler has no reach check,
  // so a leftover barn order is dropped outright.
  if (w.attacking && (w.state === 'idle' || w.state === 'moving')) {
    const keep = w.attacking.targetType !== 'enemyBarn';
    return {
      ...w,
      movingTo: null,
      path: [],
      attacking: keep ? w.attacking : null,
      state: keep ? 'attacking' : 'idle',
    };
  }
  // Block movement while holding position
  if (w.state === 'moving')
    return { ...w, movingTo: null, path: [], state: 'idle' };

  const attacked = tickAttacking(w, env);
  // The attack handlers answer an out-of-reach target by walking to it
  if (attacked?.state === 'moving')
    return { ...w, attacking: null, state: 'idle' };
  if (attacked) return attacked;

  // Stationary actions still apply while holding
  tickCatapultAutoFire(w, env);
  tickTrebuchetAutoFire(w, env);
  tickBuildingRepair(w, env);
  tickBarnHeal(w, env);
  return w;
}
