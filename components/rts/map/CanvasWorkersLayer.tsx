import React, { useLayoutEffect, useRef } from 'react';

import { TILE_SIZE } from '../game/constants';
import { tileToSvg } from '../game/map';
import { UnitCanvasLayer } from './UnitCanvasLayer';
import { drawWorkers } from './unitDraw';
import { selectWorker } from './selectWorker';
import type { WorkersLayerProps } from './WorkersLayer';

/**
 * Player units drawn into one canvas, with one invisible hit target each for
 * clicks and taps. Far fewer SVG nodes than WorkersLayer for a large army.
 */
export const CanvasWorkersLayer: React.FC<
  WorkersLayerProps & { width: number; height: number }
> = ({ width, height, ...props }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw after every commit, the same moments the SVG layer would repaint.
  useLayoutEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.setTransform(0.3, 0, 0, 0.3, 0, 0);
    drawWorkers(ctx, {
      workers: props.workers,
      deadWorkerPositions: props.deadWorkerPositions,
      fogVisible: props.fogVisible,
      battleShoutUntil: props.battleShoutUntil,
      hits: props.workerHitRef.current,
      now: Date.now(),
    });
  });

  return (
    <>
      <UnitCanvasLayer ref={canvasRef} width={width} height={height} scale={0.3} />
      {props.workers.map(worker => {
        const { isoX, isoY } = tileToSvg(worker.x, worker.y);
        return (
          <circle
            key={`worker-hit-${worker.id}`}
            data-tap-select
            data-worker-hit={worker.id}
            cx={isoX + TILE_SIZE / 2}
            cy={isoY + 18}
            r={worker.unitType === 'hero' ? 22 : 18}
            fill="transparent"
            style={{ cursor: 'pointer' }}
            onClick={e => selectWorker(e, worker, props)}
          />
        );
      })}
    </>
  );
};
