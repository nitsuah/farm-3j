import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { EnemyGrunt } from '../../game/types';
import { HpBar } from '../HpBar';
import { renderSkeletonBody } from './renderSkeletonBody';

/** Grunt, War Bull or skeleton: body, status rings, label and HP bar. */
export function renderGruntBody(g: EnemyGrunt, isoX: number, isoY: number) {
  const hp = g.hp / g.maxHp;
  return g.isBoss ? (
    <>
      {/* Boss War Bull — larger, darker, horns */}
      <ellipse
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 22}
        rx={26}
        ry={18}
        fill={g.state === 'attacking' ? '#7f1d1d' : '#991b1b'}
        stroke="#450a0a"
        strokeWidth={4}
      />
      {/* Horns */}
      <path
        d={`M${isoX + TILE_SIZE / 2 - 18},${isoY + 8} Q${isoX + TILE_SIZE / 2 - 28},${isoY - 10} ${isoX + TILE_SIZE / 2 - 14},${isoY + 2}`}
        fill="none"
        stroke="#1c1917"
        strokeWidth={5}
        strokeLinecap="round"
      />
      <path
        d={`M${isoX + TILE_SIZE / 2 + 18},${isoY + 8} Q${isoX + TILE_SIZE / 2 + 28},${isoY - 10} ${isoX + TILE_SIZE / 2 + 14},${isoY + 2}`}
        fill="none"
        stroke="#1c1917"
        strokeWidth={5}
        strokeLinecap="round"
      />
      {/* Eyes */}
      <circle
        cx={isoX + TILE_SIZE / 2 - 8}
        cy={isoY + 16}
        r={4}
        fill="#dc2626"
      />
      <circle
        cx={isoX + TILE_SIZE / 2 + 8}
        cy={isoY + 16}
        r={4}
        fill="#dc2626"
      />
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 32}
        textAnchor="middle"
        fontSize="16"
      >
        🐂
      </text>
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY - 10}
        textAnchor="middle"
        fontSize="9"
        fill="#fca5a5"
        fontWeight="bold"
      >
        WAR BULL
      </text>
      <HpBar
        x={isoX + TILE_SIZE / 2 - 20}
        y={isoY - 5}
        width={40}
        height={5}
        hpPct={hp}
        fill="#dc2626"
      />
    </>
  ) : g.isSkeleton ? (
    renderSkeletonBody(g, isoX, isoY)
  ) : (
    <>
      {(g.enragedUntil ?? 0) > Date.now() && (
        <circle
          cx={isoX + TILE_SIZE / 2}
          cy={isoY + 18}
          r={20}
          fill="none"
          stroke="#dc2626"
          strokeWidth={3}
          opacity={0.7}
        />
      )}
      {(g.poisonedUntil ?? 0) > Date.now() && (
        <circle
          cx={isoX + TILE_SIZE / 2}
          cy={isoY + 18}
          r={19}
          fill="none"
          stroke="#4ade80"
          strokeWidth={2.5}
          opacity={0.65}
          strokeDasharray="4 3"
        />
      )}
      <circle
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 18}
        r={16}
        fill={
          (g.enragedUntil ?? 0) > Date.now()
            ? '#dc2626'
            : g.state === 'attacking'
              ? '#dc2626'
              : '#f97316'
        }
        stroke="#7f1d1d"
        strokeWidth={3}
      />
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 26}
        textAnchor="middle"
        fontSize="14"
      >
        👹
      </text>
      {(g.enragedUntil ?? 0) > Date.now() && (
        <text
          x={isoX + TILE_SIZE / 2}
          y={isoY - 5}
          textAnchor="middle"
          fontSize="7"
          fill="#fca5a5"
          fontWeight="bold"
        >
          BERSERK!
        </text>
      )}
      <HpBar
        x={isoX + TILE_SIZE / 2 - 14}
        y={isoY - 4}
        width={28}
        height={4}
        hpPct={hp}
        fill="#ef4444"
        rx={0}
      />
    </>
  );
}
