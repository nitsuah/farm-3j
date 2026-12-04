import type { WorkerState } from '../../RTSUI';
import { CREEP_CAMPS, CREEP_MAX_HP } from '../../game/constants';
import type { NeutralCreep } from '../../game/types';
import { makeUnit } from '../../game/units';

export function makeWorker(id: number, x: number, y: number): WorkerState {
  return makeUnit(id, x, y, 'farmer');
}

export function makeCreeps(): NeutralCreep[] {
  let id = 1;
  return CREEP_CAMPS.flatMap(camp => [
    {
      id: id++,
      campId: camp.id,
      x: camp.x,
      y: camp.y,
      homeX: camp.x,
      homeY: camp.y,
      hp: CREEP_MAX_HP,
      maxHp: CREEP_MAX_HP,
      state: 'idle' as const,
      targetWorkerId: null,
    },
    {
      id: id++,
      campId: camp.id,
      x: camp.x + 1,
      y: camp.y,
      homeX: camp.x + 1,
      homeY: camp.y,
      hp: CREEP_MAX_HP,
      maxHp: CREEP_MAX_HP,
      state: 'idle' as const,
      targetWorkerId: null,
    },
  ]);
}
