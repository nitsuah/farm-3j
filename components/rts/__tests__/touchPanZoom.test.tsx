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

type Finger = { clientX: number; clientY: number; identifier: number };

function setup() {
  const { container } = render(<MapStub />);
  const svg = container.querySelector('svg') as SVGSVGElement;
  // points are [x, y, identifier]: the fingers on the map after the event.
  // resting is a finger that started on the HUD, so the map never sees it start.
  const resting: Finger[] = [];
  let down: Finger[] = [];
  const touch = (type: string, ...points: [number, number, number?][]) => {
    const event = new Event(type, { bubbles: true, cancelable: true });
    const now = points.map(([clientX, clientY, id], i) => ({
      clientX,
      clientY,
      identifier: id ?? i,
    }));
    const missing = (from: Finger[], list: Finger[]) =>
      from.filter(f => !list.some(l => l.identifier === f.identifier));
    const changed =
      type === 'touchstart'
        ? missing(now, down)
        : type === 'touchend'
          ? missing(down, now)
          : now;
    down = now;
    Object.defineProperty(event, 'touches', { value: [...resting, ...now] });
    Object.defineProperty(event, 'changedTouches', { value: changed });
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
  return { touch, view, resting, svg };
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
    expect(touch('touchend', [60, 0, 1]).defaultPrevented).toBe(true);
    const before = view();
    touch('touchmove', [61, 0, 1]);
    expect(view().x - before.x).toBeCloseTo(1);
    expect(view().zoom).toBeCloseTo(1.2);
  });

  it('keeps a tap a tap while a finger rests on the HUD', () => {
    const { touch, view, resting } = setup();
    resting.push({ clientX: 300, clientY: 300, identifier: 9 });
    touch('touchstart', [10, 10]);
    touch('touchmove', [13, 12]);
    expect(view()).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(touch('touchend').defaultPrevented).toBe(false);
  });

  it('pans without zooming while a finger rests on the HUD', () => {
    const { touch, view, resting } = setup();
    resting.push({ clientX: 300, clientY: 300, identifier: 9 });
    touch('touchstart', [10, 10]);
    touch('touchmove', [50, 40]);
    expect(view()).toEqual({ x: 40, y: 30, zoom: 1 });
    expect(touch('touchend').defaultPrevented).toBe(true);
  });

  it('counts the midpoint movement once while pinching', () => {
    const { touch, view, svg } = setup();
    // An 844x390 map, so its centre is (422, 195).
    svg.getBoundingClientRect = () => new DOMRect(0, 0, 844, 390);
    touch('touchstart', [372, 195], [472, 195]);
    touch('touchmove', [382, 195], [582, 195]);
    expect(view()).toEqual({ x: 60, y: 0, zoom: 2 });
  });
});
