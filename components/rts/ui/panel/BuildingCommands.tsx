import React from 'react';

import type { PlacedBuilding, RTSUIProps } from '../rtsUiTypes';
import { SupplyShop } from './SupplyShop';

// Command buttons for the selected building.
export const BuildingCommands: React.FC<
  Pick<
    RTSUIProps,
    | 'towerGarrison'
    | 'onTowerGarrison'
    | 'onTowerDeploy'
    | 'shopItems'
    | 'resources'
    | 'heroItems'
    | 'onBuyItem'
  > & { selectedBuilding: PlacedBuilding }
> = ({
  selectedBuilding,
  towerGarrison,
  onTowerGarrison,
  onTowerDeploy,
  shopItems,
  resources,
  heroItems,
  onBuyItem,
}) => {
  const b = selectedBuilding;
  const isTower = b.type === 'watchtower';
  const tgUnits = towerGarrison[b.id] ?? [];
  const isAttackTower =
    b.type === 'frostTower' ||
    b.type === 'ballista' ||
    b.type === 'poisonTower';
  return (
    <div className="grid grid-cols-2 gap-1.5">
      {isTower && (
        <>
          <button
            type="button"
            className="rounded border border-sky-500/70 bg-sky-500/15 py-2.5 text-xs text-sky-100 hover:bg-sky-500/30 disabled:opacity-40"
            onClick={() => onTowerGarrison(b.id, b.x, b.y)}
            disabled={tgUnits.length >= 3}
            title="Garrison selected units into this tower for bonus dmg [G]"
          >
            🏰 Garrison ({tgUnits.length}/3)
          </button>
          <button
            type="button"
            className="rounded border border-slate-500/70 bg-slate-700/30 py-2.5 text-xs text-slate-200 hover:bg-slate-600/30 disabled:opacity-40"
            onClick={() => onTowerDeploy(b.id, b.x, b.y)}
            disabled={tgUnits.length === 0}
            title="Deploy garrisoned units back to the field"
          >
            🚪 Deploy ({tgUnits.length})
          </button>
        </>
      )}
      {isAttackTower && (
        <div className="col-span-2 py-1 text-center text-xs text-slate-400">
          Auto-attacks nearby enemies
        </div>
      )}
      {b.type === 'barracks' && (
        <>
          <div className="col-span-2 py-1 text-center text-xs text-slate-400">
            Train units from Barn → Train tab
          </div>
        </>
      )}
      {b.hp < b.maxHp && (
        <div className="col-span-2 py-1 text-center text-xs text-amber-400/80">
          🔧 Damaged — right-click with workers to repair
        </div>
      )}
      {b.type === 'supplyStore' && (
        <SupplyShop {...{ shopItems, resources, heroItems, onBuyItem }} />
      )}
      {b.type !== 'watchtower' &&
        !isAttackTower &&
        b.type !== 'barracks' &&
        b.type !== 'supplyStore' &&
        b.hp >= b.maxHp && (
          <div className="col-span-2 py-1 text-center text-xs text-slate-500">
            No actions available
          </div>
        )}
    </div>
  );
};
