import React from 'react';

import { BuildingFireEffects } from './buildings/BuildingFireEffects';
import { BuildingHpBars } from './buildings/BuildingHpBars';
import { BuildingSelectionRings } from './buildings/BuildingSelectionRings';
import { renderPlacedBuilding } from './buildings/renderPlacedBuilding';
import type { BuildingsLayerProps } from './buildings/types';

export const BuildingsLayer: React.FC<BuildingsLayerProps> = props => {
  const {
    placedBuildings,
    selectedBuildingId,
    setSelectedBuildingId,
    setSelectedType,
    setWorkers,
  } = props;
  return (
    <>
      {/* Placed buildings */}
      {placedBuildings.map(b => renderPlacedBuilding(b, props))}
      <BuildingHpBars placedBuildings={placedBuildings} />
      <BuildingSelectionRings
        {...{
          placedBuildings,
          selectedBuildingId,
          setSelectedBuildingId,
          setSelectedType,
          setWorkers,
        }}
      />
      <BuildingFireEffects placedBuildings={placedBuildings} />
    </>
  );
};
