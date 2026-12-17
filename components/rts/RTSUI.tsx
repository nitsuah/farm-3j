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

// Re-export types from canonical locations for backward compatibility
export type { Upgrades, WorkerState };
export type { FarmhouseAction };
export type { BuildingType };
export type { BuildingCost };
export type { PlacedBuilding } from './ui/rtsUiTypes';
export { UPGRADE_COSTS, UPGRADE_MAX };

// Responsive HUD layout modes
type HUDMode = 'desktop' | 'narrow-landscape' | 'portrait';

export const RTSUI: React.FC<RTSUIProps> = props => {
  const {
    enemyBarnHp,
    enemyBarnMaxHp,
    minimapData,
    onMinimapClick,
    resources,
  } = props;

  const [hudMode, setHudMode] = useState<HUDMode>('desktop');
  const [activeTab, setActiveTab] = useState<'resources' | 'threat' | 'status'>(
    'resources'
  );

  // Detect viewport and set HUD mode
  React.useEffect(() => {
    const updateHudMode = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const isPortrait = height > width && height >= 768;
      const isNarrowLandscape = width < 1024 && !isPortrait;

      if (isPortrait) {
        setHudMode('portrait');
      } else if (isNarrowLandscape) {
        setHudMode('narrow-landscape');
      } else {
        setHudMode('desktop');
      }
    };

    updateHudMode();
    window.addEventListener('resize', updateHudMode);
    window.addEventListener('orientationchange', updateHudMode);
    return () => {
      window.removeEventListener('resize', updateHudMode);
      window.removeEventListener('orientationchange', updateHudMode);
    };
  }, []);

  // Desktop: ≥1024px - standard three-column grid
  if (hudMode === 'desktop') {
    return (
      <div
        className="rts-ui-desktop absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95 px-2 py-2 md:px-4 md:py-3"
        style={{
          maxHeight: '40vh',
          overflowY: 'auto',
          paddingBottom: `calc(2rem + env(safe-area-inset-bottom))`,
          paddingLeft: `calc(0.5rem + env(safe-area-inset-left))`,
          paddingRight: `calc(0.5rem + env(safe-area-inset-right))`,
        }}
      >
        <div className="grid h-full grid-cols-1 items-stretch gap-2 md:grid-cols-[200px_1fr_200px] md:gap-3">
          <SelectionPanel {...props} />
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
  }

  // Narrow landscape: <1024px - single compact row with collapsible panels
  if (hudMode === 'narrow-landscape') {
    return (
      <div
        className="rts-ui-narrow-landscape absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95 px-2 py-1.5"
        style={{
          maxHeight: '35vh',
          overflowY: 'auto',
          paddingBottom: `calc(1.5rem + env(safe-area-inset-bottom))`,
          paddingLeft: `calc(0.5rem + env(safe-area-inset-left))`,
          paddingRight: `calc(0.5rem + env(safe-area-inset-right))`,
        }}
      >
        <div className="grid grid-cols-3 items-start gap-1.5">
          <div className="min-w-0">
            <SelectionPanel {...props} />
          </div>
          <div className="min-w-0">
            <CommandPanel {...props} />
          </div>
          <div className="min-w-0">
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
      </div>
    );
  }

  // Portrait: <768px height - stacked tabs with horizontal scroll
  return (
    <div
      className="rts-ui-portrait absolute bottom-0 left-0 z-30 w-full border-t-4 border-amber-600 bg-slate-950/95"
      style={{
        maxHeight: '50vh',
        overflowY: 'auto',
        paddingBottom: `calc(3rem + env(safe-area-inset-bottom))`,
        paddingLeft: `calc(0.5rem + env(safe-area-inset-left))`,
        paddingRight: `calc(0.5rem + env(safe-area-inset-right))`,
      }}
    >
      {/* Tab navigation */}
      <div
        className="flex gap-1 border-b border-amber-700/60 px-2 py-1.5"
        style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}
        role="tablist"
        aria-label="HUD panels"
      >
        {(['resources', 'threat', 'status'] as const).map(tab => (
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
        id="panel-resources"
        aria-labelledby="tab-resources"
        hidden={activeTab !== 'resources'}
      >
        <SelectionPanel {...props} />
      </div>
      <div
        className="p-2"
        role="tabpanel"
        id="panel-threat"
        aria-labelledby="tab-threat"
        hidden={activeTab !== 'threat'}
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
          }}
        />
      </div>
    </div>
  );
};
