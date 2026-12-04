import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { tileToSvg } from '../../game/map';
import { HpBar } from '../HpBar';
import type { BuildingsLayerProps } from './types';

export const BuildingHpBars: React.FC<
  Pick<BuildingsLayerProps, 'placedBuildings'>
> = ({ placedBuildings }) => (
  <>
    {/* Building HP bars — only shown when damaged */}
    {placedBuildings
      .filter(b => b.hp < b.maxHp && b.hp > 0)
      .map(b => {
        const { isoX, isoY } = tileToSvg(b.x, b.y);
        const pct = b.hp / b.maxHp;
        return (
          <g key={`bhp-${b.id}`} pointerEvents="none">
            <HpBar
              x={isoX + TILE_SIZE * 0.1}
              y={isoY - 14}
              width={TILE_SIZE * 1.8}
              height={6}
              hpPct={pct}
              fill={pct > 0.5 ? '#4ade80' : pct > 0.25 ? '#fbbf24' : '#ef4444'}
              rx={3}
            />
          </g>
        );
      })}
  </>
);
