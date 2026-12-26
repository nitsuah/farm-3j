import React from 'react';
import { act, render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { usePanZoom } from '../hooks/usePanZoom';

function MapStub() {
  const { svgRef, camera, zoom } = usePanZoom();
  return (
    <svg ref={svgRef} data-x={camera.x} data-y={camera.y} data-zoom={zoom} />
  );
}

function setup() {
  const { container } = render(<MapStub />);
  const svg = container.querySelector('svg') as SVGSVGElement;
  const touch = (type: string, ...points: [number, number][]) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    const touches = points.map(([clientX, clientY]) => ({ clientX, clientY }));
    Object.defineProperty(event, 'touches', { value: touches });
    act(() => {
      svg.dispatchEvent(event);
    });
    return event;
  };
  const view = () => ({
    x: Number(svg.dataset.x),
    y: Number(svg.dataset.y),
    zoom: Number(svg.dataset.zoom),
  });
  return { touch, view };
}

describe('touch pan and pinch zoom', () => {
  it('pans with one finger and swallows the click', () => {
    const { touch, view } = setup();
    touch('touchstart', [10, 10]);
    touch('touchmove', [50, 40]);
    expect(view()).toEqual({ x: 40, y: 30, zoom: 1 });
    expect(touch('touchend').defaultPrevented).toBe(true);
  });

  it('leaves a tap alone', () => {
    const { touch, view } = setup();
    touch('touchstart', [10, 10]);
    touch('touchmove', [13, 12]);
    expect(view()).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(touch('touchend').defaultPrevented).toBe(false);
  });

  it('zooms with two fingers and does not jump when one lifts', () => {
    const { touch, view } = setup();
    touch('touchstart', [-50, 0], [50, 0]);
    touch('touchmove', [-60, 0], [60, 0]);
    expect(view().zoom).toBeCloseTo(1.2);
    expect(touch('touchend', [60, 0]).defaultPrevented).toBe(true);
    const before = view();
    touch('touchmove', [61, 0]);
    expect(view().x - before.x).toBeCloseTo(1);
    expect(view().zoom).toBeCloseTo(1.2);
  });
});
