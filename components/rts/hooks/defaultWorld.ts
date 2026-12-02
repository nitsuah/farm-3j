import type { ResourceNode } from '../game/types';

// ---------------------------------------------------------------------------
// Default world data constants (pure data, no React deps)
// ---------------------------------------------------------------------------

export const DEFAULT_TREES: ResourceNode[] = [
  // Starting cluster near barn (2,2)
  { x: 4, y: 2, amount: 80 },
  { x: 5, y: 2, amount: 80 },
  { x: 4, y: 3, amount: 80 },
  { x: 5, y: 3, amount: 80 },
  // Player-side mid cluster
  { x: 2, y: 10, amount: 70 },
  { x: 3, y: 10, amount: 70 },
  { x: 2, y: 11, amount: 70 },
  // West-mid cluster
  { x: 7, y: 4, amount: 70 },
  { x: 8, y: 4, amount: 70 },
  { x: 7, y: 5, amount: 70 },
  { x: 9, y: 4, amount: 70 },
  // SW cluster
  { x: 4, y: 16, amount: 70 },
  { x: 5, y: 16, amount: 70 },
  { x: 4, y: 17, amount: 70 },
  // NE cluster
  { x: 16, y: 4, amount: 70 },
  { x: 17, y: 4, amount: 70 },
  { x: 16, y: 5, amount: 70 },
  // Center cluster
  { x: 6, y: 15, amount: 70 },
  { x: 7, y: 15, amount: 70 },
  { x: 6, y: 16, amount: 70 },
  { x: 15, y: 6, amount: 70 },
  { x: 16, y: 6, amount: 70 },
  { x: 15, y: 7, amount: 70 },
  // Mid clusters
  { x: 9, y: 13, amount: 70 },
  { x: 10, y: 13, amount: 70 },
  { x: 9, y: 14, amount: 70 },
  { x: 13, y: 9, amount: 70 },
  { x: 14, y: 9, amount: 70 },
  { x: 13, y: 10, amount: 70 },
  // Deep mid / enemy approach
  { x: 11, y: 18, amount: 70 },
  { x: 12, y: 18, amount: 70 },
  { x: 11, y: 19, amount: 70 },
  { x: 18, y: 11, amount: 70 },
  { x: 19, y: 11, amount: 70 },
  { x: 18, y: 12, amount: 70 },
  // Enemy-side clusters
  { x: 20, y: 16, amount: 70 },
  { x: 21, y: 16, amount: 70 },
  { x: 20, y: 17, amount: 70 },
  { x: 16, y: 20, amount: 70 },
  { x: 17, y: 20, amount: 70 },
  { x: 16, y: 21, amount: 70 },
  { x: 22, y: 14, amount: 70 },
  { x: 23, y: 14, amount: 70 },
  { x: 14, y: 22, amount: 70 },
  { x: 14, y: 23, amount: 70 },
];

export const DEFAULT_GOLD_MINES: ResourceNode[] = [
  { x: 4, y: 5, amount: 250 }, // starting mine — close to barn
  { x: 1, y: 11, amount: 250 }, // secondary player-side mine
  { x: 3, y: 18, amount: 300 }, // SW expansion mine
  { x: 9, y: 3, amount: 250 }, // NE near mine
  { x: 12, y: 12, amount: 350 }, // contested center — high value, risky
  { x: 8, y: 20, amount: 300 }, // mid-south mine
  { x: 20, y: 8, amount: 300 }, // mid-north mine
  { x: 18, y: 18, amount: 300 }, // deep mid mine
  { x: 23, y: 12, amount: 250 }, // enemy-side north
  { x: 12, y: 23, amount: 250 }, // enemy-side west
];
