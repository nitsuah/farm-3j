import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';

// Frost tower with crystal spire.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderFrostTower(
  b: PlacedBuilding,
  isoX: number,
  isoY: number
) {
  const isDmg = b.hp < b.maxHp;
  const cx2 = isoX + TILE_SIZE;
  const h = 44;
  const roofY = isoY + TILE_SIZE / 2 - h; // top-face center y
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {isoBox(
        isoX,
        isoY,
        h,
        '#dbeafe',
        '#60a5fa',
        '#1d4ed8',
        isDmg ? '#f97316' : '#1e3a8a',
        2
      )}
      {/* Central crystal spire */}
      <polygon
        points={`${cx2},${roofY - 22} ${cx2 - 7},${roofY + 2} ${cx2 + 7},${roofY + 2}`}
        fill="#bfdbfe"
        stroke="#1d4ed8"
        strokeWidth={1}
      />
      {/* Side crystals */}
      <polygon
        points={`${cx2 - 18},${roofY - 12} ${cx2 - 26},${roofY + 3} ${cx2 - 10},${roofY + 3}`}
        fill="#93c5fd"
        stroke="#1d4ed8"
        strokeWidth={1}
      />
      <polygon
        points={`${cx2 + 18},${roofY - 12} ${cx2 + 10},${roofY + 3} ${cx2 + 26},${roofY + 3}`}
        fill="#93c5fd"
        stroke="#1d4ed8"
        strokeWidth={1}
      />
      {/* Frost aura ring */}
      <ellipse
        cx={cx2}
        cy={isoY + TILE_SIZE / 2}
        rx={TILE_SIZE * 1.1}
        ry={TILE_SIZE * 0.55}
        fill="none"
        stroke="#93c5fd"
        strokeWidth={1}
        strokeDasharray="4 4"
        opacity={0.25}
      />
      <text
        x={cx2}
        y={roofY - 26}
        textAnchor="middle"
        fontSize="8"
        fill="#93c5fd"
        fontWeight="bold"
      >
        ❄️ FROST
      </text>
      {isDmg && (
        <text
          x={cx2}
          y={roofY - 38}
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
