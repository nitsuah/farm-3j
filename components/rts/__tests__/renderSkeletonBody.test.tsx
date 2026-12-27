import React from 'react';
import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';

import type { EnemyGrunt } from '../game/types';
import { renderSkeletonBody } from '../map/units/renderSkeletonBody';

const draw = (state: 'moving' | 'attacking') =>
  render(
    <svg>
      {renderSkeletonBody({ state, hp: 15, maxHp: 60 } as EnemyGrunt, 100, 50)}
    </svg>
  ).container;

describe('renderSkeletonBody', () => {
  it('draws the moving body', () => {
    const circle = draw('moving').querySelector('circle');
    expect(circle?.getAttribute('cx')).toBe('132');
    expect(circle?.getAttribute('cy')).toBe('68');
    expect(circle?.getAttribute('r')).toBe('14');
    expect(circle?.getAttribute('fill')).toBe('#6d28d9');
  });

  it('darkens the body while attacking', () => {
    const circle = draw('attacking').querySelector('circle');
    expect(circle?.getAttribute('fill')).toBe('#4c1d95');
  });

  it('shows the label and a quarter-full HP bar', () => {
    const container = draw('moving');
    expect(container.textContent).toContain('SKELETON');
    expect(container.textContent).toContain('💀');
    const bar = container.querySelectorAll('rect')[1];
    expect(bar?.getAttribute('width')).toBe('6');
    expect(bar?.getAttribute('fill')).toBe('#a855f7');
  });
});
