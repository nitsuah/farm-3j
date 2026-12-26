import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderLurkerTorso } from '../map/units/renderLurkerTorso';

const draw = (isAttacking: boolean) =>
  render(<svg>{renderLurkerTorso(100, 60, isAttacking)}</svg>).container;

describe('renderLurkerTorso', () => {
  it('draws the shadow, body, capes and eyes around the centre', () => {
    const c = draw(false);
    expect(c.querySelectorAll('ellipse')).toHaveLength(2);
    expect(c.querySelectorAll('path')).toHaveLength(2);
    expect(c.querySelectorAll('circle')).toHaveLength(2);
    expect(c.querySelector('ellipse')?.getAttribute('cy')).toBe('68');
  });

  it('brightens the body while attacking', () => {
    const body = draw(true).querySelectorAll('ellipse')[1];
    expect(body?.getAttribute('fill')).toBe('#0f766e');
  });
});
