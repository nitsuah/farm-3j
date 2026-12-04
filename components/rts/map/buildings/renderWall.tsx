import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { PlacedBuilding } from '../../game/types';
import type { BuildingsLayerProps } from './types';

// Wooden or upgraded stone wall.
// A render function, not a component: it returns the keyed <g> itself, so the
// element tree (and DOM node reuse) is the same as one inline branch.
export function renderWall(
  b: PlacedBuilding,
  isoX: number,
  isoY: number,
  {
    anySelected,
    handleFarmhouseAction,
    handleRepairBuilding,
    resources,
  }: Pick<
    BuildingsLayerProps,
    | 'anySelected'
    | 'handleFarmhouseAction'
    | 'handleRepairBuilding'
    | 'resources'
  >
) {
  const wallIsDamaged = b.hp < b.maxHp;
  const canUpgradeThisWall =
    !b.upgraded && resources.gold >= 50 && resources.stone >= 20;
  const wallCtxMenu =
    wallIsDamaged && anySelected
      ? (e: React.MouseEvent) => handleRepairBuilding(b.id, b.x, b.y, e)
      : canUpgradeThisWall
        ? (e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            handleFarmhouseAction(`upgradeWall:${b.id}`);
          }
        : undefined;
  return (
    <g
      key={`building-${b.id}`}
      style={{ cursor: wallCtxMenu ? 'pointer' : 'default' }}
      onContextMenu={wallCtxMenu}
    >
      {b.upgraded ? (
        <>
          {/* Stone wall look */}
          <rect
            x={isoX + TILE_SIZE / 6}
            y={isoY + TILE_SIZE * 0.1}
            width={TILE_SIZE * 1.7}
            height={TILE_SIZE * 0.6}
            fill="#64748b"
            stroke={wallIsDamaged ? '#f97316' : '#1e293b'}
            strokeWidth={wallIsDamaged ? 3 : 2}
            rx={2}
          />
          <line
            x1={isoX + TILE_SIZE / 6}
            y1={isoY + TILE_SIZE * 0.37}
            x2={isoX + TILE_SIZE * 1.83}
            y2={isoY + TILE_SIZE * 0.37}
            stroke="#374151"
            strokeWidth={1}
          />
          <line
            x1={isoX + TILE_SIZE * 0.7}
            y1={isoY + TILE_SIZE * 0.1}
            x2={isoX + TILE_SIZE * 0.7}
            y2={isoY + TILE_SIZE * 0.37}
            stroke="#374151"
            strokeWidth={1}
          />
          <line
            x1={isoX + TILE_SIZE * 1.3}
            y1={isoY + TILE_SIZE * 0.37}
            x2={isoX + TILE_SIZE * 1.3}
            y2={isoY + TILE_SIZE * 0.7}
            stroke="#374151"
            strokeWidth={1}
          />
          {canUpgradeThisWall && (
            <text
              x={isoX + TILE_SIZE}
              y={isoY - 5}
              textAnchor="middle"
              fontSize="7"
              fill="#94a3b8"
            >
              🪨 Upgrade 50🪙20🪨
            </text>
          )}
          <text
            x={isoX + TILE_SIZE}
            y={isoY + TILE_SIZE * 0.85}
            textAnchor="middle"
            fontSize="7"
            fill="#94a3b8"
          >
            STONE
          </text>
        </>
      ) : (
        <>
          {[0.15, 0.5, 0.85].map(f => (
            <rect
              key={f}
              x={isoX + TILE_SIZE * 2 * f - 5}
              y={isoY + TILE_SIZE * 0.05}
              width={10}
              height={TILE_SIZE * 0.55}
              fill="#78350f"
              stroke="#451a03"
              strokeWidth={2}
              rx={2}
            />
          ))}
          <rect
            x={isoX + TILE_SIZE / 6}
            y={isoY + TILE_SIZE * 0.18}
            width={TILE_SIZE * 1.7}
            height={10}
            fill="#a16207"
            stroke={wallIsDamaged ? '#f97316' : '#451a03'}
            strokeWidth={wallIsDamaged ? 3 : 2}
            rx={3}
          />
          <rect
            x={isoX + TILE_SIZE / 6}
            y={isoY + TILE_SIZE * 0.33}
            width={TILE_SIZE * 1.7}
            height={10}
            fill="#92400e"
            stroke="#451a03"
            strokeWidth={2}
            rx={3}
          />
          {canUpgradeThisWall && (
            <text
              x={isoX + TILE_SIZE}
              y={isoY - 5}
              textAnchor="middle"
              fontSize="7"
              fill="#a16207"
            >
              🪨 Upgrade 50🪙20🪨
            </text>
          )}
        </>
      )}
    </g>
  );
}
