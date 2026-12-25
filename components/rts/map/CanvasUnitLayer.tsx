import React from 'react';
import type { RTSGameStateReturn } from '../hooks/useRTSGameState';
import type { useRTSHandlers } from '../hooks/useRTSHandlers';
import type { BuildingType } from '../game/types';

interface CanvasUnitLayerProps {
  gameState: RTSGameStateReturn;
  handlers: ReturnType<typeof useRTSHandlers>;
  camera: { x: number; y: number };
  zoom: number;
  buildMode: BuildingType | null;
}

export const CanvasUnitLayer: React.FC<CanvasUnitLayerProps> = ({
  gameState,
  handlers,
  camera,
  zoom,
  buildMode,
}) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const ctxRef = React.useRef<CanvasRenderingContext2D | null>(null);
  const animationRef = React.useRef<number>(0);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      ctxRef.current = canvas.getContext('2d');
      const resizeObserver = new ResizeObserver(() => {
        if (ctxRef.current) {
          const { width, height } = canvas;
          ctxRef.current.setTransform(1, 0, 0, 1, 0, 0);
          ctxRef.current.clearRect(0, 0, width, height);
        }
      });
      resizeObserver.observe(canvas);
      return () => resizeObserver.disconnect();
    }
  }, []);

  React.useEffect(() => {
    const draw = (timestamp: number) => {
      if (!ctxRef.current) return;
      const { units } = gameState;
      const { x: camX, y: camY } = camera;
      const scale = zoom;

      // Clear canvas
      ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

      // Draw units
      units.forEach(unit => {
        const screenX = (unit.x - camX) * scale;
        const screenY = (unit.y - camY) * scale;
        const radius = 5 * scale;

        ctxRef.current.fillStyle = 'blue';
        ctxRef.current.beginPath();
        ctxRef.current.arc(screenX, screenY, radius, 0, 2 * Math.PI);
        ctxRef.current.fill();
      });

      animationRef.current = requestAnimationFrame(draw);
    };
    animationRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animationRef.current);
  }, [gameState.units, camera.x, camera.y, zoom, buildMode]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        pointerEvents: 'none',
        zIndex: 10,
      }}
    />
  );
};