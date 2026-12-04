import React from 'react';

import { BUILDING_EMOJI, TILE_SIZE } from '../../game/constants';
import { isoBox } from '../isoBox';
import type { PlacedBuilding } from '../../game/types';
import type { BuildingsLayerProps } from './types';

// Generic isometric box (farmhouse, lumber shed, watchtower and the rest).
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderGenericBuilding(
  b: PlacedBuilding,
  isoX: number,
  isoY: number,
  {
    anySelected,
    handleRepairBuilding,
    handleTowerGarrison,
    towerGarrison,
  }: Pick<
    BuildingsLayerProps,
    | 'anySelected'
    | 'handleRepairBuilding'
    | 'handleTowerGarrison'
    | 'towerGarrison'
  >
) {
  // Per-type: [topFill, leftFill, rightFill, stroke, heightPx]
  const ISO_COLORS: Record<string, [string, string, string, string, number]> = {
    farmhouse: ['#fef3c7', '#fbbf24', '#d97706', '#92400e', 28],
    lumberShed: ['#d4a76a', '#a16207', '#78350f', '#78350f', 26],
    watchtower: ['#94a3b8', '#64748b', '#334155', '#1e293b', 44],
  };
  const [topFill, leftFill, rightFill, bStroke, boxH] = ISO_COLORS[b.type] ?? [
    '#d1d5db',
    '#9ca3af',
    '#6b7280',
    '#4b5563',
    24,
  ];

  const isDamaged = b.hp < b.maxHp;
  const isTower = b.type === 'watchtower';
  const tgCount = isTower ? (towerGarrison[b.id] ?? []).length : 0;
  const canGarrisonTower = isTower && anySelected && tgCount < 3;
  const strokeColor = isDamaged ? '#f97316' : tgCount > 0 ? '#22d3ee' : bStroke;
  const cx2 = isoX + TILE_SIZE;
  const emojiY = isoY + TILE_SIZE / 2 - boxH / 2; // center of box face

  const onCtxMenu =
    isDamaged && anySelected
      ? (e: React.MouseEvent) => handleRepairBuilding(b.id, b.x, b.y, e)
      : canGarrisonTower
        ? (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            handleTowerGarrison(b.id, b.x, b.y);
          }
        : undefined;
  return (
    <g
      key={`building-${b.id}`}
      style={{
        cursor:
          (isDamaged || canGarrisonTower) && anySelected
            ? 'pointer'
            : 'default',
      }}
      onContextMenu={onCtxMenu}
    >
      {isoBox(
        isoX,
        isoY,
        boxH,
        topFill,
        leftFill,
        rightFill,
        strokeColor,
        isDamaged ? 3 : 1.5
      )}
      <text
        x={cx2}
        y={emojiY}
        textAnchor="middle"
        dominantBaseline="middle"
        fontSize="22"
      >
        {BUILDING_EMOJI[b.type]}
      </text>
      {isDamaged && (
        <text
          x={cx2}
          y={isoY - boxH - 4}
          textAnchor="middle"
          fontSize="9"
          fill="#f97316"
          fontWeight="bold"
        >
          🔧 REPAIR
        </text>
      )}
      {isTower && tgCount > 0 && (
        <text
          x={cx2}
          y={isoY - boxH - 4}
          textAnchor="middle"
          fontSize="9"
          fill="#22d3ee"
          fontWeight="bold"
        >
          👥×{tgCount}
        </text>
      )}
    </g>
  );
}
