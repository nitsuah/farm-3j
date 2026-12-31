import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';
import { renderBarnSelection } from './renderBarnSelection';
import { renderBuildingSelection } from './renderBuildingSelection';
import { renderBuildModeSelection } from './renderBuildModeSelection';
import { renderWorkerSelection } from './renderWorkerSelection';

// Unit / building info column.
export const SelectionPanel: React.FC<RTSUIProps> = props => {
  const {
    selectedType,
    selectedWorkers,
    selectedBuilding,
    towerGarrison,
    buildMode,
    buildingCosts,
    selectedAnimalHunger,
  } = props;
  const firstWorker = selectedWorkers[0] ?? null;

  return (
    <div className="rounded border border-amber-700/60 bg-slate-900/80 p-3 text-amber-100">
      <div className="text-xs tracking-wide text-amber-300/90 uppercase">
        {selectedType === 'farmhouse'
          ? 'Building'
          : selectedType === 'building'
            ? 'Structure'
            : 'Selection'}
      </div>
      {selectedType === 'worker' && firstWorker ? (
        renderWorkerSelection(selectedWorkers, firstWorker)
      ) : selectedType === 'farmhouse' ? (
        renderBarnSelection(props)
      ) : selectedType === 'building' && selectedBuilding ? (
        renderBuildingSelection(selectedBuilding, towerGarrison)
      ) : selectedAnimalHunger != null ? (
        <div className="mt-2 text-xs">
          <div>🐔 Chicken</div>
          <div className="text-slate-400">
            Hunger {selectedAnimalHunger}% (0 = full, 100 = starving)
          </div>
          <div className="text-slate-400">Grazes at the feed trough.</div>
        </div>
      ) : buildMode ? (
        renderBuildModeSelection(buildMode, buildingCosts)
      ) : (
        <div className="mt-2 text-xs text-slate-400">Nothing selected</div>
      )}
    </div>
  );
};
