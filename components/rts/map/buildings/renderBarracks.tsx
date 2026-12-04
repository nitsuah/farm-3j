import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';

// Barracks.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderBarracks(b: PlacedBuilding, isoX: number, isoY: number) {
  const isDmg2 = b.hp < b.maxHp;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {isoBox(
        isoX,
        isoY,
        30,
        '#292524',
        '#1c1917',
        '#111827',
        isDmg2 ? '#f97316' : '#dc2626',
        2
      )}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE / 2 - 15}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="22"
      >
        ⚔️
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 34}
        textAnchor="middle"
        fontSize="9"
        fill="#fca5a5"
        fontWeight="bold"
      >
        BARRACKS
      </text>
      {isDmg2 && (
        <text
          x={isoX + TILE_SIZE}
          y={isoY - 46}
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
