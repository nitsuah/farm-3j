import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';
import { hpColor, hpPct } from '../rtsUiHelpers';

// Selection column for the player barn.
export function renderBarnSelection({
  farmhouse,
  farmhouseStorage,
  resources,
  playerBarnHp,
  playerBarnMaxHp,
  garrisonedCount,
  onUngarrison,
}: Pick<
  RTSUIProps,
  | 'farmhouse'
  | 'farmhouseStorage'
  | 'resources'
  | 'playerBarnHp'
  | 'playerBarnMaxHp'
  | 'garrisonedCount'
  | 'onUngarrison'
>) {
  return (
    <>
      <div className="mt-1 text-sm font-semibold">
        Barn {farmhouse.built ? `(Lv ${farmhouse.level})` : ''}
      </div>
      {/* Player barn HP */}
      <div className="mt-1 flex items-center gap-2">
        <div className="h-2 flex-1 rounded bg-slate-700">
          <div
            className="h-2 rounded"
            style={{
              width: `${hpPct(playerBarnHp, playerBarnMaxHp) * 100}%`,
              background: hpColor(hpPct(playerBarnHp, playerBarnMaxHp)),
            }}
          />
        </div>
        <span className="text-xs text-slate-300">
          {playerBarnHp}/{playerBarnMaxHp}
        </span>
      </div>
      {farmhouse.built && (
        <div className="mt-0.5 text-xs text-slate-400">
          Storage: {farmhouseStorage[farmhouse.level - 1]?.gold ?? '?'}
          🪙 Pop: {resources.food}/{resources.foodCap}
        </div>
      )}
      <div className="mt-0.5 text-xs text-yellow-400/80">
        🏰 Defense: 6 dmg / 3s (4-tile range)
      </div>
      {garrisonedCount > 0 && (
        <div className="mt-0.5 flex items-center gap-2">
          <span className="text-xs text-sky-300">
            🏰 {garrisonedCount} garrisoned · healing
          </span>
          <button
            type="button"
            className="rounded border border-sky-500/60 bg-sky-900/30 px-1.5 py-0.5 text-xs text-sky-200 hover:bg-sky-500/30"
            onClick={onUngarrison}
          >
            🚪 Deploy
          </button>
        </div>
      )}
    </>
  );
}
