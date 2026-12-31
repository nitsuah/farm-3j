import { useCallback, useEffect, useRef, useState } from 'react';

import {
  GRID_SIZE,
  TILE_SIZE,
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP,
} from '../game/constants';

// How far the camera must move so the map point under (x, y) stays there when
// zoom changes by ratio. rect is the transformed map, so its centre already
// includes the camera translate.
function zoomShift(rect: DOMRect, x: number, y: number, ratio: number) {
  return {
    x: (x - rect.left - rect.width / 2) * (1 - ratio),
    y: (y - rect.top - rect.height / 2) * (1 - ratio),
  };
}

// Pan, zoom, and screen-shake state + input handlers extracted from RTSMap.
// Owns the SVG ref so the scroll-wheel effect can read getBoundingClientRect.
export function usePanZoom() {
  const [zoom, setZoom] = useState(1);
  const [camera, setCamera] = useState({ x: 0, y: 0 });
  const [screenShake, setScreenShake] = useState(0);
  const screenShakeTimerRef = useRef<number | null>(null);
  const triggerShake = useCallback((magnitude = 1) => {
    setScreenShake(magnitude);
    if (screenShakeTimerRef.current) clearTimeout(screenShakeTimerRef.current);
    screenShakeTimerRef.current = window.setTimeout(
      () => setScreenShake(0),
      350
    );
  }, []);
  const triggerShakeRef = useRef(triggerShake);
  useEffect(() => {
    triggerShakeRef.current = triggerShake;
  }, [triggerShake]);
  const svgRef = useRef<SVGSVGElement>(null);

  // Scroll-wheel zoom anchored to cursor position
  useEffect(() => {
    const svgEl = svgRef.current;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY < 0 ? ZOOM_STEP : -ZOOM_STEP;
      setZoom(prev => {
        const next = Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, prev + delta));
        if (!svgEl) return next;
        const rect = svgEl.getBoundingClientRect();
        const shift = zoomShift(rect, e.clientX, e.clientY, next / prev);
        setCamera(c => ({ x: c.x + shift.x, y: c.y + shift.y }));
        return next;
      });
    };

    const onKeyFull = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return;
      if (e.key === '=' || e.key === '+') {
        setZoom(prev => {
          const next = Math.min(ZOOM_MAX, prev + ZOOM_STEP);
          return next;
        });
      }
      if (e.key === '-' || e.key === '_') {
        setZoom(prev => {
          const next = Math.max(ZOOM_MIN, prev - ZOOM_STEP);
          return next;
        });
      }
    };

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyFull);
    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyFull);
    };
  }, []);

  const zoomRef = useRef(zoom);
  useEffect(() => {
    zoomRef.current = zoom;
  }, [zoom]);

  // Touch: one finger drags the map, two fingers pinch to zoom, a tap on
  // anything that is not a [data-tap-select] target issues the right-click order,
  // and holding a finger still on open ground then dragging boxes units.
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;
    const DRAG_SLOP = 8; // px a finger may wander and still count as a tap
    const HOLD_MS = 350; // held still this long, a finger starts a box
    let last: { x: number; y: number; dist: number } | null = null;
    let gestured = false;
    let longPressed = false; // the browser already sent its own contextmenu
    let holdTimer = 0;
    let boxing = false; // a held finger is drawing a selection box

    // A panned or zoomed-out map leaves black around it, which belongs to the
    // screen behind the map; a finger there drives the camera too.
    const screen = (svgEl.parentElement?.parentElement ?? svgEl) as HTMLElement;
    const onMap = (target: EventTarget | null) =>
      target === screen || svgEl.contains(target as Node);

    // Only touches that began on the map count: a finger resting on the HUD is
    // in e.touches too. (e.targetTouches would split a pinch across SVG nodes.)
    const mapIds = new Set<number>();
    const mapTouches = (list: TouchList) =>
      Array.from(list).filter(t => mapIds.has(t.identifier));
    const read = (t: Touch[]) => {
      const a = t[0] as Touch;
      const b = t[1] ?? a;
      return {
        x: (a.clientX + b.clientX) / 2,
        y: (a.clientY + b.clientY) / 2,
        dist: Math.hypot(b.clientX - a.clientX, b.clientY - a.clientY),
      };
    };
    // The box reuses the mouse drag-select handlers on the map.
    const mouse = (type: string, at: { x: number; y: number }) =>
      svgEl.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          clientX: at.x,
          clientY: at.y,
          button: 0,
        })
      );
    const stopHold = () => window.clearTimeout(holdTimer);
    const startHold = (e: TouchEvent) => {
      const target = e.changedTouches[0]?.target ?? e.target;
      if (!(target instanceof Element) || !svgEl.contains(target)) return;
      if (svgEl.dataset.building || target.closest('[data-tap-select]')) return;
      holdTimer = window.setTimeout(() => {
        if (!last) return;
        boxing = true;
        navigator.vibrate?.(15);
        mouse('mousedown', last);
      }, HOLD_MS);
    };
    // A change in finger count restarts tracking so the map does not jump.
    const onStart = (e: TouchEvent) => {
      const began = Array.from(e.changedTouches).filter(t =>
        onMap(t.target ?? e.target)
      );
      if (began.length === 0) return;
      for (const t of began) mapIds.add(t.identifier);
      const active = mapTouches(e.touches);
      gestured = active.length > 1;
      stopHold();
      // A second finger turns a box into a pinch; mouseout drops the box.
      if (boxing) mouse('mouseout', read(active));
      boxing = false;
      if (active.length === 1) {
        longPressed = false;
        startHold(e);
      }
      last = read(active);
    };
    const onMove = (e: TouchEvent) => {
      // HUD scrolling also bubbles through here and must be left alone.
      const ours = Array.from(e.changedTouches).some(t =>
        mapIds.has(t.identifier)
      );
      if (!last || !ours) return;
      e.preventDefault();
      const now = read(mapTouches(e.touches));
      const dx = now.x - last.x;
      const dy = now.y - last.y;
      if (boxing) {
        last = now;
        mouse('mousemove', now);
        return;
      }
      if (!gestured && Math.hypot(dx, dy) < DRAG_SLOP) return;
      gestured = true;
      stopHold();
      const prev = zoomRef.current;
      const next =
        last.dist > 0
          ? Math.max(
              ZOOM_MIN,
              Math.min(ZOOM_MAX, (prev * now.dist) / last.dist)
            )
          : prev;
      zoomRef.current = next;
      setZoom(next);
      // Scale about where the fingers were; dx/dy moves them to where they are.
      const rect = svgEl.getBoundingClientRect();
      const shift = zoomShift(rect, last.x, last.y, next / prev);
      const limit = GRID_SIZE * TILE_SIZE;
      setCamera(c => ({
        x: Math.max(-limit, Math.min(limit, c.x + dx + shift.x)),
        y: Math.max(-limit, Math.min(limit, c.y + dy + shift.y)),
      }));
      last = now;
    };
    const onEnd = (e: TouchEvent) => {
      const ours = Array.from(e.changedTouches).some(t =>
        mapIds.has(t.identifier)
      );
      if (!ours) return;
      // Cancelling the end of a gesture stops the browser sending a click.
      if (gestured && e.cancelable) e.preventDefault();
      for (const t of Array.from(e.changedTouches)) mapIds.delete(t.identifier);
      const active = mapTouches(e.touches);
      last = active.length > 0 ? read(active) : null;
      stopHold();
      if (boxing) {
        boxing = false;
        if (e.cancelable) e.preventDefault(); // neither a click nor an order
        const t = e.changedTouches[0];
        // A mouse can start build mode mid-box; that release must not build.
        if (t && e.type === 'touchend' && !svgEl.dataset.building)
          mouse('mouseup', { x: t.clientX, y: t.clientY });
        else mouse('mouseout', { x: 0, y: 0 });
        return;
      }
      if (e.type !== 'touchend' || gestured || longPressed || last) return;
      orderAt(e);
    };
    // There is no right button on a touch screen: a tap stands in for it.
    const orderAt = (e: TouchEvent) => {
      const t = e.changedTouches[0];
      const target = t?.target;
      if (!t || !(target instanceof Element) || !svgEl.contains(target)) return;
      if (svgEl.dataset.building) return;
      // A chicken takes the tap itself, to show its hunger.
      if (target.closest('[data-tap-select], [data-animal]')) return;
      if (e.cancelable) e.preventDefault(); // no compatibility mouse events
      target.dispatchEvent(
        new MouseEvent('contextmenu', {
          bubbles: true,
          cancelable: true,
          clientX: t.clientX,
          clientY: t.clientY,
        })
      );
    };
    // The browser's long-press contextmenu keeps its right-click meaning on
    // units and buildings; on open ground it would fight the selection box.
    const onContextMenu = (e: Event) => {
      if (!e.isTrusted || mapIds.size === 0) return;
      const onTarget =
        e.target instanceof Element && e.target.closest('[data-tap-select]');
      if (onTarget || svgEl.dataset.building) {
        longPressed = true;
        return;
      }
      e.preventDefault();
      e.stopPropagation();
    };

    screen.addEventListener('touchstart', onStart, { passive: true });
    screen.addEventListener('touchmove', onMove, { passive: false });
    screen.addEventListener('touchend', onEnd, { passive: false });
    screen.addEventListener('touchcancel', onEnd);
    svgEl.addEventListener('contextmenu', onContextMenu);
    return () => {
      stopHold();
      screen.removeEventListener('touchstart', onStart);
      screen.removeEventListener('touchmove', onMove);
      screen.removeEventListener('touchend', onEnd);
      screen.removeEventListener('touchcancel', onEnd);
      svgEl.removeEventListener('contextmenu', onContextMenu);
    };
  }, []);

  // Smooth WASD/Arrow camera pan using held-key tracking + RAF
  useEffect(() => {
    const bounds = {
      minX: -(GRID_SIZE * TILE_SIZE),
      maxX: GRID_SIZE * TILE_SIZE,
      minY: -200,
      maxY: GRID_SIZE * TILE_SIZE,
    };
    const PAN_SPEED = 480; // px/sec
    const held = new Set<string>();
    let rafId = 0;
    let last = 0;

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      if (held.size > 0) {
        const up = held.has('ArrowUp') || held.has('w') || held.has('W');
        const down = held.has('ArrowDown') || held.has('s') || held.has('S');
        const left = held.has('ArrowLeft') || held.has('a') || held.has('A');
        const right = held.has('ArrowRight') || held.has('d') || held.has('D');
        const dx = (left ? 1 : 0) - (right ? 1 : 0);
        const dy = (up ? 1 : 0) - (down ? 1 : 0);
        if (dx !== 0 || dy !== 0) {
          setCamera(c => ({
            x: Math.max(
              bounds.minX,
              Math.min(bounds.maxX, c.x + dx * PAN_SPEED * dt)
            ),
            y: Math.max(
              bounds.minY,
              Math.min(bounds.maxY, c.y + dy * PAN_SPEED * dt)
            ),
          }));
        }
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(t => {
      last = t;
      rafId = requestAnimationFrame(tick);
    });

    const onKeyDown = (e: KeyboardEvent) => {
      const panKeys = [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'w',
        'W',
        'a',
        'A',
        's',
        'S',
        'd',
        'D',
      ];
      if (!panKeys.includes(e.key)) return;
      if (
        (e.target as HTMLElement).tagName === 'INPUT' ||
        (e.target as HTMLElement).tagName === 'TEXTAREA'
      )
        return;
      e.preventDefault();
      held.add(e.key);
    };
    const onKeyUp = (e: KeyboardEvent) => held.delete(e.key);
    const onBlur = () => held.clear();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, []);

  // Mouse edge-scroll — pan when cursor is within EDGE_ZONE px of viewport edge
  useEffect(() => {
    const EDGE_ZONE = 48;
    const PAN_SPEED = 400;
    const bounds = {
      minX: -(GRID_SIZE * TILE_SIZE),
      maxX: GRID_SIZE * TILE_SIZE,
      minY: -200,
      maxY: GRID_SIZE * TILE_SIZE,
    };
    let mx = -1,
      my = -1,
      rafId = 0,
      last = 0;

    // A tap also sends a mousemove, which would leave the "cursor" parked at an
    // edge and scroll the map until the next touch.
    let touchedAt = -Infinity;
    const onTouch = () => {
      touchedAt = Date.now();
      mx = -1;
    };

    const onMouseMove = (e: MouseEvent) => {
      if (Date.now() - touchedAt < 1000) return;
      mx = e.clientX;
      my = e.clientY;
    };

    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      let dx = 0,
        dy = 0;
      if (mx >= 0) {
        if (mx < EDGE_ZONE) dx = 1;
        else if (mx > vw - EDGE_ZONE) dx = -1;
        if (my < EDGE_ZONE) dy = 1;
        else if (my > vh - EDGE_ZONE) dy = -1;
      }
      if (dx !== 0 || dy !== 0) {
        setCamera(c => ({
          x: Math.max(
            bounds.minX,
            Math.min(bounds.maxX, c.x + dx * PAN_SPEED * dt)
          ),
          y: Math.max(
            bounds.minY,
            Math.min(bounds.maxY, c.y + dy * PAN_SPEED * dt)
          ),
        }));
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(t => {
      last = t;
      rafId = requestAnimationFrame(tick);
    });

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('touchstart', onTouch, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('touchend', onTouch, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchstart', onTouch);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('touchend', onTouch);
    };
  }, []);

  return {
    svgRef,
    zoom,
    setZoom,
    camera,
    setCamera,
    screenShake,
    triggerShake,
    triggerShakeRef,
  };
}
