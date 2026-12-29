import React from 'react';

import { CanvasWorkersLayer } from './CanvasWorkersLayer';
import { useCanvasSupport } from './UnitCanvasLayer';
import { WorkersLayer, type WorkersLayerProps } from './WorkersLayer';

/** From this many player units the canvas takes over from SVG (#552). */
export const CANVAS_UNIT_THRESHOLD = 30;

export const UnitsLayer: React.FC<
  WorkersLayerProps & { width: number; height: number }
> = ({ width, height, ...props }) =>
  useCanvasSupport() &&
  (props.workers?.length ?? 0) >= CANVAS_UNIT_THRESHOLD ? (
    <CanvasWorkersLayer {...props} width={width} height={height} />
  ) : (
    <WorkersLayer {...props} />
  );
