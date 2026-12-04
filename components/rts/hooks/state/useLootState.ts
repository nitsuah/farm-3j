import { useState, useEffect, useRef } from 'react';

import type { DroppedItem, HeroItem, LootCrate } from '../../game/types';

// Loot crates, hero items and items dropped on the map.
export function useLootState() {
  // ---- Loot crates ----
  const [lootCrates, setLootCrates] = useState<LootCrate[]>([]);
  const lootCratesRef = useRef<LootCrate[]>([]);
  useEffect(() => {
    lootCratesRef.current = lootCrates;
  }, [lootCrates]);
  const lootCrateIdRef = useRef(5000);

  // ---- Hero items ----
  const [heroItems, setHeroItems] = useState<HeroItem[]>([]);
  const heroItemsRef = useRef<HeroItem[]>([]);
  useEffect(() => {
    heroItemsRef.current = heroItems;
  }, [heroItems]);

  // ---- Dropped items ----
  const [droppedItems, setDroppedItems] = useState<DroppedItem[]>([]);
  const droppedItemsRef = useRef<DroppedItem[]>([]);
  useEffect(() => {
    droppedItemsRef.current = droppedItems;
  }, [droppedItems]);
  const dropItemIdRef = useRef(9000);

  // ---- Pending pickup ----
  const pendingPickupRef = useRef<Set<number>>(new Set());

  return {
    // Loot
    lootCrates,
    setLootCrates,
    lootCratesRef,
    lootCrateIdRef,
    // Hero items
    heroItems,
    setHeroItems,
    heroItemsRef,
    // Dropped items
    droppedItems,
    setDroppedItems,
    droppedItemsRef,
    dropItemIdRef,
    pendingPickupRef,
  };
}
