import { describe, it, expect } from 'vitest';
import {
  updateAnimalNeeds,
  findNearestTrough,
  canFeedFromTrough,
  feedAnimal,
  gatherResources,
} from '../gameLogic';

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

describe('findNearestTrough', () => {
  it('returns null when no troughs available', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    expect(findNearestTrough(animal, [])).toBeNull();
  });

  it('returns null when all troughs are empty', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    const troughs = [
      { id: '2', type: 'trough' as const, x: 40, y: 40, foodLevel: 0 },
      { id: '3', type: 'trough' as const, x: 60, y: 60, foodLevel: 0 },
    ];
    expect(findNearestTrough(animal, troughs)).toBeNull();
  });

  it('returns nearest trough with food', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    const troughs = [
      { id: '2', type: 'trough' as const, x: 40, y: 40, foodLevel: 10 },
      { id: '3', type: 'trough' as const, x: 55, y: 55, foodLevel: 20 },
    ];
    const nearest = findNearestTrough(animal, troughs);
    expect(nearest!.id).toBe('3');
  });

  it('ignores non-trough entities', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    const entities = [
      { id: '2', type: 'fence' as const, x: 40, y: 40 },
      { id: '3', type: 'trough' as const, x: 60, y: 60, foodLevel: 10 },
    ];
    const nearest = findNearestTrough(animal, entities);
    expect(nearest!.id).toBe('3');
  });
});

describe('canFeedFromTrough', () => {
  it('returns false if trough is too far', () => {
    const animal = { id: '1', type: 'cow' as const, x: 10, y: 10 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 90,
      y: 90,
      foodLevel: 10,
    };
    expect(canFeedFromTrough(animal, trough)).toBe(false);
  });

  it('returns false if trough is empty', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 0,
    };
    expect(canFeedFromTrough(animal, trough)).toBe(false);
  });

  it('returns true if trough is close and has food', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 10,
    };
    expect(canFeedFromTrough(animal, trough)).toBe(true);
  });
});

describe('feedAnimal', () => {
  it('returns null if animal cannot feed from trough', () => {
    const animal = { id: '1', type: 'cow' as const, x: 10, y: 10, hunger: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 90,
      y: 90,
      foodLevel: 10,
    };
    expect(feedAnimal(animal, trough)).toBeNull();
  });

  it('reduces animal hunger when feeding', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50, hunger: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 20,
    };
    const result = feedAnimal(animal, trough);

    expect(result).not.toBeNull();
    expect(result!.animal.hunger).toBeLessThan(50);
  });

  it('reduces trough food level when feeding', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50, hunger: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 20,
    };
    const result = feedAnimal(animal, trough);

    expect(result!.trough.foodLevel).toBeLessThan(20);
  });

  it('increases animal happiness when feeding', () => {
    const animal = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      hunger: 50,
      happiness: 50,
    };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 20,
    };
    const result = feedAnimal(animal, trough);

    expect(result!.animal.happiness).toBeGreaterThan(50);
  });

  it('sets isFeeding flag to true', () => {
    const animal = { id: '1', type: 'cow' as const, x: 50, y: 50, hunger: 50 };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 20,
    };
    const result = feedAnimal(animal, trough);

    expect(result!.animal.isFeeding).toBe(true);
  });

  it('caps happiness at 100', () => {
    const animal = {
      id: '1',
      type: 'cow' as const,
      x: 50,
      y: 50,
      hunger: 50,
      happiness: 95,
    };
    const trough = {
      id: '2',
      type: 'trough' as const,
      x: 52,
      y: 52,
      foodLevel: 20,
    };
    const result = feedAnimal(animal, trough);

    expect(result!.animal.happiness).toBe(100);
  });
});

describe('gatherResources', () => {
  it('accumulates resources over a single elapsed-hour step', () => {
    const resources = { hay: 0, water: 0, tractor: 0, irrigation: 0 };
    const result = gatherResources(resources, 1);
    // hay rate is 2/hr, water 3/hr
    expect(result.hay).toBeCloseTo(2);
    expect(result.water).toBeCloseTo(3);
  });

  it('preserves fractional accumulation across multiple small steps', () => {
    let resources: Record<string, number> = {
      hay: 0,
      water: 0,
      tractor: 0,
      irrigation: 0,
    };
    // Call 10 times with hoursElapsed = 0.1 instead of once with hoursElapsed = 1
    for (let i = 0; i < 10; i++) {
      resources = gatherResources(resources, 0.1);
    }
    // Should equal one call with hoursElapsed = 1
    expect(resources.hay).toBeCloseTo(2, 5);
    expect(resources.water).toBeCloseTo(3, 5);
  });

  it('accumulates rare-drop resources (tractor) across many small steps', () => {
    let resources: Record<string, number> = { tractor: 0 };
    // tractor rate is 0.1/hr; need 20 steps of hoursElapsed=0.5 to reach 1
    for (let i = 0; i < 20; i++) {
      resources = gatherResources(resources, 0.5);
    }
    // After 20 * 0.5 = 10 total hours, tractor should be ~1.0
    expect(resources.tractor).toBeCloseTo(1.0, 5);
  });

  it('accumulates rare-drop resources (irrigation) across many small steps', () => {
    let resources: Record<string, number> = { irrigation: 0 };
    // irrigation rate is 0.05/hr; 40 steps * 0.5 hr = 20 hr => 1.0
    for (let i = 0; i < 40; i++) {
      resources = gatherResources(resources, 0.5);
    }
    expect(resources.irrigation).toBeCloseTo(1.0, 5);
  });

  it('does not lose sub-1 progress for rare drops between frames', () => {
    // One tiny step that would previously zero out tractor
    const after = gatherResources({ tractor: 0 }, 0.01);
    // tractor rate 0.1/hr * 0.01 hr = 0.001 — must be preserved, not zeroed
    expect(after.tractor).toBeGreaterThan(0);
  });

  it('adds to existing accumulated values', () => {
    const start = { hay: 5.7, water: 2.1, tractor: 0.9, irrigation: 0.0 };
    const result = gatherResources(start, 1);
    expect(result.hay).toBeCloseTo(5.7 + 2, 5);
    expect(result.water).toBeCloseTo(2.1 + 3, 5);
    expect(result.tractor).toBeCloseTo(0.9 + 0.1, 5);
  });

  it('returns a new object without mutating the input', () => {
    const original = { hay: 0 };
    const result = gatherResources(original, 1);
    expect(result).not.toBe(original);
    expect(original.hay).toBe(0);
  });
});
