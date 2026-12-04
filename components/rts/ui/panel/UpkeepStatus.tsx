import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';

// Minimap legend and population upkeep.
export const MinimapLegend: React.FC = () => (
  <div className="mt-0.5 flex flex-wrap gap-x-2 text-[10px] text-slate-500">
    <span>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-green-600 align-middle" />{' '}
      trees
    </span>
    <span>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-yellow-600 align-middle" />{' '}
      gold
    </span>
    <span>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-gray-500 align-middle" />{' '}
      stone
    </span>
    <span>
      <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 align-middle" />{' '}
      buildings
    </span>
    <span className="text-purple-400">✕ creeps</span>
  </div>
);

export const UpkeepStatus: React.FC<Pick<RTSUIProps, 'resources'>> = ({
  resources,
}) => (
  <div className="mt-1 flex justify-between text-xs text-slate-400">
    <span>
      Pop {resources.food}/{resources.foodCap}
    </span>
    {resources.food >= resources.foodCap ? (
      <span className="text-amber-400">⚠ Cap!</span>
    ) : resources.food > resources.foodCap * 0.8 ? (
      <span className="text-red-400">📉 Heavy upkeep (40%)</span>
    ) : resources.food > resources.foodCap * 0.5 ? (
      <span className="text-yellow-400">📉 Low upkeep (70%)</span>
    ) : (
      <span className="text-green-400">✓ No upkeep</span>
    )}
  </div>
);
