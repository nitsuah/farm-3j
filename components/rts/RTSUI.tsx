import React, { useState } from 'react';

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
import { useViewportMode } from './hooks/useViewportMode';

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
    selectedAnimalHunger,
  } = props;

  const hudMode = useViewportMode();
  const [activeTab, setActiveTab] = useState<
    'selection' | 'commands' | 'status'
  >('selection');

  // Landscape (desktop and narrow). Both modes share one element tree so the
  // panels are not remounted (losing e.g. the selected build tab) when a resize
  // crosses the breakpoint; only classes and sizes differ.
  if (hudMode !== 'portrait') {
    const narrow = hudMode === 'narrow-landscape';
    return (
      <div
        className={
          narrow
            ? 'rts-ui-narrow-landscape absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95 px-2 py-1.5'
            : 'rts-ui-desktop absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95 px-2 py-2 md:px-4 md:py-3'
        }
        style={{
          maxHeight: narrow ? '35vh' : '40vh',
          overflowY: 'auto',
          paddingBottom: `calc(${narrow ? '1.5rem' : '2rem'} + env(safe-area-inset-bottom))`,
          paddingLeft: `calc(0.5rem + env(safe-area-inset-left))`,
          paddingRight: `calc(0.5rem + env(safe-area-inset-right))`,
        }}
      >
        <div
          className={
            narrow
              ? 'grid grid-cols-3 items-start gap-1.5 [&>*]:min-w-0'
              : 'grid h-full grid-cols-1 items-stretch gap-2 md:grid-cols-[200px_1fr_200px] md:gap-3'
          }
        >
          <SelectionPanel {...props} />
          <CommandPanel {...props} />
          <StatusPanel
            {...{
              enemyBarnHp,
              enemyBarnMaxHp,
              minimapData,
              onMinimapClick,
              resources,
              selectedAnimalHunger,
            }}
          />
        </div>
      </div>
    );
  }

  // Portrait: stacked tabs with horizontal scroll, under the map
  return (
    <div
      className="rts-ui-portrait absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95"
      style={{
        maxHeight: '36dvh',
        overflowY: 'auto',
        paddingBottom: `calc(3rem + env(safe-area-inset-bottom))`,
        paddingLeft: `calc(0.5rem + env(safe-area-inset-left))`,
        paddingRight: `calc(0.5rem + env(safe-area-inset-right))`,
      }}
    >
      {/* Tab navigation */}
      <div
        className="flex gap-1 border-b border-amber-700/60 px-2 py-1.5"
        style={{ overflowX: 'auto' }}
        role="tablist"
        aria-label="HUD panels"
      >
        {(['selection', 'commands', 'status'] as const).map(tab => (
          <button
            key={tab}
            role="tab"
            aria-selected={activeTab === tab}
            aria-controls={`panel-${tab}`}
            id={`tab-${tab}`}
            onClick={() => setActiveTab(tab)}
            className={`rounded-t px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              activeTab === tab
                ? 'border-b-2 border-amber-400 bg-amber-600/30 text-amber-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Tab panels */}
      <div
        className="p-2"
        role="tabpanel"
        id="panel-selection"
        aria-labelledby="tab-selection"
        hidden={activeTab !== 'selection'}
      >
        <SelectionPanel {...props} />
      </div>
      <div
        className="p-2"
        role="tabpanel"
        id="panel-commands"
        aria-labelledby="tab-commands"
        hidden={activeTab !== 'commands'}
      >
        <CommandPanel {...props} />
      </div>
      <div
        className="p-2"
        role="tabpanel"
        id="panel-status"
        aria-labelledby="tab-status"
        hidden={activeTab !== 'status'}
      >
        <StatusPanel
          {...{
            enemyBarnHp,
            enemyBarnMaxHp,
            minimapData,
            onMinimapClick,
            resources,
            selectedAnimalHunger,
          }}
        />
      </div>
    </div>
  );
};
