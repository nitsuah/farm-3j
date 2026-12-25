import { useEffect, useRef } from 'react';

import type { RTSGameContext } from './context';
import { useCombatResolution } from './useCombatResolution';
import { useEnemyAI } from './useEnemyAI';
import { usePathfinding } from './usePathfinding';
import { useResourceTick } from './useResourceTick';

export const useGameLoop = (ctx: RTSGameContext) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const animationRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);

  useEffect(() => {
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

  useEffect(() => {
    const gameLoop = (timestamp: number) => {
      if (!lastTimeRef.current) lastTimeRef.current = timestamp;
      const deltaTime = timestamp - lastTimeRef.current;
      lastTimeRef.current = timestamp;

      if (ctxRef.current) {
        // Clear and redraw canvas
        ctxRef.current.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);

        // Draw units (example)
        const workers = ctx.gameState?.workers || [];
        workers.forEach(worker => {
          ctxRef.current?.fillStyle = 'blue';
          ctxRef.current?.beginPath();
          ctxRef.current?.arc(worker.x, worker.y, 5, 0, 2 * Math.PI);
          ctxRef.current?.fill();
        });
      }

      animationRef.current = requestAnimationFrame(gameLoop);
    };
    animationRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(animationRef.current);
  }, []);

  return {
    gameState: ctx.gameState,
    tickCombat: ctx.tickCombat,
    tickResources: ctx.tickResources,
    tickEnemyAI: ctx.tickEnemyAI,
    tickFog: ctx.tickFog,
    animationRef,
    canvasRef,
  };
};