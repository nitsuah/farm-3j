import React from 'react';

import { BALLISTA_RANGE, TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';

// Ballista platform.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderBallista(b: PlacedBuilding, isoX: number, isoY: number) {
  const cx2 = isoX + TILE_SIZE;
  const cy2 = isoY + TILE_SIZE * 0.4;
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {/* Stone platform */}
      <rect
        x={isoX + TILE_SIZE * 0.2}
        y={cy2 + 2}
        width={TILE_SIZE * 1.6}
        height={14}
        fill="#475569"
        stroke="#1e293b"
        strokeWidth={2}
        rx={3}
      />
      {/* Ballista frame */}
      <rect
        x={cx2 - 18}
        y={cy2 - 10}
        width={36}
        height={14}
        fill="#44231a"
        stroke="#6b3d2e"
        strokeWidth={2}
        rx={2}
      />
      {/* Bow arms */}
      <path
        d={`M${cx2 - 18},${cy2 - 4} Q${cx2 - 32},${cy2 - 22} ${cx2 - 18},${cy2 - 10}`}
        fill="none"
        stroke="#92400e"
        strokeWidth={3}
        strokeLinecap="round"
      />
      <path
        d={`M${cx2 + 18},${cy2 - 4} Q${cx2 + 32},${cy2 - 22} ${cx2 + 18},${cy2 - 10}`}
        fill="none"
        stroke="#92400e"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {/* Bolt */}
      <line
        x1={cx2 - 16}
        y1={cy2 - 3}
        x2={cx2 + 24}
        y2={cy2 - 3}
        stroke="#6b7280"
        strokeWidth={2.5}
        strokeLinecap="round"
      />
      <polygon
        points={`${cx2 + 24},${cy2 - 6} ${cx2 + 32},${cy2 - 3} ${cx2 + 24},${cy2}`}
        fill="#9ca3af"
      />
      <text
        x={cx2}
        y={isoY - 4}
        textAnchor="middle"
        fontSize="9"
        fill="#fbbf24"
        fontWeight="bold"
      >
        BALLISTA
      </text>
      <text
        x={cx2}
        y={isoY + 4}
        textAnchor="middle"
        fontSize="7"
        fill="#94a3b8"
      >
        {BALLISTA_RANGE}🎯 pierce
      </text>
    </g>
  );
}
