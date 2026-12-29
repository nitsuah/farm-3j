import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { WorkerState } from '../../game/types';

/** Body of a foot unit: farmer, swordsman or hero. */
function renderFootBody(worker: WorkerState, isoX: number, isoY: number) {
  return (
    <>
      <circle
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 18}
        r={worker.unitType === 'hero' ? 22 : 18}
        fill={
          worker.unitType === 'hero'
            ? worker.state === 'attacking'
              ? '#92400e'
              : '#78350f'
            : worker.unitType === 'swordsman'
              ? worker.state === 'attacking'
                ? '#dc2626'
                : '#7f1d1d'
              : worker.state === 'attacking'
                ? '#fca5a5'
                : worker.state === 'gathering'
                  ? '#fde68a'
                  : '#fbbf24'
        }
        stroke={
          worker.unitType === 'hero'
            ? '#fbbf24'
            : worker.unitType === 'swordsman'
              ? '#450a0a'
              : '#78350f'
        }
        strokeWidth={worker.unitType === 'hero' ? 4 : 3}
      />
      {worker.unitType === 'hero' && (
        <g>
          <polygon
            points={`${isoX + TILE_SIZE / 2 - 10},${isoY - 6} ${isoX + TILE_SIZE / 2 - 4},${isoY - 16} ${isoX + TILE_SIZE / 2},${isoY - 10} ${isoX + TILE_SIZE / 2 + 4},${isoY - 16} ${isoX + TILE_SIZE / 2 + 10},${isoY - 6}`}
            fill="#fbbf24"
            stroke="#b45309"
            strokeWidth={1.5}
          />
          <text
            x={isoX + TILE_SIZE / 2}
            y={isoY + 44}
            textAnchor="middle"
            fontSize="8"
            fill="#fde68a"
            fontWeight="bold"
          >
            BARNABAS
          </text>
        </g>
      )}
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 26}
        textAnchor="middle"
        fontSize={worker.unitType === 'hero' ? 18 : 16}
      >
        {worker.unitType === 'hero'
          ? '🦸'
          : worker.unitType === 'swordsman'
            ? '⚔️'
            : '👨‍🌾'}
      </text>
    </>
  );
}

/** Body of any player unit: mounts, siege engines and foot units. */
export function renderWorkerBody(
  worker: WorkerState,
  isoX: number,
  isoY: number
) {
  return worker.unitType === 'cavalry' ? (
    <g>
      {worker.sprinting && (
        <ellipse
          cx={isoX + TILE_SIZE / 2}
          cy={isoY + 22}
          rx={28}
          ry={17}
          fill="none"
          stroke="#f59e0b"
          strokeWidth={2}
          strokeDasharray="4 2"
          opacity={0.8}
        />
      )}
      {/* Horse body */}
      <ellipse
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 22}
        rx={22}
        ry={14}
        fill={
          worker.state === 'attacking'
            ? '#b45309'
            : worker.sprinting
              ? '#f59e0b'
              : '#d97706'
        }
        stroke="#78350f"
        strokeWidth={2.5}
      />
      {/* Horse head */}
      <ellipse
        cx={isoX + TILE_SIZE / 2 + 18}
        cy={isoY + 12}
        rx={10}
        ry={8}
        fill={
          worker.state === 'attacking'
            ? '#b45309'
            : worker.sprinting
              ? '#f59e0b'
              : '#d97706'
        }
        stroke="#78350f"
        strokeWidth={2}
      />
      {/* Legs */}
      <line
        x1={isoX + TILE_SIZE / 2 - 12}
        y1={isoY + 30}
        x2={isoX + TILE_SIZE / 2 - 12}
        y2={isoY + 44}
        stroke="#92400e"
        strokeWidth={4}
        strokeLinecap="round"
      />
      <line
        x1={isoX + TILE_SIZE / 2 + 4}
        y1={isoY + 30}
        x2={isoX + TILE_SIZE / 2 + 4}
        y2={isoY + 44}
        stroke="#92400e"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* Rider */}
      <circle
        cx={isoX + TILE_SIZE / 2 + 4}
        cy={isoY + 8}
        r={8}
        fill="#fbbf24"
        stroke="#78350f"
        strokeWidth={2}
      />
      <text
        x={isoX + TILE_SIZE / 2 + 4}
        y={isoY + 12}
        textAnchor="middle"
        fontSize="10"
      >
        ⚔️
      </text>
      {worker.sprinting && (
        <text
          x={isoX + TILE_SIZE / 2 - 18}
          y={isoY + 8}
          textAnchor="middle"
          fontSize="14"
        >
          ⚡
        </text>
      )}
    </g>
  ) : worker.unitType === 'catapult' ? (
    <g>
      {/* Catapult frame */}
      <rect
        x={isoX + TILE_SIZE / 2 - 20}
        y={isoY + 6}
        width={40}
        height={18}
        fill="#78350f"
        stroke="#92400e"
        strokeWidth={2}
        rx={3}
      />
      {/* Wheels */}
      <circle
        cx={isoX + TILE_SIZE / 2 - 14}
        cy={isoY + 26}
        r={7}
        fill="#1c1917"
        stroke="#92400e"
        strokeWidth={2}
      />
      <circle
        cx={isoX + TILE_SIZE / 2 + 14}
        cy={isoY + 26}
        r={7}
        fill="#1c1917"
        stroke="#92400e"
        strokeWidth={2}
      />
      {/* Throwing arm */}
      <line
        x1={isoX + TILE_SIZE / 2}
        y1={isoY + 14}
        x2={isoX + TILE_SIZE / 2 - 6}
        y2={isoY - 8}
        stroke="#a16207"
        strokeWidth={3}
        strokeLinecap="round"
      />
      {/* Boulder */}
      <circle
        cx={isoX + TILE_SIZE / 2 - 8}
        cy={isoY - 12}
        r={5}
        fill="#6b7280"
        stroke="#374151"
        strokeWidth={1.5}
      />
    </g>
  ) : worker.unitType === 'trebuchet' ? (
    <g>
      {/* Trebuchet base — wider than catapult */}
      <rect
        x={isoX + TILE_SIZE / 2 - 26}
        y={isoY + 10}
        width={52}
        height={14}
        fill="#44231a"
        stroke="#6b3d2e"
        strokeWidth={2}
        rx={2}
      />
      {/* Larger wheels */}
      <circle
        cx={isoX + TILE_SIZE / 2 - 18}
        cy={isoY + 28}
        r={9}
        fill="#1c1917"
        stroke="#6b3d2e"
        strokeWidth={2}
      />
      <circle
        cx={isoX + TILE_SIZE / 2 + 18}
        cy={isoY + 28}
        r={9}
        fill="#1c1917"
        stroke="#6b3d2e"
        strokeWidth={2}
      />
      {/* Counterweight housing */}
      <rect
        x={isoX + TILE_SIZE / 2 - 6}
        y={isoY + 2}
        width={12}
        height={10}
        fill="#92400e"
        stroke="#78350f"
        strokeWidth={1.5}
        rx={1}
      />
      {/* Long arm */}
      <line
        x1={isoX + TILE_SIZE / 2}
        y1={isoY + 6}
        x2={isoX + TILE_SIZE / 2 + 14}
        y2={isoY - 18}
        stroke="#92400e"
        strokeWidth={4}
        strokeLinecap="round"
      />
      {/* Sling + projectile */}
      <circle
        cx={isoX + TILE_SIZE / 2 + 18}
        cy={isoY - 22}
        r={6}
        fill="#9ca3af"
        stroke="#374151"
        strokeWidth={1.5}
      />
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 44}
        textAnchor="middle"
        fontSize="7"
        fill="#fde68a"
        fontWeight="bold"
      >
        TREBUCHET
      </text>
    </g>
  ) : (
    renderFootBody(worker, isoX, isoY)
  );
}
