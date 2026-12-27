import React from 'react';
import { TILE_SIZE } from '../../game/constants';
import type { EnemyGrunt } from '../../game/types';
import { HpBar } from '../HpBar';

/** Skeleton grunt: body, emoji, label and HP bar. */
export function renderSkeletonBody(g: EnemyGrunt, isoX: number, isoY: number) {
  const hp = g.hp / g.maxHp;
  return (
    <>
      {/* Skeleton grunt — purple-tinted risen dead */}
      <circle
        cx={isoX + TILE_SIZE / 2}
        cy={isoY + 18}
        r={14}
        fill={g.state === 'attacking' ? '#4c1d95' : '#6d28d9'}
        stroke="#2e1065"
        strokeWidth={2}
      />
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY + 26}
        textAnchor="middle"
        fontSize="14"
      >
        💀
      </text>
      <text
        x={isoX + TILE_SIZE / 2}
        y={isoY - 5}
        textAnchor="middle"
        fontSize="7"
        fill="#c4b5fd"
        fontWeight="bold"
      >
        SKELETON
      </text>
      <HpBar
        x={isoX + TILE_SIZE / 2 - 12}
        y={isoY - 10}
        width={24}
        height={4}
        hpPct={hp}
        fill="#a855f7"
        rx={0}
      />
    </>
  );
}
