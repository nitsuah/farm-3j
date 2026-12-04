import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { tileToSvg } from '../../game/map';
import { StructureDamageSmoke } from '../StructureDamageSmoke';
import { StructureFireEffect } from '../StructureFireEffect';
import type { BuildingsLayerProps } from './types';

export const BuildingFireEffects: React.FC<
  Pick<BuildingsLayerProps, 'placedBuildings'>
> = ({ placedBuildings }) => (
  <>
    {/* Fire effects on critically damaged buildings (<25% HP) */}
    {placedBuildings
      .filter(b => b.hp > 0 && b.hp / b.maxHp < 0.25)
      .map(b => {
        const { isoX, isoY } = tileToSvg(b.x, b.y);
        const cx = isoX + TILE_SIZE;
        const cy = isoY + TILE_SIZE * 0.3;
        const t = (Date.now() / 600) % (2 * Math.PI);
        return (
          <React.Fragment key={`fire-${b.id}`}>
            <StructureDamageSmoke
              cx={cx}
              cy={cy}
              t={t}
              colors={['#374151', '#4b5563', '#1f2937']}
              opacities={[0.55, 0.4, 0.25]}
            />
            <StructureFireEffect cx={cx} cy={cy} />
          </React.Fragment>
        );
      })}
  </>
);
