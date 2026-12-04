import type { WorkerState } from '../../../../game/types';

export type AttackTarget = NonNullable<WorkerState['attacking']>;

// A worker in the 'attacking' state, optionally narrowed to one target type.
export type AttackingWorker<
  T extends AttackTarget['targetType'] = AttackTarget['targetType'],
> = WorkerState & { attacking: Extract<AttackTarget, { targetType: T }> };
