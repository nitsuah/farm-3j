import { describe, it, expect } from 'vitest';
import { updateAnimalNeeds } from '../gameLogic';

describe('updateAnimalNeeds', () => {
  it('returns null for non-animal entities', () => {
    const fence = { id: '1', type: 'fence' as const, x: 50, y: 50 };
    expect(updateAnimalNeeds(fence, 10)).toBeNull();
  });

  it('initializes needs with defaults when not set', () => {
    const cow = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(cow, 1); // 1 hour elapsed

    expect(result).not.toBeNull();
    // Should initialize hunger to 0 and happiness to 100, then update
    expect(result!.hunger).toBeGreaterThan(0);
    expect(result!.happiness).toBeLessThan(100);
  });

  it('returns null if not enough time has passed', () => {
    const cow = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      hunger: 10,
      happiness: 90,
      lastNeedUpdate: 10,
    };
    const result = updateAnimalNeeds(cow, 10.05);

    expect(result).toBeNull();
  });

  it('increases hunger over time', () => {
    const cow = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      hunger: 10,
      happiness: 90,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(cow, 1);

    expect(result).not.toBeNull();
    expect(result!.hunger).toBeGreaterThan(10);
  });

  it('decreases happiness over time', () => {
    const pig = {
      id: '1',
      type: 'pig' as const,
      x: 50,
      y: 50,
      hunger: 10,
      happiness: 90,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(pig, 1);

    expect(result).not.toBeNull();
    expect(result!.happiness).toBeLessThan(90);
  });

  it('happiness decays faster when hungry', () => {
    const hungryChicken = {
      id: '1',
      type: 'chicken' as const,
      x: 50,
      y: 50,
      hunger: 80,
      happiness: 90,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(hungryChicken, 1);

    expect(result).not.toBeNull();
    expect(result!.happiness).toBeLessThan(90); // Should decay from 90
  });

  it('caps hunger at 100', () => {
    const sheep = {
      id: '1',
      type: 'sheep' as const,
      x: 50,
      y: 50,
      hunger: 95,
      happiness: 50,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(sheep, 10);

    expect(result!.hunger).toBe(100);
  });

  it('caps happiness at 0', () => {
    const cow = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      hunger: 90,
      happiness: 5,
      lastNeedUpdate: 0,
    };
    const result = updateAnimalNeeds(cow, 10);

    expect(result!.happiness).toBe(0);
  });
});
