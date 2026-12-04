import React from 'react';

import type { BuildingType } from '../../game/types';
import type { RTSUIProps } from '../rtsUiTypes';

// Selection column while placing a building.
export function renderBuildModeSelection(
  buildMode: BuildingType,
  buildingCosts: RTSUIProps['buildingCosts']
) {
  return (
    <>
      <div className="mt-1 text-sm font-semibold text-amber-300">
        Build Mode
      </div>
      <div className="mt-0.5 text-xs text-slate-300">
        {buildingCosts[buildMode].label}
      </div>
      <div className="mt-0.5 text-xs text-amber-200">
        {buildingCosts[buildMode].gold}🪙
        {buildingCosts[buildMode].lumber > 0
          ? ` ${buildingCosts[buildMode].lumber}🌲`
          : ''}
        {buildingCosts[buildMode].stone > 0
          ? ` ${buildingCosts[buildMode].stone}🪨`
          : ''}
      </div>
    </>
  );
}
