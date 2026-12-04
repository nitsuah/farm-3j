import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';

// Market.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderMarket(b: PlacedBuilding, isoX: number, isoY: number) {
  const isDmg2 = b.hp < b.maxHp;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {isoBox(
        isoX,
        isoY,
        26,
        '#fef3c7',
        '#fbbf24',
        '#d97706',
        isDmg2 ? '#f97316' : '#92400e',
        2
      )}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE / 2 - 13}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="20"
      >
        🏪
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 30}
        textAnchor="middle"
        fontSize="9"
        fill="#78350f"
        fontWeight="bold"
      >
        MARKET
      </text>
      {isDmg2 && (
        <text
          x={isoX + TILE_SIZE}
          y={isoY - 42}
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
