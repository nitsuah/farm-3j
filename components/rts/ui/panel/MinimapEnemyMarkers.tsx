import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';

// War rams, casters, sappers and the warchief.
export const MinimapEnemyMarkers: React.FC<Pick<RTSUIProps, 'minimapData'>> = ({
  minimapData,
}) => (
  <>
    {/* War Rams */}
    {minimapData.warRams.map((r, i) => (
      <rect
        key={`ram${i}`}
        x={r.x - 0.7}
        y={r.y - 0.5}
        width={1.4}
        height={1}
        fill="#7c2d12"
        stroke="#dc2626"
        strokeWidth={0.2}
        rx={0.15}
      />
    ))}
    {/* Shamans */}
    {minimapData.shamans.map((s, i) => (
      <circle
        key={`shaman${i}`}
        cx={s.x}
        cy={s.y}
        r={0.6}
        fill="#4ade80"
        stroke="#166534"
        strokeWidth={0.2}
      />
    ))}
    {/* Troll Archers */}
    {minimapData.trolls.map((t, i) => (
      <polygon
        key={`troll${i}`}
        points={`${t.x},${t.y - 0.8} ${t.x + 0.7},${t.y + 0.5} ${t.x - 0.7},${t.y + 0.5}`}
        fill="#f97316"
        stroke="#7c2d12"
        strokeWidth={0.15}
      />
    ))}
    {/* Goblin Sappers — red X */}
    {minimapData.sappers.map((s, i) => (
      <g key={`sapper${i}`}>
        <line
          x1={s.x - 0.6}
          y1={s.y - 0.6}
          x2={s.x + 0.6}
          y2={s.y + 0.6}
          stroke="#dc2626"
          strokeWidth={0.35}
        />
        <line
          x1={s.x + 0.6}
          y1={s.y - 0.6}
          x2={s.x - 0.6}
          y2={s.y + 0.6}
          stroke="#dc2626"
          strokeWidth={0.35}
        />
      </g>
    ))}
    {/* Witch Doctors — magenta diamond */}
    {minimapData.witchDoctors.map((d, i) => (
      <polygon
        key={`wd${i}`}
        points={`${d.x},${d.y - 0.8} ${d.x + 0.7},${d.y} ${d.x},${d.y + 0.8} ${d.x - 0.7},${d.y}`}
        fill="#e879f9"
        stroke="#7e22ce"
        strokeWidth={0.15}
      />
    ))}
    {/* Warchief — gold star */}
    {minimapData.warchiefs.map((wc2, i) => (
      <polygon
        key={`warchief${i}`}
        points={`${wc2.x},${wc2.y - 1} ${wc2.x + 0.35},${wc2.y - 0.3} ${wc2.x + 1},${wc2.y - 0.3} ${wc2.x + 0.5},${wc2.y + 0.2} ${wc2.x + 0.65},${wc2.y + 1} ${wc2.x},${wc2.y + 0.6} ${wc2.x - 0.65},${wc2.y + 1} ${wc2.x - 0.5},${wc2.y + 0.2} ${wc2.x - 1},${wc2.y - 0.3} ${wc2.x - 0.35},${wc2.y - 0.3}`}
        fill="#f59e0b"
        stroke="#d97706"
        strokeWidth={0.1}
      />
    ))}
  </>
);
