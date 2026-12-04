import React from 'react';

import {
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../game/constants';
import type { WorkerState } from '../../game/types';
import { hpColor, hpPct, stateLabel } from '../rtsUiHelpers';

// Selection column for one or more units. A render function, not a component,
// so the element tree is the same as the inline branch.
export function renderWorkerSelection(
  selectedWorkers: WorkerState[],
  firstWorker: WorkerState
) {
  const selectedCount = selectedWorkers.length;
  const allSwordsmen =
    selectedWorkers.length > 0 &&
    selectedWorkers.every(w => w.unitType === 'swordsman');
  const allSameType =
    selectedWorkers.length > 0 &&
    selectedWorkers.every(w => w.unitType === firstWorker?.unitType);

  return (
    <>
      <div className="mt-1 text-sm font-semibold">
        {firstWorker.unitType === 'hero'
          ? '🦸 Barnabas'
          : firstWorker.unitType === 'catapult'
            ? '🪨 Catapult'
            : firstWorker.unitType === 'trebuchet'
              ? '🏰 Trebuchet'
              : !allSameType
                ? '⚔️/🌾 Mixed'
                : firstWorker.unitType === 'cavalry'
                  ? '🐴 Cavalry'
                  : allSwordsmen
                    ? '⚔️ Swordsman'
                    : 'Farmer'}
        {selectedCount > 1 && firstWorker.unitType !== 'hero'
          ? ` ×${selectedCount}`
          : ''}
        {firstWorker.group !== null && selectedCount === 1 && (
          <span className="ml-2 rounded bg-amber-900/60 px-1.5 text-xs text-amber-300">
            G{firstWorker.group}
          </span>
        )}
      </div>
      {selectedCount === 1 && (
        <>
          {/* HP bar */}
          <div className="mt-1 flex items-center gap-2">
            <div className="h-2 flex-1 rounded bg-slate-700">
              <div
                className="h-2 rounded transition-all"
                style={{
                  width: `${hpPct(firstWorker.hp, firstWorker.maxHp) * 100}%`,
                  background: hpColor(hpPct(firstWorker.hp, firstWorker.maxHp)),
                }}
              />
            </div>
            <span className="text-xs text-slate-300">
              {firstWorker.hp}/{firstWorker.maxHp}
            </span>
          </div>
          <div className="mt-0.5 text-xs text-slate-300">
            {stateLabel(firstWorker)}
            {!firstWorker.patrol && firstWorker.gathering
              ? ` (${firstWorker.gathering.type})`
              : ''}
            {!firstWorker.patrol && firstWorker.attacking
              ? ` → ${firstWorker.attacking.targetType === 'enemyBarn' ? 'enemy barn' : firstWorker.attacking.targetType === 'grunt' ? 'grunt' : firstWorker.attacking.targetType === 'shaman' ? 'shaman' : firstWorker.attacking.targetType === 'troll' ? 'troll archer' : firstWorker.attacking.targetType === 'sapper' ? 'sapper' : firstWorker.attacking.targetType === 'siege' ? 'siege engine' : firstWorker.attacking.targetType === 'enemyTower' ? 'enemy tower' : 'target'}`
              : ''}
          </div>
          <div className="mt-0.5 text-xs text-amber-200">
            {firstWorker.carrying.gold > 0 && `🪙${firstWorker.carrying.gold} `}
            {firstWorker.carrying.lumber > 0 &&
              `🌲${firstWorker.carrying.lumber} `}
            {firstWorker.carrying.stone > 0 &&
              `🪨${firstWorker.carrying.stone}`}
            {!firstWorker.carrying.gold &&
              !firstWorker.carrying.lumber &&
              !firstWorker.carrying.stone &&
              'Empty'}
          </div>
          {(() => {
            const lvl = firstWorker.level;
            const xp = firstWorker.xp;
            const brackets: [number, number][] = [
              [0, XP_TO_LEVEL_1],
              [XP_TO_LEVEL_1, XP_TO_LEVEL_2],
              [XP_TO_LEVEL_2, XP_TO_LEVEL_3],
            ];
            const [lo, hi] =
              lvl >= 3
                ? [XP_TO_LEVEL_3, XP_TO_LEVEL_3]
                : (brackets[lvl] ?? [0, XP_TO_LEVEL_1]);
            const pct =
              lvl >= 3
                ? 100
                : hi === lo
                  ? 100
                  : Math.min(100, ((xp - lo) / (hi - lo)) * 100);
            const stars = '⭐'.repeat(lvl) + '☆'.repeat(Math.max(0, 3 - lvl));
            return (
              <div className="mt-0.5 flex items-center gap-1.5">
                <span className="text-xs text-yellow-300">{stars}</span>
                <div className="h-1.5 flex-1 rounded bg-slate-700">
                  <div
                    className="h-1.5 rounded bg-yellow-400 transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="text-xs text-yellow-400/70">
                  {lvl >= 3 ? 'MAX' : `${xp - lo}/${hi - lo}xp`}
                </span>
              </div>
            );
          })()}
        </>
      )}
      {selectedCount > 1 && (
        <div className="mt-0.5 text-xs text-slate-300">
          {selectedWorkers.filter(w => w.state === 'idle').length} idle ·{' '}
          {selectedWorkers.filter(w => w.state !== 'idle').length} working
        </div>
      )}
    </>
  );
}
