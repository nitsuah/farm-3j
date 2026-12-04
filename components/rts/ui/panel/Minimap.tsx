import React from 'react';

import { BARN_POS, ENEMY_BARN_POS, GRID_SIZE } from '../../game/constants';
import type { RTSUIProps } from '../rtsUiTypes';
import { MinimapEnemyMarkers } from './MinimapEnemyMarkers';

export const Minimap: React.FC<
  Pick<RTSUIProps, 'minimapData' | 'onMinimapClick'>
> = ({ minimapData, onMinimapClick }) => (
  <svg
    className="mt-1.5 h-24 w-full cursor-crosshair rounded border border-slate-700 bg-slate-800/80"
    viewBox={`0 0 ${GRID_SIZE} ${GRID_SIZE}`}
    preserveAspectRatio="xMidYMid meet"
    onClick={e => {
      const rect = e.currentTarget.getBoundingClientRect();
      const tx = Math.round(((e.clientX - rect.left) / rect.width) * GRID_SIZE);
      const ty = Math.round(((e.clientY - rect.top) / rect.height) * GRID_SIZE);
      onMinimapClick(tx, ty);
    }}
  >
    {/* Resource nodes */}
    {minimapData.treeNodes.map((n, i) => (
      <rect
        key={`t${i}`}
        x={n.x - 0.35}
        y={n.y - 0.35}
        width={0.7}
        height={0.7}
        fill="#15803d"
        opacity={0.7}
      />
    ))}
    {minimapData.goldNodes.map((n, i) => (
      <rect
        key={`g${i}`}
        x={n.x - 0.35}
        y={n.y - 0.35}
        width={0.7}
        height={0.7}
        fill="#ca8a04"
        opacity={0.7}
      />
    ))}
    {minimapData.stoneNodes.map((n, i) => (
      <rect
        key={`s${i}`}
        x={n.x - 0.35}
        y={n.y - 0.35}
        width={0.7}
        height={0.7}
        fill="#6b7280"
        opacity={0.7}
      />
    ))}
    {/* Creep camps (not cleared) */}
    {minimapData.creepCamps
      .filter(c => !c.cleared)
      .map((c, i) => (
        <g key={`cc${i}`}>
          <line
            x1={c.x - 0.5}
            y1={c.y - 0.5}
            x2={c.x + 0.5}
            y2={c.y + 0.5}
            stroke="#a855f7"
            strokeWidth={0.4}
          />
          <line
            x1={c.x + 0.5}
            y1={c.y - 0.5}
            x2={c.x - 0.5}
            y2={c.y + 0.5}
            stroke="#a855f7"
            strokeWidth={0.4}
          />
        </g>
      ))}
    {/* Player buildings */}
    {minimapData.buildings.map((b, i) => (
      <rect
        key={`b${i}`}
        x={b.x - 0.45}
        y={b.y - 0.45}
        width={0.9}
        height={0.9}
        fill="#f59e0b"
        opacity={0.85}
        rx={0.15}
      />
    ))}
    {/* Player barn */}
    <rect
      x={BARN_POS.x - 0.7}
      y={BARN_POS.y - 0.7}
      width={1.4}
      height={1.4}
      fill="#fbbf24"
      rx={0.2}
    />
    {/* Enemy barn */}
    {minimapData.enemyBarnAlive && (
      <rect
        x={ENEMY_BARN_POS.x - 0.7}
        y={ENEMY_BARN_POS.y - 0.7}
        width={1.4}
        height={1.4}
        fill="#ef4444"
        rx={0.2}
      />
    )}
    {/* Enemy fortress towers */}
    {minimapData.enemyTowers.map((t, i) => (
      <rect
        key={`et${i}`}
        x={t.x - 0.45}
        y={t.y - 0.45}
        width={0.9}
        height={0.9}
        fill="#dc2626"
        opacity={0.9}
        rx={0.1}
      />
    ))}
    {/* Workers */}
    {minimapData.workers.map((w, i) => (
      <circle
        key={i}
        cx={w.x}
        cy={w.y}
        r={0.55}
        fill={w.selected ? '#38bdf8' : '#4ade80'}
      />
    ))}
    {/* Grunts */}
    {minimapData.grunts.map((g, i) => (
      <circle key={i} cx={g.x} cy={g.y} r={0.55} fill="#f97316" />
    ))}
    <MinimapEnemyMarkers minimapData={minimapData} />
    {/* Fog of war overlay — unexplored tiles darkened on minimap */}
    {minimapData.fogExplored.flatMap((col, x) =>
      col.map((explored, y) =>
        explored ? null : (
          <rect
            key={`fog-${x}-${y}`}
            x={x - 0.5}
            y={y - 0.5}
            width={1}
            height={1}
            fill="#0f172a"
            opacity={0.75}
          />
        )
      )
    )}
    {/* Enemy fortification walls */}
    {minimapData.enemyWalls.map((ew, i) => (
      <rect
        key={`ew${i}`}
        x={ew.x - 0.4}
        y={ew.y - 0.25}
        width={0.8}
        height={0.5}
        fill="#7f1d1d"
        stroke="#dc2626"
        strokeWidth={0.1}
        rx={0.05}
      />
    ))}
    {/* Loot crates — cyan squares */}
    {minimapData.lootCrates.map((c, i) => (
      <rect
        key={`lc${i}`}
        x={c.x - 0.35}
        y={c.y - 0.35}
        width={0.7}
        height={0.7}
        fill="#06b6d4"
        opacity={0.8}
        rx={0.1}
      />
    ))}
    {/* Dropped hero items — purple diamonds */}
    {minimapData.droppedItems.map((d, i) => (
      <polygon
        key={`di${i}`}
        points={`${d.x},${d.y - 0.5} ${d.x + 0.4},${d.y} ${d.x},${d.y + 0.5} ${d.x - 0.4},${d.y}`}
        fill="#a855f7"
        opacity={0.9}
      />
    ))}
    {/* Warlords — large dark-purple star */}
    {minimapData.warlords.map((wl, i) => (
      <polygon
        key={`warlord${i}`}
        points={`${wl.x},${wl.y - 1.4} ${wl.x + 0.5},${wl.y - 0.5} ${wl.x + 1.4},${wl.y - 0.4} ${wl.x + 0.7},${wl.y + 0.4} ${wl.x + 0.9},${wl.y + 1.4} ${wl.x},${wl.y + 0.8} ${wl.x - 0.9},${wl.y + 1.4} ${wl.x - 0.7},${wl.y + 0.4} ${wl.x - 1.4},${wl.y - 0.4} ${wl.x - 0.5},${wl.y - 0.5}`}
        fill="#7c3aed"
        stroke="#c4b5fd"
        strokeWidth={0.15}
      />
    ))}
    {/* Night Lurkers — fast teal triangles */}
    {minimapData.lurkers.map((lk, i) => (
      <polygon
        key={`lurker${i}`}
        points={`${lk.x},${lk.y - 0.9} ${lk.x + 0.8},${lk.y + 0.7} ${lk.x - 0.8},${lk.y + 0.7}`}
        fill="#0d9488"
        stroke="#99f6e4"
        strokeWidth={0.12}
      />
    ))}
    {/* Attack pings — expanding red rings */}
    {minimapData.attackPings.map((p, i) => {
      const age = (Date.now() - p.t) / 2500;
      return (
        <circle
          key={`ping-${i}`}
          cx={p.x}
          cy={p.y}
          r={0.5 + age * 2.5}
          fill="none"
          stroke="#ef4444"
          strokeWidth={0.4}
          opacity={0.9 - age * 0.9}
        />
      );
    })}
  </svg>
);
