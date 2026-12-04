import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';

// Stable.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderStable(b: PlacedBuilding, isoX: number, isoY: number) {
  const isDmg2 = b.hp < b.maxHp;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {isoBox(
        isoX,
        isoY,
        28,
        '#d97706',
        '#92400e',
        '#78350f',
        isDmg2 ? '#f97316' : '#451a03',
        2
      )}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE / 2 - 14}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="20"
      >
        🐴
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 32}
        textAnchor="middle"
        fontSize="9"
        fill="#fde68a"
        fontWeight="bold"
      >
        STABLE
      </text>
      {isDmg2 && (
        <text
          x={isoX + TILE_SIZE}
          y={isoY - 44}
          textAnchor="middle"
          fontSize="9"
          fill="#f97316"
          fontWeight="bold"
        >
          🔧 REPAIR
        </text>
      )}
    </g>
  );
}
