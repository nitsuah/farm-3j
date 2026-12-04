import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';
import { BarnCommands } from './BarnCommands';
import { BuildingCommands } from './BuildingCommands';
import { FormationToggle } from './FormationToggle';
import { WorkerCommands } from './WorkerCommands';

// Command card column. Each section keeps its own child slot.
export const CommandPanel: React.FC<RTSUIProps> = props => {
  const {
    selectedType,
    selectedWorkers,
    selectedBuilding,
    buildMode,
    buildingCosts,
    formationMode,
    onCycleFormation,
  } = props;
  const selectedCount = selectedWorkers.length;

  return (
    <div className="rounded border border-amber-700/60 bg-slate-900/80 p-2 md:p-3">
      <div className="mb-1 text-xs tracking-wide text-amber-300/90 uppercase md:mb-2">
        Commands
      </div>
      {selectedType === 'worker' && selectedCount > 0 && (
        <WorkerCommands {...props} />
      )}

      {/* Formation toggle — shown when 2+ units selected */}
      {selectedCount > 1 && selectedType === 'worker' && (
        <FormationToggle {...{ formationMode, onCycleFormation }} />
      )}

      {selectedType === 'building' && selectedBuilding && (
        <BuildingCommands {...props} selectedBuilding={selectedBuilding} />
      )}

      {selectedType === 'farmhouse' && <BarnCommands {...props} />}

      {buildMode && (
        <div className="flex items-center gap-3">
          <span className="text-sm text-amber-300">
            Placing {buildingCosts[buildMode].label} — click map to place, Esc
            to cancel
          </span>
        </div>
      )}

      {!selectedType && !buildMode && (
        <div className="text-xs text-slate-500">
          Click a unit or barn · Ctrl+1-9: group · 1-9: recall · Right-click
          enemy barn to attack
        </div>
      )}
    </div>
  );
};
