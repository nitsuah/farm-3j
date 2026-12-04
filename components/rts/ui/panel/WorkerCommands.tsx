import React from 'react';

import { HeroPanel } from '../HeroPanel';
import type { RTSUIProps } from '../rtsUiTypes';
import { CavalrySprintButton } from './CavalrySprintButton';
import { SwordsmanChargeButton } from './SwordsmanChargeButton';

// Command buttons for the selected units.
export const WorkerCommands: React.FC<RTSUIProps> = ({
  selectedWorkers,
  onWorkerCommand,
  patrolMode,
  onPatrolCommand,
  onHoldPosition,
  stance,
  onToggleStance,
  onGarrison,
  garrisonedCount,
  garrisonCap,
  onCavalrySprint,
  onSwordsmanCharge,
  heroAbilityCooldown,
  onHeroAbility,
  heroShoutCooldown,
  battleShoutActive,
  onBattleShout,
  harvestBoonCooldown,
  harvestBoonActive,
  onHarvestBoon,
  earthquakeCooldown,
  onEarthquake,
  heroItems,
  onDropItem,
  onUsePotion,
}) => {
  const isHeroSelected = selectedWorkers.some(w => w.unitType === 'hero');
  const heroLevel =
    selectedWorkers.find(w => w.unitType === 'hero')?.level ?? 0;
  const anyFarmers = selectedWorkers.some(w => w.unitType === 'farmer');

  return (
    <div className="grid grid-cols-3 gap-1.5">
      <button
        type="button"
        className="rounded border border-amber-500/70 bg-amber-500/15 py-2.5 text-xs text-amber-100 hover:bg-amber-500/30"
        title="Right-click tile to move"
      >
        Move
      </button>
      {anyFarmers ? (
        <button
          type="button"
          className="rounded border border-green-500/70 bg-green-500/15 py-2.5 text-xs text-green-100 hover:bg-green-500/30"
          title="Right-click resource node"
        >
          Harvest
        </button>
      ) : (
        <span />
      )}
      <button
        type="button"
        className="rounded border border-red-500/70 bg-red-500/15 py-2.5 text-xs text-red-100 hover:bg-red-500/30"
        onClick={() => onWorkerCommand('stop')}
      >
        Stop
      </button>
      <button
        type="button"
        className="rounded border border-orange-500/70 bg-orange-500/15 py-2.5 text-xs text-orange-100 hover:bg-orange-500/30"
        onClick={() => onWorkerCommand('attack')}
        title="Right-click enemy to attack"
      >
        ⚔️ Attack
      </button>
      <button
        type="button"
        className={`rounded border py-2.5 text-xs hover:opacity-90 ${patrolMode ? 'border-cyan-400 bg-cyan-500/30 text-cyan-100' : 'border-cyan-500/70 bg-cyan-500/15 text-cyan-100 hover:bg-cyan-500/30'}`}
        onClick={onPatrolCommand}
        title="Patrol [P]"
      >
        {patrolMode ? '🔄 Set Route…' : '🔄 Patrol'}
      </button>
      <button
        type="button"
        className="rounded border border-yellow-500/70 bg-yellow-500/15 py-2.5 text-xs text-yellow-100 hover:bg-yellow-500/30"
        onClick={onHoldPosition}
        title="Hold [H]"
      >
        🛡️ Hold
      </button>
      <button
        type="button"
        className={`rounded border py-2.5 text-xs hover:opacity-90 ${stance === 'aggressive' ? 'border-red-400/70 bg-red-500/20 text-red-100' : 'border-slate-500/70 bg-slate-700/30 text-slate-300'}`}
        onClick={onToggleStance}
      >
        {stance === 'aggressive' ? '⚔️ Aggro' : '🛡 Passive'}
      </button>
      <button
        type="button"
        className="col-span-2 rounded border border-sky-500/70 bg-sky-500/15 py-2.5 text-xs text-sky-100 hover:bg-sky-500/30 disabled:opacity-40"
        onClick={onGarrison}
        disabled={garrisonedCount >= garrisonCap}
        title={`Garrison — ${garrisonedCount}/${garrisonCap}`}
      >
        🏰 Garrison ({garrisonedCount}/{garrisonCap})
      </button>
      {selectedWorkers.some(w => w.unitType === 'cavalry') && (
        <CavalrySprintButton {...{ selectedWorkers, onCavalrySprint }} />
      )}
      {selectedWorkers.some(w => w.unitType === 'swordsman') && (
        <SwordsmanChargeButton {...{ selectedWorkers, onSwordsmanCharge }} />
      )}
      {isHeroSelected && (
        <HeroPanel
          heroLevel={heroLevel}
          heroAbilityCooldown={heroAbilityCooldown}
          onHeroAbility={onHeroAbility}
          heroShoutCooldown={heroShoutCooldown}
          battleShoutActive={battleShoutActive}
          onBattleShout={onBattleShout}
          harvestBoonCooldown={harvestBoonCooldown}
          harvestBoonActive={harvestBoonActive}
          onHarvestBoon={onHarvestBoon}
          earthquakeCooldown={earthquakeCooldown}
          onEarthquake={onEarthquake}
          heroItems={heroItems}
          onDropItem={onDropItem}
          onUsePotion={onUsePotion}
        />
      )}
    </div>
  );
};
