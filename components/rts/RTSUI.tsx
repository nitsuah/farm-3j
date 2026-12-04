import React from 'react';

import type {
  Upgrades,
  WorkerState,
  FarmhouseAction,
  BuildingType,
  BuildingCost,
} from './game/types';
import { UPGRADE_COSTS, UPGRADE_MAX } from './game/constants';
import { CommandPanel } from './ui/panel/CommandPanel';
import { SelectionPanel } from './ui/panel/SelectionPanel';
import { StatusPanel } from './ui/panel/StatusPanel';
import type { RTSUIProps } from './ui/rtsUiTypes';

// Re-export types from canonical locations for backward compatibility
export type { Upgrades, WorkerState };
export type { FarmhouseAction };
export type { BuildingType };
export type { BuildingCost };
export type { PlacedBuilding } from './ui/rtsUiTypes';
export { UPGRADE_COSTS, UPGRADE_MAX };

export const RTSUI: React.FC<RTSUIProps> = props => {
  const {
    enemyBarnHp,
    enemyBarnMaxHp,
    minimapData,
    onMinimapClick,
    resources,
  } = props;

  return (
    <div
      className="absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95 px-2 py-2 md:px-4 md:py-3"
      style={{ maxHeight: '40vh', overflowY: 'auto' }}
    >
      <div className="grid h-full grid-cols-1 items-stretch gap-2 md:grid-cols-[200px_1fr_200px] md:gap-3 landscape:grid-cols-[140px_1fr_140px]">
        <SelectionPanel {...props} />

        {/* Command card */}
        <CommandPanel {...props} />

        <StatusPanel
          {...{
            enemyBarnHp,
            enemyBarnMaxHp,
            minimapData,
            onMinimapClick,
            resources,
          }}
        />
      </div>
    </div>
  );
};
