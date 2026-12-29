import React from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { EnemyGrunt, EnemyLurker, WorkerState } from '../game/types';
import { renderGruntBody } from '../map/units/renderGruntBody';
import { renderLurkerBody } from '../map/units/renderLurkerBody';
import { renderWorkerBody } from '../map/units/renderWorkerBody';

const text = (node: React.ReactNode) =>
  render(<svg>{node}</svg>).container.textContent;

describe('unit body renderers', () => {
  it.each([
    [{ isBoss: true }, 'WAR BULL'],
    [{ isSkeleton: true }, 'SKELETON'],
    [{}, '👹'],
  ])('draws the grunt variant %o', (flags, label) => {
    const grunt = { hp: 5, maxHp: 10, ...flags } as EnemyGrunt;
    expect(text(renderGruntBody(grunt, 100, 50))).toContain(label);
  });

  it('draws claw marks only while a lurker attacks', () => {
    const lines = (state: string) =>
      render(
        <svg>
          {renderLurkerBody(
            { hp: 5, maxHp: 10, state } as EnemyLurker,
            100,
            50
          )}
        </svg>
      ).container.querySelectorAll('line').length;
    expect(lines('attacking')).toBeGreaterThan(lines('moving'));
  });

  it.each([
    ['cavalry', '⚔️'],
    ['trebuchet', 'TREBUCHET'],
    ['hero', 'BARNABAS'],
  ])('draws the %s body', (unitType, label) => {
    const worker = { unitType, state: 'idle' } as WorkerState;
    expect(text(renderWorkerBody(worker, 100, 50))).toContain(label);
  });
});
