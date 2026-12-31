import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';
import { hpPct } from '../rtsUiHelpers';
import { AnimalHungerBar } from './AnimalHungerBar';
import { Minimap } from './Minimap';
import { MinimapLegend, UpkeepStatus } from './UpkeepStatus';

// Minimap and enemy HP column.
export const StatusPanel: React.FC<
  Pick<
    RTSUIProps,
    | 'enemyBarnHp'
    | 'enemyBarnMaxHp'
    | 'minimapData'
    | 'onMinimapClick'
    | 'resources'
    | 'selectedAnimalHunger'
  >
> = ({
  enemyBarnHp,
  enemyBarnMaxHp,
  minimapData,
  onMinimapClick,
  resources,
  selectedAnimalHunger,
}) => (
  <div className="rounded border border-amber-700/60 bg-slate-900/80 p-3 text-amber-100">
    <div className="text-xs tracking-wide text-amber-300/90 uppercase">
      Status
    </div>
    {selectedAnimalHunger != null && (
      <div className="mt-1 mb-2">
        <div className="mb-1 text-xs text-slate-300">
          Chicken · Hunger: {selectedAnimalHunger}%
        </div>
        <AnimalHungerBar hunger={selectedAnimalHunger} />
      </div>
    )}
    <div className="mt-1 text-xs text-slate-400">Enemy Barn</div>
    <div className="flex items-center gap-2">
      <div className="h-2 flex-1 rounded bg-slate-700">
        <div
          className="h-2 rounded transition-all"
          style={{
            width: `${hpPct(enemyBarnHp, enemyBarnMaxHp) * 100}%`,
            background: '#ef4444',
          }}
        />
      </div>
      <span className="text-xs text-red-300">
        {enemyBarnHp}/{enemyBarnMaxHp}
      </span>
    </div>
    <Minimap {...{ minimapData, onMinimapClick }} />
    <MinimapLegend />
    <UpkeepStatus resources={resources} />
  </div>
);
