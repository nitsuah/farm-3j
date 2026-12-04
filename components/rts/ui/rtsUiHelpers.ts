import type { WorkerState } from '../game/types';

export const stateLabel = (w: WorkerState) => {
  if (w.patrol) return '🔄 Patrolling';
  if (w.state === 'idle') return 'Idle';
  if (w.state === 'moving') return 'Moving';
  if (w.state === 'gathering') return 'Gathering';
  if (w.state === 'returning') return 'Returning';
  if (w.state === 'attacking') return '⚔️ Attacking';
  if (w.state === 'repairing') return '🔧 Repairing';
  return w.state;
};

export const hpPct = (hp: number, max: number) => Math.max(0, hp / max);
export const hpColor = (pct: number) =>
  pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#fbbf24' : '#ef4444';
