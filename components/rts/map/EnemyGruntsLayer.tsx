import React from 'react';

import type { WorkerState } from '../game/types';
import { HERO_ITEM_DATA, TILE_SIZE } from '../game/constants';
import { HpBar } from './HpBar';
import { renderGruntBody } from './units/renderGruntBody';
import { renderLurkerBody } from './units/renderLurkerBody';
import { tileToSvg } from '../game/map';
import type {
  DroppedItem,
  EnemyGrunt,
  EnemyLurker,
  LootCrate,
} from '../game/types';

interface EnemyGruntsLayerProps {
  anySelected: boolean;
  commandMove: (
    targetX: number,
    targetY: number,
    gathering?: WorkerState['gathering'],
    attacking?: WorkerState['attacking']
  ) => void;
  droppedItems: DroppedItem[];
  enemyGrunts: EnemyGrunt[];
  enemyLurkers: EnemyLurker[];
  fogVisible: boolean[][];
  gruntHitRef: React.RefObject<Map<number, number>>;
  handleAttackGrunt: (gruntId: number, e: React.MouseEvent) => void;
  handleAttackLurker: (lurkerId: number, e: React.MouseEvent) => void;
  lootCrates: LootCrate[];
}

export const EnemyGruntsLayer: React.FC<EnemyGruntsLayerProps> = ({
  anySelected,
  commandMove,
  droppedItems,
  enemyGrunts,
  enemyLurkers,
  fogVisible,
  gruntHitRef,
  handleAttackGrunt,
  handleAttackLurker,
  lootCrates,
}) => {
  return (
    <>
      {/* Enemy grunts */}
      {enemyGrunts.map(g => {
        if (!fogVisible[Math.round(g.x)]?.[Math.round(g.y)]) return null;
        const { isoX, isoY } = tileToSvg(g.x, g.y);
        return (
          <g
            key={`grunt-${g.id}`}
            style={{ cursor: anySelected ? 'crosshair' : 'default' }}
            onContextMenu={e => handleAttackGrunt(g.id, e)}
          >
            {renderGruntBody(g, isoX, isoY)}
            {(() => {
              const hit = gruntHitRef.current.get(g.id);
              const age = hit ? Date.now() - hit : 999;
              return age < 200 ? (
                <circle
                  cx={isoX + TILE_SIZE / 2}
                  cy={isoY + 18}
                  r={g.isBoss ? 26 : 18}
                  fill="#fff"
                  opacity={0.35 * (1 - age / 200)}
                  pointerEvents="none"
                />
              ) : null;
            })()}
          </g>
        );
      })}

      {/* Night Lurkers */}
      {enemyLurkers.map(lk => {
        if (lk.hp <= 0) return null;
        if (!fogVisible[Math.round(lk.x)]?.[Math.round(lk.y)]) return null;
        const { isoX, isoY } = tileToSvg(lk.x, lk.y);
        return (
          <g
            key={`lurker-${lk.id}`}
            style={{ cursor: anySelected ? 'crosshair' : 'default' }}
            onContextMenu={e => handleAttackLurker(lk.id, e)}
          >
            {renderLurkerBody(lk, isoX, isoY)}
          </g>
        );
      })}

      {/* Loot Crates — isometric 3D wooden chest */}
      {lootCrates.map(crate => {
        const { isoX, isoY } = tileToSvg(crate.x, crate.y);
        // Offset to center a half-size box within the tile
        const ox = isoX + TILE_SIZE / 2;
        const oy = isoY + TILE_SIZE / 4;
        const w = TILE_SIZE; // half-tile-width crate
        const h = 14;
        // Small iso box corners (centered at ox+w/2, oy)
        const lx2 = ox,
          ly2 = oy + w / 4;
        const rx2 = ox + w,
          ry2 = oy + w / 4;
        const bx2 = ox + w / 2,
          by2 = oy + w / 2;
        const tx2 = ox + w / 2,
          ty2 = oy;
        const label = [
          crate.gold > 0 && `${crate.gold}🪙`,
          crate.lumber > 0 && `${crate.lumber}🌲`,
          crate.stone > 0 && `${crate.stone}🪨`,
        ]
          .filter(Boolean)
          .join(' ');
        return (
          <g
            key={`crate-${crate.id}`}
            style={{ cursor: anySelected ? 'pointer' : 'default' }}
            onContextMenu={e => {
              e.preventDefault();
              commandMove(crate.x, crate.y);
            }}
          >
            {/* Crate left face */}
            <polygon
              points={`${lx2},${ly2 - h} ${bx2},${by2 - h} ${bx2},${by2} ${lx2},${ly2}`}
              fill="#78350f"
              stroke="#fbbf24"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            {/* Crate right face */}
            <polygon
              points={`${bx2},${by2 - h} ${rx2},${ry2 - h} ${rx2},${ry2} ${bx2},${by2}`}
              fill="#92400e"
              stroke="#fbbf24"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            {/* Crate top — gold lid */}
            <polygon
              points={`${lx2},${ly2 - h} ${tx2},${ty2 - h} ${rx2},${ry2 - h} ${bx2},${by2 - h}`}
              fill="#b45309"
              stroke="#fbbf24"
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
            {/* Chest clasp detail */}
            <circle cx={ox + w / 2} cy={oy - h + 4} r={3} fill="#fbbf24" />
            {/* Glow ring */}
            <polygon
              points={`${lx2},${ly2} ${tx2},${ty2} ${rx2},${ry2} ${bx2},${by2}`}
              fill="none"
              stroke="#fbbf24"
              strokeWidth={1}
              opacity={0.45}
            />
            {/* Resource label */}
            <text
              x={ox + w / 2}
              y={oy - h - 4}
              textAnchor="middle"
              fontSize="9"
              fill="#fde68a"
              fontWeight="bold"
              pointerEvents="none"
            >
              {label}
            </text>
          </g>
        );
      })}

      {/* Dropped hero items */}
      {droppedItems.map(item => {
        const { isoX, isoY } = tileToSvg(item.x, item.y);
        const data = HERO_ITEM_DATA[item.itemId];
        const cx = isoX + TILE_SIZE / 2;
        const cy = isoY + 16;
        return (
          <g key={`drop-${item.id}`} pointerEvents="none">
            <ellipse
              cx={cx}
              cy={cy + 4}
              rx={12}
              ry={6}
              fill="#7c3aed"
              opacity={0.35}
            />
            <text x={cx} y={cy + 2} textAnchor="middle" fontSize="14">
              {data.emoji}
            </text>
            <text
              x={cx}
              y={cy - 10}
              textAnchor="middle"
              fontSize="8"
              fill="#c084fc"
              fontWeight="bold"
            >
              {data.name}
            </text>
          </g>
        );
      })}
    </>
  );
};
