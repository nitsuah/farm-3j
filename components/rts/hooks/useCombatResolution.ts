import {
  HERO_ITEM_DATA,
  HERO_MAX_ITEMS,
  TOME_XP_REWARD,
  VETERAN_HP_BONUS,
  XP_TO_LEVEL_1,
  XP_TO_LEVEL_2,
  XP_TO_LEVEL_3,
} from '../game/constants';
import { tileDist } from '../game/map';
import type { RTSGameContext } from './context';

// Minimum gap between "Inventory full" notices. The hero stays on the dropped
// item's tile, so without a gap the notice would repeat every frame.
const INVENTORY_FULL_NOTICE_MS = 2000;
// Keyed by the (stable) heroItemsRef object, so it survives re-renders without
// adding a field to RTSGameContext.
const inventoryFullNoticeAt = new WeakMap<object, number>();

// Returns a stable tick function called each rAF frame by useGameLoop.
export function useCombatResolution(ctx: RTSGameContext): (dt: number) => void {
  const {
    addFloatingText,
    deadWorkerIdsRef,
    droppedItemsRef,
    heroItemsRef,
    pendingPickupRef,
    setDeadWorkerPositions,
    setDroppedItems,
    setHeroItems,
    setWorkers,
    workersRef,
  } = ctx;

  return (_dt: number) => {
    // Release the idempotency guard only after the state has committed and
    // droppedItemsRef no longer contains the item — prevents double-pickup
    // across frames that run before React flushes setDroppedItems.
    for (const id of pendingPickupRef.current) {
      if (!droppedItemsRef.current.some(d => d.id === id)) {
        pendingPickupRef.current.delete(id);
      }
    }

    // Hero item auto-pickup (must run outside setWorkers updater to avoid nested setState)
    const heroForPickup = workersRef.current.find(
      w => w.unitType === 'hero' && w.hp > 0
    );
    if (heroForPickup) {
      const nearItem = droppedItemsRef.current.find(
        d =>
          !pendingPickupRef.current.has(d.id) &&
          tileDist(d.x, d.y, heroForPickup.x, heroForPickup.y) <= 1.0
      );
      if (nearItem) {
        const data = HERO_ITEM_DATA[nearItem.itemId];
        if (nearItem.itemId === 'tome_xp') {
          pendingPickupRef.current.add(nearItem.id);
          // Compute level-up outside the updater — updaters must be pure (no side effects)
          const heroNewXp = heroForPickup.xp + TOME_XP_REWARD;
          const heroNewLevel =
            heroNewXp >= XP_TO_LEVEL_3
              ? 3
              : heroNewXp >= XP_TO_LEVEL_2
                ? 2
                : heroNewXp >= XP_TO_LEVEL_1
                  ? 1
                  : 0;
          if (heroNewLevel > heroForPickup.level) {
            addFloatingText(
              Math.round(heroForPickup.x),
              Math.round(heroForPickup.y),
              `⭐ Level ${heroNewLevel}!`,
              '#fbbf24'
            );
          }
          setWorkers(ws2 =>
            ws2.map(u => {
              if (u.unitType !== 'hero') return u;
              const newXp = u.xp + TOME_XP_REWARD;
              const newLevel =
                newXp >= XP_TO_LEVEL_3
                  ? 3
                  : newXp >= XP_TO_LEVEL_2
                    ? 2
                    : newXp >= XP_TO_LEVEL_1
                      ? 1
                      : 0;
              if (newLevel > u.level) {
                return {
                  ...u,
                  xp: newXp,
                  level: newLevel,
                  maxHp: u.maxHp + VETERAN_HP_BONUS,
                  hp: Math.min(
                    u.hp + VETERAN_HP_BONUS,
                    u.maxHp + VETERAN_HP_BONUS
                  ),
                };
              }
              return { ...u, xp: newXp };
            })
          );
          addFloatingText(
            Math.round(heroForPickup.x),
            Math.round(heroForPickup.y),
            `📖 +${TOME_XP_REWARD} XP!`,
            '#c084fc'
          );
          setDroppedItems(ds => ds.filter(d => d.id !== nearItem.id));
          // ID stays in pendingPickupRef until droppedItemsRef reflects removal
        } else if (heroItemsRef.current.length < HERO_MAX_ITEMS) {
          pendingPickupRef.current.add(nearItem.id);
          setHeroItems(hi => [
            ...hi,
            { id: nearItem.id, itemId: nearItem.itemId },
          ]);
          setDroppedItems(ds => ds.filter(d => d.id !== nearItem.id));
          // ID stays in pendingPickupRef until droppedItemsRef reflects removal
          addFloatingText(
            Math.round(heroForPickup.x),
            Math.round(heroForPickup.y),
            `${data?.emoji} ${data?.name}!`,
            '#c084fc'
          );
        } else if (heroItemsRef.current.length >= HERO_MAX_ITEMS) {
          // Inventory full: the item stays on the ground. Tell the player,
          // at most once per INVENTORY_FULL_NOTICE_MS.
          const noticeNow = Date.now();
          const lastNotice = inventoryFullNoticeAt.get(heroItemsRef) ?? 0;
          if (noticeNow - lastNotice >= INVENTORY_FULL_NOTICE_MS) {
            inventoryFullNoticeAt.set(heroItemsRef, noticeNow);
            addFloatingText(
              Math.round(heroForPickup.x),
              Math.round(heroForPickup.y),
              'Inventory full',
              '#fbbf24'
            );
          }
        } else {
          // Unknown item (not in HERO_ITEM_DATA) - ignore silently
        }
      }
    }

    // Detect newly dead workers and record corpse positions
    const now = Date.now();
    const newlyDead = workersRef.current.filter(
      w => w.hp <= 0 && !deadWorkerIdsRef.current.has(w.id)
    );
    if (newlyDead.length > 0) {
      newlyDead.forEach(w => deadWorkerIdsRef.current.add(w.id));
      setDeadWorkerPositions(prev => [
        ...prev.filter(p => now - p.t < 8000),
        ...newlyDead.map(w => ({
          x: Math.round(w.x),
          y: Math.round(w.y),
          t: now,
          unitType: w.unitType,
        })),
      ]);
    }
  };
}
