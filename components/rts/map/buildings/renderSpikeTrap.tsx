import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';
import type { BuildingsLayerProps } from './types';

// Spike trap, armed or rearming.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderSpikeTrap(
  b: PlacedBuilding,
  isoX: number,
  isoY: number,
  { trapTriggeredRef }: Pick<BuildingsLayerProps, 'trapTriggeredRef'>
) {
  const lastTrigger = trapTriggeredRef.current[b.id] ?? 0;
  const isArmed = lastTrigger === 0 || Date.now() - lastTrigger >= 30000;
  const cx2 = isoX + TILE_SIZE;
  const cy2 = isoY + TILE_SIZE * 0.5;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {/* Base stone plate */}
      <ellipse
        cx={cx2}
        cy={cy2 + 4}
        rx={28}
        ry={12}
        fill={isArmed ? '#78350f' : '#44403c'}
        stroke={isArmed ? '#451a03' : '#292524'}
        strokeWidth={2}
      />
      {isArmed ? (
        <>
          {/* Spike tips */}
          {[-14, -7, 0, 7, 14].map((dx, i) => (
            <polygon
              key={i}
              points={`${cx2 + dx},${cy2 - 16} ${cx2 + dx - 5},${cy2 + 4} ${cx2 + dx + 5},${cy2 + 4}`}
              fill="#fbbf24"
              stroke="#b45309"
              strokeWidth={1.5}
            />
          ))}
          <text
            x={cx2}
            y={cy2 - 20}
            textAnchor="middle"
            fontSize="8"
            fill="#fde68a"
            fontWeight="bold"
          >
            ARMED
          </text>
        </>
      ) : (
        <>
          {/* Flat exhausted look */}
          {[-14, -7, 0, 7, 14].map((dx, i) => (
            <polygon
              key={i}
              points={`${cx2 + dx},${cy2 - 4} ${cx2 + dx - 5},${cy2 + 4} ${cx2 + dx + 5},${cy2 + 4}`}
              fill="#6b7280"
              stroke="#4b5563"
              strokeWidth={1}
            />
          ))}
          <text
            x={cx2}
            y={cy2 - 8}
            textAnchor="middle"
            fontSize="8"
            fill="#9ca3af"
          >
            REARM
          </text>
        </>
      )}
    </g>
  );
}
