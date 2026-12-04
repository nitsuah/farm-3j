import React from 'react';

import { HERO_ITEM_DATA, HERO_MAX_ITEMS } from '../../game/constants';
import type { RTSUIProps } from '../rtsUiTypes';

// Hero item shop shown for a selected supply store.
export const SupplyShop: React.FC<
  Pick<RTSUIProps, 'shopItems' | 'resources' | 'heroItems' | 'onBuyItem'>
> = ({ shopItems, resources, heroItems, onBuyItem }) => (
  <div className="col-span-2">
    <div className="mb-1 text-xs font-semibold text-violet-300">
      🛒 Shop — Hero Items
    </div>
    <div className="grid grid-cols-2 gap-1">
      {shopItems.map(s => {
        const data = HERO_ITEM_DATA[s.itemId];
        if (!data) return null;
        const canBuy =
          resources.gold >= s.cost && heroItems.length < HERO_MAX_ITEMS;
        return (
          <button
            key={s.itemId}
            type="button"
            className={`flex flex-col items-center rounded border py-1.5 text-[10px] ${canBuy ? 'cursor-pointer border-violet-500/60 bg-violet-900/20 text-violet-100 hover:bg-violet-900/40' : 'cursor-not-allowed border-slate-700/40 bg-slate-800/30 text-slate-500 opacity-50'}`}
            onClick={() => canBuy && onBuyItem(s.itemId, s.cost)}
            title={`${data.name}: ${data.desc}`}
            disabled={!canBuy}
          >
            <span className="text-base">{data.emoji}</span>
            <span className="font-medium">{data.name}</span>
            <span className="text-yellow-400">{s.cost}🪙</span>
          </button>
        );
      })}
    </div>
    {heroItems.length >= 3 && (
      <div className="mt-1 text-center text-[10px] text-amber-400">
        Inventory full (3/3)
      </div>
    )}
  </div>
);
