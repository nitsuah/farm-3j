import React, { useSyncExternalStore } from 'react';

const subscribe = () => () => {};

/** True in browsers that have OffscreenCanvas; false while server rendering. */
export function useCanvasSupport(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => typeof OffscreenCanvas !== 'undefined',
    () => false
  );
}

interface UnitCanvasLayerProps {
  ref?: React.Ref<HTMLCanvasElement>;
  width: number;
  height: number;
}

/** Canvas for unit drawing, in map viewBox coordinates. */
export const UnitCanvasLayer: React.FC<UnitCanvasLayerProps & { scale?: number }> = ({
  ref,
  width,
  height,
  scale = 1,
}: UnitCanvasLayerProps & { scale?: number }) => {
  if (!useCanvasSupport()) return null;
  return (
    <foreignObject width={width} height={height} pointerEvents="none">
      <canvas
        ref={ref}
        width={width * scale}
        height={height * scale}
        style={{ width, height, display: 'block', pointerEvents: 'none' }}
      />
    </foreignObject>
  );
};
