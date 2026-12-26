import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { WorkerState } from '../game/types';
import { renderWorkerBody } from '../map/units/renderWorkerBody';

const draw = (unitType: string, state = 'idle') =>
  render(
    <svg>{renderWorkerBody({ unitType, state } as WorkerState, 100, 50)}</svg>
  ).container;

describe('renderWorkerBody', () => {
  it('draws the hero larger, with crown and name', () => {
    const c = draw('hero');
    expect(c.querySelector('circle')?.getAttribute('r')).toBe('22');
    expect(c.querySelector('polygon')).not.toBeNull();
    expect(c.textContent).toContain('BARNABAS');
  });

  it('colours a farmer by state', () => {
    const c = draw('farmer', 'gathering');
    expect(c.querySelector('circle')?.getAttribute('fill')).toBe('#fde68a');
    expect(c.querySelector('polygon')).toBeNull();
  });
});
