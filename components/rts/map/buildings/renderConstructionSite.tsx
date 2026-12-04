import React from 'react';

import {
  BUILDING_EMOJI,
  CONSTRUCTION_MS,
  TILE_SIZE,
} from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';
import type { BuildingsLayerProps } from './types';

// Scaffold, progress bar and assist hint while a building goes up.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderConstructionSite(
  b: PlacedBuilding,
  isoX: number,
  isoY: number,
  {
    anySelected,
    handleAssistConstruction,
    workers,
  }: Pick<
    BuildingsLayerProps,
    'anySelected' | 'handleAssistConstruction' | 'workers'
  >
) {
  const now2 = Date.now();
  const elapsed = now2 - (b.constructedAt ?? now2);
  const assistCount = workers.filter(
    w => w.assistBuildId === b.id && w.hp > 0
  ).length;
  const speedMult = 1 + assistCount * 0.4;
  const progress = Math.min(1, (elapsed * speedMult) / CONSTRUCTION_MS);
  return (
    <g
      key={`building-${b.id}`}
      style={{ cursor: anySelected ? 'pointer' : 'default' }}
      onContextMenu={e => handleAssistConstruction(b.id, b.x, b.y, e)}
    >
      {/* Scaffold base */}
      <rect
        x={isoX + TILE_SIZE * 0.15}
        y={isoY + 2}
        width={TILE_SIZE * 1.7}
        height={TILE_SIZE * 0.75}
        fill="#78350f"
        stroke="#92400e"
        strokeWidth={2}
        rx={3}
        opacity={0.6}
        strokeDasharray="6 3"
      />
      {/* Vertical poles */}
      {[0.2, 0.5, 0.8].map(f => (
        <line
          key={f}
          x1={isoX + TILE_SIZE * (0.15 + f * 1.7)}
          y1={isoY + 2}
          x2={isoX + TILE_SIZE * (0.15 + f * 1.7)}
          y2={isoY + TILE_SIZE * 0.77}
          stroke="#d97706"
          strokeWidth={3}
          strokeLinecap="round"
        />
      ))}
      {/* Horizontal planks */}
      {[0.3, 0.6].map(f => (
        <line
          key={f}
          x1={isoX + TILE_SIZE * 0.15}
          y1={isoY + TILE_SIZE * f}
          x2={isoX + TILE_SIZE * 1.85}
          y2={isoY + TILE_SIZE * f}
          stroke="#d97706"
          strokeWidth={2}
          strokeDasharray="4 3"
        />
      ))}
      {/* Building icon faint */}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE * 0.5}
        textAnchor="middle"
        fontSize="18"
        opacity={0.4}
      >
        {BUILDING_EMOJI[b.type]}
      </text>
      {/* Label + worker badge */}
      <text
        x={isoX + TILE_SIZE}
        y={isoY - 6}
        textAnchor="middle"
        fontSize="8"
        fill="#fbbf24"
        fontWeight="bold"
      >
        🔨 Building…{assistCount > 0 ? ` ×${assistCount + 1}` : ''}
      </text>
      {/* Progress bar — color shifts green→yellow when assisted */}
      <rect
        x={isoX + TILE_SIZE * 0.15}
        y={isoY + TILE_SIZE * 0.8}
        width={TILE_SIZE * 1.7}
        height={5}
        fill="#1e293b"
        rx={2}
      />
      <rect
        x={isoX + TILE_SIZE * 0.15}
        y={isoY + TILE_SIZE * 0.8}
        width={TILE_SIZE * 1.7 * progress}
        height={5}
        fill={assistCount > 0 ? '#facc15' : '#4ade80'}
        rx={2}
      />
      {/* Hint */}
      <text
        x={isoX + TILE_SIZE}
        y={isoY + TILE_SIZE * 0.97}
        textAnchor="middle"
        fontSize="6"
        fill="#94a3b8"
      >
        {anySelected ? 'RMB: assist' : 'RMB: cancel (50% refund)'}
      </text>
    </g>
  );
}
