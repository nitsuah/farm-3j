import { describe, it, expect } from 'vitest';

import * as C from '../constants';

describe('constants exports', () => {
  it('exports the expected number of constants', () => {
    const keys = Object.keys(C);
    expect(keys.length).toBe(269);
  });

  it('includes moved building constants', () => {
    expect(C).toHaveProperty('BUILDING_COSTS');
    expect(C).toHaveProperty('BLACKSMITH_STEEL_EDGE_COSTS');
    expect(C).toHaveProperty('TRAIN_SWORDSMAN_COST');
  });
});
