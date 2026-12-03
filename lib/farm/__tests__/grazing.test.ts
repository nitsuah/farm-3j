import { describe, it, expect } from 'vitest';
import { foodDecayTick, grazeRestore } from '../grazing';

describe('foodDecayTick', () => {
  it('increases hunger by 0.5 per second', () => {
    const result = foodDecayTick({ hunger: 10, lastNeedUpdate: 1000 }, 2000);
    expect(result).toEqual({ hunger: 10.5, lastNeedUpdate: 2000 });
  });

  it('caps hunger at MAX_HUNGER (100)', () => {
    const result = foodDecayTick({ hunger: 99, lastNeedUpdate: 1000 }, 5000);
    expect(result).toEqual({ hunger: 100, lastNeedUpdate: 5000 });
  });

  it('returns same hunger when deltaSeconds is zero', () => {
    const result = foodDecayTick({ hunger: 25, lastNeedUpdate: 1000 }, 1000);
    expect(result).toEqual({ hunger: 25, lastNeedUpdate: 1000 });
  });

  it('uses now as lastNeedUpdate when not provided', () => {
    const result = foodDecayTick({ hunger: 30 }, 5000);
    expect(result).toEqual({ hunger: 30, lastNeedUpdate: 5000 });
  });
});

describe('grazeRestore', () => {
  it('decreases hunger by 2 per second', () => {
    const result = grazeRestore({ hunger: 50 }, 2);
    expect(result).toEqual({ hunger: 46 });
  });

  it('floors hunger at MIN_HUNGER (0)', () => {
    const result = grazeRestore({ hunger: 3 }, 10);
    expect(result).toEqual({ hunger: 0 });
  });

  it('returns same hunger when deltaSeconds is zero', () => {
    const result = grazeRestore({ hunger: 40 }, 0);
    expect(result).toEqual({ hunger: 40 });
  });

  it('returns same hunger when deltaSeconds is negative', () => {
    const result = grazeRestore({ hunger: 40 }, -1);
    expect(result).toEqual({ hunger: 40 });
  });
});
