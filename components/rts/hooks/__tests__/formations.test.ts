import { describe, expect, it } from 'vitest';

import {
  FORMATION_OFFSETS_BY_MODE,
  type FormationMode,
} from '../useRTSHandlers';
import { FORMATION_OFFSETS_BY_MODE as DirectOffsets } from '../formations';

describe('FORMATION_OFFSETS_BY_MODE', () => {
  it('exports cluster formation with nine offsets', () => {
    const cluster = FORMATION_OFFSETS_BY_MODE.cluster ?? [];
    expect(cluster).toHaveLength(9);
    expect(cluster[0]).toEqual({ dx: 0, dy: 0 });
    expect(cluster[1]).toEqual({ dx: 1, dy: 0 });
    expect(cluster[2]).toEqual({ dx: -1, dy: 0 });
    expect(cluster[3]).toEqual({ dx: 0, dy: 1 });
    expect(cluster[4]).toEqual({ dx: 0, dy: -1 });
    expect(cluster[5]).toEqual({ dx: 1, dy: 1 });
    expect(cluster[6]).toEqual({ dx: -1, dy: 1 });
    expect(cluster[7]).toEqual({ dx: 1, dy: -1 });
    expect(cluster[8]).toEqual({ dx: -1, dy: -1 });
  });

  it('exports line formation with nine offsets', () => {
    const line = FORMATION_OFFSETS_BY_MODE.line ?? [];
    expect(line).toHaveLength(9);
    expect(line[0]).toEqual({ dx: 0, dy: 0 });
    expect(line[1]).toEqual({ dx: 1, dy: 0 });
    expect(line[2]).toEqual({ dx: -1, dy: 0 });
    expect(line[3]).toEqual({ dx: 2, dy: 0 });
    expect(line[4]).toEqual({ dx: -2, dy: 0 });
    expect(line[5]).toEqual({ dx: 3, dy: 0 });
    expect(line[6]).toEqual({ dx: -3, dy: 0 });
    expect(line[7]).toEqual({ dx: 4, dy: 0 });
    expect(line[8]).toEqual({ dx: -4, dy: 0 });
  });

  it('exports wedge formation with nine offsets', () => {
    const wedge = FORMATION_OFFSETS_BY_MODE.wedge ?? [];
    expect(wedge).toHaveLength(9);
    expect(wedge[0]).toEqual({ dx: 0, dy: 0 });
    expect(wedge[1]).toEqual({ dx: -1, dy: 1 });
    expect(wedge[2]).toEqual({ dx: 1, dy: 1 });
    expect(wedge[3]).toEqual({ dx: -2, dy: 2 });
    expect(wedge[4]).toEqual({ dx: 0, dy: 2 });
    expect(wedge[5]).toEqual({ dx: 2, dy: 2 });
    expect(wedge[6]).toEqual({ dx: -3, dy: 3 });
    expect(wedge[7]).toEqual({ dx: -1, dy: 3 });
    expect(wedge[8]).toEqual({ dx: 1, dy: 3 });
  });

  it('exports box formation with nine offsets', () => {
    const box = FORMATION_OFFSETS_BY_MODE.box ?? [];
    expect(box).toHaveLength(9);
    expect(box[0]).toEqual({ dx: 0, dy: 0 });
    expect(box[1]).toEqual({ dx: 1, dy: 0 });
    expect(box[2]).toEqual({ dx: -1, dy: 0 });
    expect(box[3]).toEqual({ dx: 0, dy: 1 });
    expect(box[4]).toEqual({ dx: 1, dy: 1 });
    expect(box[5]).toEqual({ dx: -1, dy: 1 });
    expect(box[6]).toEqual({ dx: 0, dy: 2 });
    expect(box[7]).toEqual({ dx: 1, dy: 2 });
    expect(box[8]).toEqual({ dx: -1, dy: 2 });
  });

  it('FormationMode type is exported', () => {
    // Type-only check - if this compiles, the type is exported
    const _mode: FormationMode = 'cluster';
    expect(_mode).toBe('cluster');
  });

  it('re-exports same object as formations module (toBe identity)', () => {
    expect(FORMATION_OFFSETS_BY_MODE).toBe(DirectOffsets);
  });
});
