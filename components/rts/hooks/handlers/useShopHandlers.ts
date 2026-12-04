// Hero shop: buying, dropping and using items.

import { useCallback } from 'react';

import type { HeroItemId } from '../../game/types';
import {
  HERO_ITEM_DATA,
  HERO_MAX_ITEMS,
  VETERAN_HP_BONUS,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../../game/constants';
import { Snd } from '../../game/sound';
import type { RTSGameContext } from '../context';
import type { RTSHandlerContext } from './types';

export function useShopHandlers(ctx: RTSGameContext, ui: RTSHandlerContext) {
  const {
    addFloatingText,
    heroItemsRef,
    dropItemIdRef,
    setDroppedItems,
    setHeroItems,
    setResources,
    setWorkers,
    workersRef,
  } = ctx;
  const { resources, heroItems } = ui;

  const handleBuyItem = useCallback(
    (itemId: HeroItemId, cost: number) => {
      if (resources.gold < cost) return;
      if (heroItemsRef.current.length >= HERO_MAX_ITEMS) return;
      if (itemId === 'tome_xp') {
        setWorkers(ws =>
          ws.map(w => {
            if (w.unitType !== 'hero') return w;
            const newXp = w.xp + 80;
            const newLevel =
              newXp >= XP_TO_LEVEL_3
                ? 3
                : newXp >= XP_TO_LEVEL_2
                  ? 2
                  : newXp >= XP_TO_LEVEL_1
                    ? 1
                    : 0;
            if (newLevel > w.level) {
              addFloatingText(
                Math.round(w.x),
                Math.round(w.y),
                `⭐ Level ${newLevel}!`,
                '#fbbf24'
              );
              return {
                ...w,
                xp: newXp,
                level: newLevel,
                maxHp: w.maxHp + VETERAN_HP_BONUS,
                hp: Math.min(
                  w.hp + VETERAN_HP_BONUS,
                  w.maxHp + VETERAN_HP_BONUS
                ),
              };
            }
            return { ...w, xp: newXp };
          })
        );
      } else {
        setHeroItems(hi => [...hi, { id: dropItemIdRef.current++, itemId }]);
      }
      setResources(r => ({ ...r, gold: r.gold - cost }));
      const hero = workersRef.current.find(
        w => w.unitType === 'hero' && w.hp > 0
      );
      if (hero)
        addFloatingText(
          Math.round(hero.x),
          Math.round(hero.y),
          `${HERO_ITEM_DATA[itemId].emoji} Purchased!`,
          '#c084fc'
        );
      Snd.ability();
    },
    [resources.gold, addFloatingText]
  );

  const handleDropItem = useCallback(
    (itemSlotId: number) => {
      const item = heroItems.find(it => it.id === itemSlotId);
      if (!item) return;
      const hero = workersRef.current.find(
        w => w.unitType === 'hero' && w.hp > 0
      );
      if (!hero) return;
      setDroppedItems(ds => [
        ...ds,
        {
          id: dropItemIdRef.current++,
          itemId: item.itemId,
          x: Math.round(hero.x),
          y: Math.round(hero.y) + 1,
        },
      ]);
      setHeroItems(hi => hi.filter(it => it.id !== itemSlotId));
    },
    [heroItems]
  );

  const handleUsePotion = useCallback(() => {
    const potionIdx = heroItems.findIndex(it => it.itemId === 'healing_potion');
    if (potionIdx < 0) return;
    const hero = workersRef.current.find(
      w => w.unitType === 'hero' && w.hp > 0
    );
    if (!hero) return;
    const healAmt = 75;
    setWorkers(ws =>
      ws.map(w =>
        w.unitType === 'hero'
          ? { ...w, hp: Math.min(w.maxHp, w.hp + healAmt) }
          : w
      )
    );
    setHeroItems(hi => {
      const next = [...hi];
      next.splice(potionIdx, 1);
      return next;
    });
    addFloatingText(
      Math.round(hero.x),
      Math.round(hero.y),
      `🧪 +${healAmt} HP`,
      '#4ade80'
    );
    Snd.ability();
  }, [heroItems, addFloatingText]);

  return { handleBuyItem, handleDropItem, handleUsePotion };
}
