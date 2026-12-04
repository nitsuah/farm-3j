import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';

// Blacksmith with chimney smoke.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderBlacksmith(
  b: PlacedBuilding,
  isoX: number,
  isoY: number
) {
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {/* Stone base */}
      <rect
        x={isoX + TILE_SIZE * 0.15}
        y={isoY + 4}
        width={TILE_SIZE * 1.7}
        height={TILE_SIZE * 0.76}
        fill="#374151"
        stroke="#dc2626"
        strokeWidth={3}
        rx={4}
      />
      {/* Chimney */}
      <rect
        x={isoX + TILE_SIZE * 0.35}
        y={isoY - 18}
        width={14}
        height={24}
        fill="#1f2937"
        stroke="#4b5563"
        strokeWidth={2}
        rx={2}
      />
      {/* Smoke puff */}
      <circle
        cx={isoX + TILE_SIZE * 0.35 + 7}
        cy={isoY - 22}
        r={5}
        fill="#6b7280"
        opacity={0.7}
      />
      <circle
        cx={isoX + TILE_SIZE * 0.35 + 2}
        cy={isoY - 28}
        r={4}
        fill="#4b5563"
        opacity={0.5}
      />
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE * 0.52}
        textAnchor="middle"
        fontSize="22"
      >
        🔨
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY + 2}
        textAnchor="middle"
        fontSize="9"
        fill="#fca5a5"
        fontWeight="bold"
      >
        BLACKSMITH
      </text>
    </g>
  );
}
