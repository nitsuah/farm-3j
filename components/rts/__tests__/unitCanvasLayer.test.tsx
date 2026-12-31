import React, { createRef } from 'react';
import { render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { MapRenderer } from '../map/MapRenderer';
import { UnitCanvasLayer } from '../map/UnitCanvasLayer';

vi.mock('../map/AnimalsLayer', () => ({ AnimalsLayer: () => null }));
vi.mock('../map/BuildingsLayer', () => ({ BuildingsLayer: () => null }));
vi.mock('../map/EffectsLayer', () => ({ EffectsLayer: () => null }));
vi.mock('../map/EnemyBaseLayer', () => ({ EnemyBaseLayer: () => null }));
vi.mock('../map/EnemyEliteLayer', () => ({ EnemyEliteLayer: () => null }));
vi.mock('../map/EnemyGruntsLayer', () => ({ EnemyGruntsLayer: () => null }));
vi.mock('../map/EnemySiegeCastersLayer', () => ({
  EnemySiegeCastersLayer: () => null,
}));
vi.mock('../map/NeutralLayer', () => ({ NeutralLayer: () => null }));
vi.mock('../map/OverlayRingsLayer', () => ({ OverlayRingsLayer: () => null }));
vi.mock('../map/PlayerBarnLayer', () => ({ PlayerBarnLayer: () => null }));
vi.mock('../map/ResourceNodesLayer', () => ({
  ResourceNodesLayer: () => null,
}));
vi.mock('../map/TerrainLayer', () => ({ TerrainLayer: () => null }));
vi.mock('../map/WorkersLayer', () => ({ WorkersLayer: () => null }));

const props = {
  svgRef: { current: null },
  viewBoxW: 3400,
  viewBoxH: 1800,
  camera: { x: 0, y: 0 },
  zoom: 1,
} as unknown as React.ComponentProps<typeof MapRenderer>;

afterEach(() => vi.unstubAllGlobals());

describe('UnitCanvasLayer', () => {
  it('adds a canvas the size of the map viewBox', () => {
    vi.stubGlobal('OffscreenCanvas', class {});
    const { container } = render(<MapRenderer {...props} />);
    const canvas = container.querySelector('canvas');
    expect(canvas?.getAttribute('width')).toBe('3400');
    expect(canvas?.getAttribute('height')).toBe('1800');
  });

  it('forwards its ref', () => {
    vi.stubGlobal('OffscreenCanvas', class {});
    const ref = createRef<HTMLCanvasElement>();
    render(
      <svg>
        <UnitCanvasLayer ref={ref} width={10} height={10} />
      </svg>
    );
    expect(ref.current?.tagName.toLowerCase()).toBe('canvas');
  });

  it('adds nothing without OffscreenCanvas', () => {
    vi.stubGlobal('OffscreenCanvas', undefined);
    const { container } = render(<MapRenderer {...props} />);
    expect(container.querySelector('canvas')).toBeNull();
  });
});
