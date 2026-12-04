// Aggressive stance: idle combat units auto-engage enemies within 3 tiles.

import type { WorkerState } from '../../../game/types';
import { tileDist } from '../../../game/map';
import type { WorkerTickEnv } from './env';

export function scanAggressiveStance(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState | null {
  const {
    enemyGruntsRef,
    enemyLurkersRef,
    enemyNecromancersRef,
    enemySappersRef,
    enemySiegeRef,
    enemyWarchiefsRef,
    enemyWarlordsRef,
    enemyWitchDoctorsRef,
    stanceRef,
  } = env.ctx;
  // Aggressive stance: idle combat units auto-engage nearby enemies within 3 tiles
  if (
    stanceRef.current === 'aggressive' &&
    w.state === 'idle' &&
    !w.attacking &&
    !w.holdPosition &&
    !w.patrol &&
    w.unitType !== 'farmer' &&
    w.unitType !== 'catapult' &&
    w.unitType !== 'trebuchet'
  ) {
    const AGG_RANGE = 3;
    const nearGruntA = enemyGruntsRef.current.find(
      g => g.hp > 0 && tileDist(w.x, w.y, g.x, g.y) <= AGG_RANGE
    );
    if (nearGruntA)
      return {
        ...w,
        attacking: {
          targetType: 'grunt' as const,
          gruntId: nearGruntA.id,
        },
        state: 'attacking' as const,
      };
    const nearRamA = enemySiegeRef.current.find(
      r => r.hp > 0 && tileDist(w.x, w.y, r.x, r.y) <= AGG_RANGE
    );
    if (nearRamA)
      return {
        ...w,
        attacking: {
          targetType: 'siege' as const,
          siegeId: nearRamA.id,
        },
        state: 'attacking' as const,
      };
    const nearSapperA = enemySappersRef.current.find(
      s => s.hp > 0 && !s.exploded && tileDist(w.x, w.y, s.x, s.y) <= AGG_RANGE
    );
    if (nearSapperA)
      return {
        ...w,
        attacking: {
          targetType: 'sapper' as const,
          sapperId: nearSapperA.id,
        },
        state: 'attacking' as const,
      };
    const nearNecroA = enemyNecromancersRef.current.find(
      n => n.hp > 0 && tileDist(w.x, w.y, n.x, n.y) <= AGG_RANGE
    );
    if (nearNecroA)
      return {
        ...w,
        attacking: {
          targetType: 'necromancer' as const,
          necromancerId: nearNecroA.id,
        },
        state: 'attacking' as const,
      };
    const nearWDA = enemyWitchDoctorsRef.current.find(
      d => d.hp > 0 && tileDist(w.x, w.y, d.x, d.y) <= AGG_RANGE
    );
    if (nearWDA)
      return {
        ...w,
        attacking: {
          targetType: 'witchDoctor' as const,
          witchDoctorId: nearWDA.id,
        },
        state: 'attacking' as const,
      };
    const nearWCA = enemyWarchiefsRef.current.find(
      wc2 => wc2.hp > 0 && tileDist(w.x, w.y, wc2.x, wc2.y) <= AGG_RANGE
    );
    if (nearWCA)
      return {
        ...w,
        attacking: {
          targetType: 'warchief' as const,
          warchiefId: nearWCA.id,
        },
        state: 'attacking' as const,
      };
    const nearWLA = enemyWarlordsRef.current.find(
      wl => wl.hp > 0 && tileDist(w.x, w.y, wl.x, wl.y) <= AGG_RANGE
    );
    if (nearWLA)
      return {
        ...w,
        attacking: {
          targetType: 'warlord' as const,
          warlordId: nearWLA.id,
        },
        state: 'attacking' as const,
      };
    const nearLKA = enemyLurkersRef.current.find(
      lk => lk.hp > 0 && tileDist(w.x, w.y, lk.x, lk.y) <= AGG_RANGE
    );
    if (nearLKA)
      return {
        ...w,
        attacking: {
          targetType: 'lurker' as const,
          lurkerId: nearLKA.id,
        },
        state: 'attacking' as const,
      };
  }
  return null;
}
