import { useState, useEffect, useRef } from 'react';

import {
  DEFAULT_FOOD_START,
  DEFAULT_STONE_NODES,
  FOOD_CAP_BASE,
} from '../../game/constants';
import type { ResourceNode, Resources, SaveData } from '../../game/types';
import type { DifficultyConfig } from '../../RTSGameRoot';
import { DEFAULT_TREES, DEFAULT_GOLD_MINES } from '../defaultWorld';

// Stockpile and harvestable resource nodes.
export function useResourceState(
  INITIAL_SAVE: SaveData | null,
  difficulty: DifficultyConfig | undefined
) {
  // ---- Resources ----
  const [resources, setResources] = useState<Resources>(
    () =>
      INITIAL_SAVE?.resources ?? {
        gold: difficulty?.startGold ?? 150,
        lumber: difficulty?.startLumber ?? 80,
        stone: difficulty?.startStone ?? 30,
        food: DEFAULT_FOOD_START,
        foodCap: FOOD_CAP_BASE,
      }
  );

  // ---- Resource nodes ----
  const [trees, setTrees] = useState<ResourceNode[]>(
    () => INITIAL_SAVE?.trees ?? DEFAULT_TREES
  );
  const [goldMines, setGoldMines] = useState<ResourceNode[]>(
    () =>
      INITIAL_SAVE?.goldMines ??
      (INITIAL_SAVE?.goldMine ? [INITIAL_SAVE.goldMine] : DEFAULT_GOLD_MINES)
  );
  const [stoneNodes, setStoneNodes] = useState<ResourceNode[]>(
    () => INITIAL_SAVE?.stoneNodes ?? DEFAULT_STONE_NODES
  );
  const treesRef = useRef(trees);
  const goldMinesRef = useRef(goldMines);
  const stoneNodesRef = useRef(stoneNodes);
  useEffect(() => {
    treesRef.current = trees;
  }, [trees]);
  useEffect(() => {
    goldMinesRef.current = goldMines;
  }, [goldMines]);
  useEffect(() => {
    stoneNodesRef.current = stoneNodes;
  }, [stoneNodes]);

  return {
    // Resources
    resources,
    setResources,
    // Resource nodes
    trees,
    setTrees,
    treesRef,
    goldMines,
    setGoldMines,
    goldMinesRef,
    stoneNodes,
    setStoneNodes,
    stoneNodesRef,
  };
}
