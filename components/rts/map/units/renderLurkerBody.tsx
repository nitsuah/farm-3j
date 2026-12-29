import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import type { EnemyLurker } from '../../game/types';
import { HpBar } from '../HpBar';
import { renderLurkerTorso } from './renderLurkerTorso';

/** Night Lurker: torso, claw marks while attacking, label and HP bar. */
export function renderLurkerBody(lk: EnemyLurker, isoX: number, isoY: number) {
  const cx = isoX + TILE_SIZE / 2;
  const cy = isoY + 20;
  const hpPct = lk.hp / lk.maxHp;
  const isAttacking = lk.state === 'attacking';
  return (
    <>
      {renderLurkerTorso(cx, cy, isAttacking)}
      {/* Claw marks on attack */}
      {isAttacking && (
        <>
          <line
            x1={cx - 6}
            y1={cy + 6}
            x2={cx - 2}
            y2={cy + 12}
            stroke="#5eead4"
            strokeWidth={1.5}
          />
          <line
            x1={cx - 3}
            y1={cy + 5}
            x2={cx + 1}
            y2={cy + 11}
            stroke="#5eead4"
            strokeWidth={1.5}
          />
          <line
            x1={cx}
            y1={cy + 4}
            x2={cx + 4}
            y2={cy + 10}
            stroke="#5eead4"
            strokeWidth={1.5}
          />
        </>
      )}
      {/* Label */}
      <text
        x={cx}
        y={isoY - 2}
        textAnchor="middle"
        fontSize="7"
        fill="#5eead4"
        fontWeight="bold"
      >
        LURKER
      </text>
      <HpBar
        x={cx - 12}
        y={isoY - 8}
        width={24}
        height={4}
        hpPct={hpPct}
        fill="#0d9488"
        rx={0}
      />
    </>
  );
}
