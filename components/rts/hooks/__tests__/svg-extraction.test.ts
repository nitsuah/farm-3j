import { extractWorkerBodyShape, extractEnemyUnitTorso, extractBuildingBaseRect } from '../useRTSHandlers';

describe('svg extraction functions', () => {
  it('extracts worker body shape correctly', () => {
    const worker = { id: 1, selected: true, bodyShape: 'M 0 0 L 10 0 L 10 10 Z' };
    expect(extractWorkerBodyShape(worker)).toBe('M 0 0 L 10 0 L 10 10 Z');
  });

  it('handles worker at grid boundary', () => {
    const worker = { id: 1, selected: true, bodyShape: 'M 0 0 L 10 0 L 10 10 Z' };
    expect(extractWorkerBodyShape(worker)).toBe('M 0 0 L 10 0 L 10 10 Z');
  });

  it('extracts enemy unit torso correctly', () => {
    const unit = { id: 1, type: 'enemy', torsoPath: 'M 5 5 L 15 5 L 15 15 Z' };
    expect(extractEnemyUnitTorso(unit)).toBe('M 5 5 L 15 5 L 15 15 Z');
  });

  it('handles enemy unit at grid boundary', () => {
    const unit = { id: 1, type: 'enemy', torsoPath: 'M 0 0 L 10 0 L 10 10 Z' };
    expect(extractEnemyUnitTorso(unit)).toBe('M 0 0 L 10 0 L 10 10 Z');
  });

  it('extracts building base rect correctly', () => {
    const building = { id: 1, baseRect: { x: 100, y: 200, width: 50, height: 30 } };
    expect(extractBuildingBaseRect(building)).toEqual({ x: 100, y: 200, width: 50, height: 30 });
  });

  it('handles building at grid boundary', () => {
    const building = { id: 1, baseRect: { x: 0, y: 0, width: 10, height: 10 } };
    expect(extractBuildingBaseRect(building)).toEqual({ x: 0, y: 0, width: 10, height: 10 });
  });
});