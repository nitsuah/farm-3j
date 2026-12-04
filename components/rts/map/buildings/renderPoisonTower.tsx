import React from 'react';

import { POISON_TOWER_RANGE, TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';

// Poison tower vat.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderPoisonTower(
  b: PlacedBuilding,
  isoX: number,
  isoY: number
) {
  const cx2 = isoX + TILE_SIZE;
  const cy2 = isoY + TILE_SIZE * 0.4;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {/* Stone base */}
      <rect
        x={isoX + TILE_SIZE * 0.25}
        y={cy2 + 4}
        width={TILE_SIZE * 1.5}
        height={12}
        fill="#374151"
        stroke="#1e293b"
        strokeWidth={2}
        rx={3}
      />
      {/* Vat body */}
      <ellipse
        cx={cx2}
        cy={cy2}
        rx={18}
        ry={14}
        fill="#166534"
        stroke="#14532d"
        strokeWidth={2.5}
      />
      {/* Poison bubbles */}
      <circle cx={cx2 - 6} cy={cy2 - 4} r={3} fill="#4ade80" opacity={0.8} />
      <circle cx={cx2 + 5} cy={cy2 - 7} r={2} fill="#22c55e" opacity={0.7} />
      <circle cx={cx2 + 2} cy={cy2 + 2} r={4} fill="#86efac" opacity={0.6} />
      {/* Pipe/spout */}
      <line
        x1={cx2 + 16}
        y1={cy2 - 6}
        x2={cx2 + 28}
        y2={cy2 - 16}
        stroke="#15803d"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <circle
        cx={cx2 + 28}
        cy={cy2 - 17}
        r={4}
        fill="#4ade80"
        stroke="#166534"
        strokeWidth={1.5}
      />
      {/* Range ring hint */}
      <circle
        cx={cx2}
        cy={cy2}
        r={POISON_TOWER_RANGE * TILE_SIZE * 0.18}
        fill="none"
        stroke="#4ade80"
        strokeWidth={0.8}
        strokeDasharray="4 4"
        opacity={0.2}
      />
      <text
        x={cx2}
        y={isoY - 4}
        textAnchor="middle"
        fontSize="9"
        fill="#4ade80"
        fontWeight="bold"
      >
        ☠️ POISON
      </text>
    </g>
  );
}
