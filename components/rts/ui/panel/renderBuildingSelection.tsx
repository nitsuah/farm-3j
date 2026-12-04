import React from 'react';

import {
  BUILDING_COSTS,
  BUILDING_DESCS,
  BUILDING_EMOJI,
} from '../../game/constants';
import type { WorkerState } from '../../game/types';
import type { PlacedBuilding } from '../rtsUiTypes';

// Selection column for a placed building.
export function renderBuildingSelection(
  selectedBuilding: PlacedBuilding,
  towerGarrison: Record<number, WorkerState[]>
) {
  const b = selectedBuilding;
  const hpP = b.hp / b.maxHp;
  const isTower =
    b.type === 'watchtower' ||
    b.type === 'frostTower' ||
    b.type === 'ballista' ||
    b.type === 'poisonTower';
  const tgUnits = isTower ? (towerGarrison[b.id] ?? []) : [];
  return (
    <>
      <div className="mt-1 text-sm font-semibold">
        {BUILDING_EMOJI[b.type]} {BUILDING_COSTS[b.type]?.label ?? b.type}
      </div>
      <div className="mt-1 flex items-center gap-2">
        <div className="h-2 flex-1 rounded bg-slate-700">
          <div
            className="h-2 rounded transition-all"
            style={{
              width: `${hpP * 100}%`,
              background:
                hpP > 0.5 ? '#4ade80' : hpP > 0.25 ? '#fbbf24' : '#ef4444',
            }}
          />
        </div>
        <span className="text-xs text-slate-300">
          {b.hp}/{b.maxHp}
        </span>
      </div>
      {BUILDING_DESCS[b.type] && (
        <div className="mt-0.5 text-xs text-slate-400">
          {BUILDING_DESCS[b.type]}
        </div>
      )}
      {isTower && (
        <div className="mt-0.5 text-xs text-sky-300">
          👥 Garrison: {tgUnits.length}/3
        </div>
      )}
    </>
  );
}
