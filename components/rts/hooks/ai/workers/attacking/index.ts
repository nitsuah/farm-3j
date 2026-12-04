// Attacking state: dispatches to the handler for the current target type.

import type { WorkerState } from '../../../../game/types';
import type { WorkerTickEnv } from '../env';
import { tickAttackEnemyTower, tickAttackEnemyWall } from './enemyStructures';
import { tickAttackCreep } from './creep';
import { tickAttackGrunt } from './grunt';
import { tickAttackSiege } from './siege';
import { tickAttackShaman } from './shaman';
import { tickAttackTroll } from './troll';
import { tickAttackSapper } from './sapper';
import { tickAttackNecromancer } from './necromancer';
import { tickAttackWitchDoctor } from './witchDoctor';
import { tickAttackWarchief } from './warchief';
import { tickAttackWarlord } from './warlord';
import { tickAttackLurker } from './lurker';
import { tickAttackEnemyBarn } from './enemyBarn';
import type { AttackingWorker } from './types';

export function tickAttacking(
  w: WorkerState,
  env: WorkerTickEnv
): WorkerState | null {
  if (!(w.state === 'attacking' && w.attacking)) return null;
  const a = w as AttackingWorker;
  switch (w.attacking.targetType) {
    case 'creep':
      return tickAttackCreep(a, env);
    case 'grunt':
      return tickAttackGrunt(w as AttackingWorker<'grunt'>, env);
    case 'enemyTower':
      return tickAttackEnemyTower(a, env);
    case 'enemyWall':
      return tickAttackEnemyWall(a, env);
    case 'siege':
      return tickAttackSiege(a, env);
    case 'shaman':
      return tickAttackShaman(a, env);
    case 'troll':
      return tickAttackTroll(a, env);
    case 'sapper':
      return tickAttackSapper(a, env);
    case 'necromancer':
      return tickAttackNecromancer(a, env);
    case 'witchDoctor':
      return tickAttackWitchDoctor(a, env);
    case 'warchief':
      return tickAttackWarchief(a, env);
    case 'warlord':
      return tickAttackWarlord(a, env);
    case 'lurker':
      return tickAttackLurker(a, env);
    default:
      return tickAttackEnemyBarn(a, env);
  }
}
