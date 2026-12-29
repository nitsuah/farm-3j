import type React from 'react';

import { Snd } from '../game/sound';
import type { WorkerState } from '../game/types';
import type { WorkersLayerProps } from './WorkersLayer';

/** Left click on a unit: select it, or toggle it with Ctrl/Cmd held. */
export function selectWorker(
  e: React.MouseEvent,
  worker: WorkerState,
  {
    buildMode,
    isDraggingRef,
    setSelectedBuildingId,
    setSelectedType,
    setWorkers,
  }: WorkersLayerProps
) {
  e.stopPropagation();
  if (isDraggingRef.current || buildMode) return;
  Snd.select();
  setSelectedType('worker');
  setSelectedBuildingId(null);
  if (e.ctrlKey || e.metaKey) {
    setWorkers(ws =>
      ws.map(w => (w.id === worker.id ? { ...w, selected: !w.selected } : w))
    );
  } else {
    setWorkers(ws => ws.map(w => ({ ...w, selected: w.id === worker.id })));
  }
}
