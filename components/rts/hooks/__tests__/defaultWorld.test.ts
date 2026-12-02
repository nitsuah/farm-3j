import { describe, expect, it } from 'vitest';

import { DEFAULT_TREES, DEFAULT_GOLD_MINES } from '../useRTSGameState';

describe('defaultWorld constants', () => {
  it('DEFAULT_TREES has 45 entries with correct first entry', () => {
    expect(DEFAULT_TREES).toHaveLength(45);
    expect(DEFAULT_TREES[0]).toEqual({ x: 4, y: 2, amount: 80 });
    expect(DEFAULT_TREES).toEqual([
      { x: 4, y: 2, amount: 80 },
      { x: 5, y: 2, amount: 80 },
      { x: 4, y: 3, amount: 80 },
      { x: 5, y: 3, amount: 80 },
      { x: 2, y: 10, amount: 70 },
      { x: 3, y: 10, amount: 70 },
      { x: 2, y: 11, amount: 70 },
      { x: 7, y: 4, amount: 70 },
      { x: 8, y: 4, amount: 70 },
      { x: 7, y: 5, amount: 70 },
      { x: 9, y: 4, amount: 70 },
      { x: 4, y: 16, amount: 70 },
      { x: 5, y: 16, amount: 70 },
      { x: 4, y: 17, amount: 70 },
      { x: 16, y: 4, amount: 70 },
      { x: 17, y: 4, amount: 70 },
      { x: 16, y: 5, amount: 70 },
      { x: 6, y: 15, amount: 70 },
      { x: 7, y: 15, amount: 70 },
      { x: 6, y: 16, amount: 70 },
      { x: 15, y: 6, amount: 70 },
      { x: 16, y: 6, amount: 70 },
      { x: 15, y: 7, amount: 70 },
      { x: 9, y: 13, amount: 70 },
      { x: 10, y: 13, amount: 70 },
      { x: 9, y: 14, amount: 70 },
      { x: 13, y: 9, amount: 70 },
      { x: 14, y: 9, amount: 70 },
      { x: 13, y: 10, amount: 70 },
      { x: 11, y: 18, amount: 70 },
      { x: 12, y: 18, amount: 70 },
      { x: 11, y: 19, amount: 70 },
      { x: 18, y: 11, amount: 70 },
      { x: 19, y: 11, amount: 70 },
      { x: 18, y: 12, amount: 70 },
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
    ]);
  });

  it('DEFAULT_GOLD_MINES has 10 entries with correct first entry', () => {
    expect(DEFAULT_GOLD_MINES).toHaveLength(10);
    expect(DEFAULT_GOLD_MINES[0]).toEqual({ x: 4, y: 5, amount: 250 });
    expect(DEFAULT_GOLD_MINES).toEqual([
      { x: 4, y: 5, amount: 250 },
      { x: 1, y: 11, amount: 250 },
      { x: 3, y: 18, amount: 300 },
      { x: 9, y: 3, amount: 250 },
      { x: 12, y: 12, amount: 350 },
      { x: 8, y: 20, amount: 300 },
      { x: 20, y: 8, amount: 300 },
      { x: 18, y: 18, amount: 300 },
      { x: 23, y: 12, amount: 250 },
      { x: 12, y: 23, amount: 250 },
    ]);
  });
});
