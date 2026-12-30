import React from 'react';
import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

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
  // Like the browser, the rect follows the map's translate() scale(): it is
  // centred on the layout centre plus the camera. jsdom would report zeros.
  const layout = { x: 0, y: 0 };
  svg.getBoundingClientRect = () => {
    const { x, y, zoom } = view();
    const w = 844 * zoom;
    const h = 390 * zoom;
    return new DOMRect(layout.x + x - w / 2, layout.y + y - h / 2, w, h);
  };
  // The map point (in unzoomed px from the map centre) under a screen point.
  const under = (sx: number, sy: number) => {
    const { x, y, zoom } = view();
    return { x: (sx - layout.x - x) / zoom, y: (sy - layout.y - y) / zoom };
  };
  const wheel = (clientX: number, clientY: number, deltaY: number) => {
    act(() => {
      window.dispatchEvent(
        new WheelEvent('wheel', { clientX, clientY, deltaY, cancelable: true })
      );
    });
  };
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
  return { touch, view, resting, layout, under, wheel };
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

  it('leaves a swipe on a HUD control to the browser', () => {
    const { container } = render(
      <div>
        <div>
          <MapStub />
        </div>
        <button type="button">HUD</button>
      </div>
    );
    const svg = container.querySelector('svg') as SVGSVGElement;
    const button = container.querySelector('button') as HTMLButtonElement;
    const send = (type: string, clientX: number) => {
      const finger = { identifier: 1, clientX, clientY: 0, target: button };
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'touches', { value: [finger] });
      Object.defineProperty(event, 'changedTouches', { value: [finger] });
      act(() => {
        button.dispatchEvent(event);
      });
      return event;
    };
    send('touchstart', 10);
    expect(send('touchmove', 80).defaultPrevented).toBe(false);
    expect(svg.dataset.x).toBe('0');
  });

  it('counts the midpoint movement once while pinching', () => {
    const { touch, view, layout } = setup();
    // An 844x390 map, so its centre is (422, 195).
    Object.assign(layout, { x: 422, y: 195 });
    touch('touchstart', [372, 195], [472, 195]);
    touch('touchmove', [382, 195], [582, 195]);
    expect(view()).toEqual({ x: 60, y: 0, zoom: 2 });
  });
});

describe('zoom anchor on a panned map', () => {
  const panned = () => {
    const map = setup();
    Object.assign(map.layout, { x: 422, y: 195 });
    map.touch('touchstart', [100, 100]);
    map.touch('touchmove', [220, 40]);
    map.touch('touchend');
    expect(map.view()).toEqual({ x: 120, y: -60, zoom: 1 });
    return map;
  };

  it.each([
    ['in', -100],
    ['out', 100],
  ])('keeps the point under the cursor when wheeling %s', (_, deltaY) => {
    const { view, under, wheel } = panned();
    const before = under(600, 300);
    wheel(600, 300, deltaY);
    wheel(600, 300, deltaY);
    expect(view().zoom).not.toBe(1);
    expect(under(600, 300).x).toBeCloseTo(before.x);
    expect(under(600, 300).y).toBeCloseTo(before.y);
  });

  it('keeps the point between the fingers when pinching', () => {
    const { view, under, touch } = panned();
    const before = under(500, 200);
    touch('touchstart', [450, 200], [550, 200]);
    touch('touchmove', [425, 200], [575, 200]);
    touch('touchmove', [400, 200], [600, 200]);
    expect(view().zoom).toBeCloseTo(2);
    expect(under(500, 200).x).toBeCloseTo(before.x);
    expect(under(500, 200).y).toBeCloseTo(before.y);
  });
});

describe('tap to order', () => {
  const orders = (svg: SVGSVGElement) => {
    const seen: string[] = [];
    svg.addEventListener('contextmenu', e =>
      seen.push((e.target as Element).id)
    );
    return seen;
  };
  const tap = (target: Element, building = false) => {
    const svg = target.closest('svg') as SVGSVGElement;
    if (building) svg.dataset.building = 'true';
    const finger = { identifier: 1, clientX: 30, clientY: 40, target };
    const send = (type: string, down: unknown[]) => {
      const event = new Event(type, { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'touches', { value: down });
      Object.defineProperty(event, 'changedTouches', { value: [finger] });
      act(() => {
        target.dispatchEvent(event);
      });
      return event;
    };
    send('touchstart', [finger]);
    return send('touchend', []);
  };
  const map = () => {
    const { container } = render(<MapStub />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    svg.innerHTML =
      '<polygon id="ground"/><g data-tap-select=""><circle id="unit"/></g>';
    return svg;
  };

  it('right-clicks what was tapped', () => {
    const svg = map();
    const seen = orders(svg);
    expect(tap(svg.querySelector('#ground')!).defaultPrevented).toBe(true);
    expect(seen).toEqual(['ground']);
  });

  it('leaves a tap on a selectable target to its click handler', () => {
    const svg = map();
    const seen = orders(svg);
    expect(tap(svg.querySelector('#unit')!).defaultPrevented).toBe(false);
    expect(seen).toEqual([]);
  });

  it('leaves taps alone while placing a building', () => {
    const svg = map();
    const seen = orders(svg);
    expect(tap(svg.querySelector('#ground')!, true).defaultPrevented).toBe(
      false
    );
    expect(seen).toEqual([]);
  });
});

describe('hold to box select', () => {
  const held = () => {
    vi.useFakeTimers();
    const map = setup();
    const seen: string[] = [];
    const svg = document.querySelector('svg') as SVGSVGElement;
    for (const type of ['mousedown', 'mousemove', 'mouseup', 'mouseout'])
      svg.addEventListener(type, () => seen.push(type));
    const start = () => {
      const finger = { identifier: 0, clientX: 10, clientY: 10, target: svg };
      const event = new Event('touchstart', { bubbles: true });
      Object.defineProperty(event, 'touches', { value: [finger] });
      Object.defineProperty(event, 'changedTouches', { value: [finger] });
      act(() => {
        svg.dispatchEvent(event);
        vi.advanceTimersByTime(400);
      });
    };
    start();
    return { ...map, seen };
  };
  afterEach(() => {
    vi.useRealTimers();
  });

  it('draws a box instead of panning', () => {
    const { touch, view, seen } = held();
    touch('touchmove', [90, 70]);
    expect(touch('touchend').defaultPrevented).toBe(true);
    expect(seen).toEqual(['mousedown', 'mousemove', 'mouseup']);
    expect(view()).toEqual({ x: 0, y: 0, zoom: 1 });
  });

  it('does not release a box into build mode', () => {
    const { touch, seen } = held();
    touch('touchmove', [90, 70]);
    document.querySelector('svg')!.dataset.building = 'true';
    touch('touchend');
    expect(seen).toEqual(['mousedown', 'mousemove', 'mouseout']);
  });

  it('drops the box when a second finger starts a pinch', () => {
    const { touch, view, seen } = held();
    touch('touchstart', [10, 10], [110, 10]);
    touch('touchmove', [0, 10], [120, 10]);
    expect(seen).toEqual(['mousedown', 'mouseout']);
    expect(view().zoom).toBeCloseTo(1.2);
  });
});
