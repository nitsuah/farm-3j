import { fireEvent, render } from '@testing-library/react';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { GRID_SIZE } from '../game/constants';
import { INITIAL_TILES } from '../game/map';
import { TerrainLayer } from '../map/TerrainLayer';

const props = (
  overrides: Partial<React.ComponentProps<typeof TerrainLayer>> = {}
): React.ComponentProps<typeof TerrainLayer> => ({
  addFloatingText: vi.fn(),
  anySelected: false,
  attackMoveMode: false,
  attackMoveModeRef: { current: false },
  buildMode: null,
  capturedShrines: new Set(),
  commandMove: vi.fn(),
  commandQueueMove: vi.fn(),
  lootCrates: [],
  patrolMode: false,
  patrolModeRef: { current: false },
  selectedType: null,
  setAttackMoveMode: vi.fn(),
  setPatrolMode: vi.fn(),
  setRallyPoint: vi.fn(),
  setShrineCapturing: vi.fn(),
  setWorkers: vi.fn(),
  tiles: INITIAL_TILES,
  workers: [],
  ...overrides,
});

const svg = (p: React.ComponentProps<typeof TerrainLayer>) => (
  <svg>
    <TerrainLayer {...p} />
  </svg>
);

describe('TerrainLayer', () => {
  // The tiles are memoised, so the handler must not keep the first render's props.
  it('orders with the latest props after the tiles skip a re-render', () => {
    const first = props();
    const { container, rerender } = render(svg(first));
    const tile = () => container.querySelector('polygon')!;
    expect(container.querySelectorAll('polygon')).toHaveLength(GRID_SIZE ** 2);

    fireEvent.contextMenu(tile());
    expect(first.commandMove).not.toHaveBeenCalled();

    const next = props({ anySelected: true });
    rerender(svg(next));
    expect(tile().style.cursor).toBe('pointer');
    fireEvent.contextMenu(tile());
    expect(next.commandMove).toHaveBeenCalledWith(0, 0);

    // Same cursor and tiles: only the callback changes.
    const last = props({ anySelected: true });
    rerender(svg(last));
    fireEvent.contextMenu(tile());
    expect(last.commandMove).toHaveBeenCalledWith(0, 0);
    expect(next.commandMove).toHaveBeenCalledTimes(1);
  });
});
