import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';

// Siege workshop.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderSiegeWorkshop(
  b: PlacedBuilding,
  isoX: number,
  isoY: number
) {
  const isDmg2 = b.hp < b.maxHp;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {isoBox(
        isoX,
        isoY,
        28,
        '#292524',
        '#1c1917',
        '#0c0a09',
        isDmg2 ? '#f97316' : '#ea580c',
        2
      )}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE / 2 - 14}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="22"
      >
        ⚙️
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 32}
        textAnchor="middle"
        fontSize="8"
        fill="#fed7aa"
        fontWeight="bold"
      >
        SIEGE WORKSHOP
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
