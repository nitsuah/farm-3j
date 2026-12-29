import React from 'react';

import { TILE_SIZE } from '../../game/constants';
import { tileToSvg } from '../../game/map';
import type { BuildingsLayerProps } from './types';

export const BuildingSelectionRings: React.FC<
  Pick<
    BuildingsLayerProps,
    | 'placedBuildings'
    | 'selectedBuildingId'
    | 'setSelectedBuildingId'
    | 'setSelectedType'
    | 'setWorkers'
  >
> = ({
  placedBuildings,
  selectedBuildingId,
  setSelectedBuildingId,
  setSelectedType,
  setWorkers,
}) => (
  <>
    {/* Building selection rings + click targets */}
    {placedBuildings
      .filter(b => b.hp > 0 && !b.constructing && b.type !== 'wall')
      .map(b => {
        const { isoX, isoY } = tileToSvg(b.x, b.y);
        const isSel = selectedBuildingId === b.id;
        return (
          <g key={`bsel-${b.id}`}>
            {isSel && (
              <polygon
                points={`${isoX},${isoY + TILE_SIZE / 2} ${isoX + TILE_SIZE},${isoY} ${isoX + 2 * TILE_SIZE},${isoY + TILE_SIZE / 2} ${isoX + TILE_SIZE},${isoY + TILE_SIZE}`}
                fill="none"
                stroke="#60a5fa"
                strokeWidth={2.5}
                strokeDasharray="6 3"
                opacity={0.9}
                pointerEvents="none"
              />
            )}
            <polygon
              points={`${isoX},${isoY + TILE_SIZE / 2} ${isoX + TILE_SIZE},${isoY} ${isoX + 2 * TILE_SIZE},${isoY + TILE_SIZE / 2} ${isoX + TILE_SIZE},${isoY + TILE_SIZE}`}
              fill="transparent"
              data-tap-select
              style={{ cursor: 'pointer' }}
              onClick={e => {
                e.stopPropagation();
                setSelectedBuildingId(b.id);
                setSelectedType('building');
                setWorkers(ws => ws.map(w => ({ ...w, selected: false })));
              }}
            />
          </g>
        );
      })}
  </>
);
