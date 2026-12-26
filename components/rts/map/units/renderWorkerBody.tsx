import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { WorkerState } from '../../game/types';

/** Body of a foot unit: farmer, swordsman or hero. */
export function renderWorkerBody(
  worker: WorkerState,
  isoX: number,
  isoY: number
) {
  return (
    <>
      <circle
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 18}
        r={worker.unitType === 'hero' ? 22 : 18}
        fill={
          worker.unitType === 'hero'
            ? worker.state === 'attacking'
              ? '#92400e'
              : '#78350f'
            : worker.unitType === 'swordsman'
              ? worker.state === 'attacking'
                ? '#dc2626'
                : '#7f1d1d'
              : worker.state === 'attacking'
                ? '#fca5a5'
                : worker.state === 'gathering'
                  ? '#fde68a'
                  : '#fbbf24'
        }
        stroke={
          worker.unitType === 'hero'
            ? '#fbbf24'
            : worker.unitType === 'swordsman'
              ? '#450a0a'
              : '#78350f'
        }
        strokeWidth={worker.unitType === 'hero' ? 4 : 3}
      />
      {worker.unitType === 'hero' && (
        <g>
          <polygon
            points={`${isoX + TILE_SIZE / 2 - 10},${isoY - 6} ${isoX + TILE_SIZE / 2 - 4},${isoY - 16} ${isoX + TILE_SIZE / 2},${isoY - 10} ${isoX + TILE_SIZE / 2 + 4},${isoY - 16} ${isoX + TILE_SIZE / 2 + 10},${isoY - 6}`}
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth={1.5}
          />
          <text
            x={isoX + TILE_SIZE / 2}
            y={isoY + 44}
            textAnchor="middle"
            fontSize="8"
            fill="#fde68a"
            fontWeight="bold"
          >
            BARNABAS
          </text>
        </g>
      )}
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 26}
        textAnchor="middle"
        fontSize={worker.unitType === 'hero' ? 18 : 16}
      >
        {worker.unitType === 'hero'
          ? '🦸'
          : worker.unitType === 'swordsman'
            ? '⚔️'
            : '👨‍🌾'}
      </text>
    </>
  );
}
