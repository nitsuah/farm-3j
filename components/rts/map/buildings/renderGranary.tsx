import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';

// Twin-silo granary.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderGranary(b: PlacedBuilding, isoX: number, isoY: number) {
  return (
    <g key={`building-${b.id}`} pointerEvents="none">
      {/* Round silo body */}
      <ellipse
        cx={isoX + TILE_SIZE * 0.55}
        cy={isoY + TILE_SIZE * 0.42}
        rx={22}
        ry={28}
        fill="#fef9c3"
        stroke="#b45309"
        strokeWidth={3}
      />
      <ellipse
        cx={isoX + TILE_SIZE * 0.55}
        cy={isoY + TILE_SIZE * 0.12}
        rx={22}
        ry={8}
        fill="#fde68a"
        stroke="#b45309"
        strokeWidth={2}
      />
      {/* Roof cap */}
      <ellipse
        cx={isoX + TILE_SIZE * 0.55}
        cy={isoY + TILE_SIZE * 0.12 - 7}
        rx={22}
        ry={7}
        fill="#b45309"
      />
      {/* Second silo */}
      <ellipse
        cx={isoX + TILE_SIZE * 1.1}
        cy={isoY + TILE_SIZE * 0.48}
        rx={16}
        ry={22}
        fill="#fef3c7"
        stroke="#b45309"
        strokeWidth={2}
      />
      <ellipse
        cx={isoX + TILE_SIZE * 1.1}
        cy={isoY + TILE_SIZE * 0.26}
        rx={16}
        ry={6}
        fill="#fbbf24"
        stroke="#b45309"
        strokeWidth={1.5}
      />
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 6}
        textAnchor="middle"
        fontSize="9"
        fill="#78350f"
        fontWeight="bold"
      >
        GRANARY
      </text>
      <text
        x={isoX + TILE_SIZE}
        y={isoY + 4}
        textAnchor="middle"
        fontSize="8"
        fill="#92400e"
      >
        +8 pop
      </text>
    </g>
  );
}
