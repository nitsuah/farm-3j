// Responsive play layout: the seven viewports from the layout acceptance
// criteria resolve to the intended HUD mode, the HUD renders that mode, and the
// hook follows rotation/resizes.

import React from 'react';
import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { RTSUI } from '../RTSUI';
import { usePortraitPause } from '../hooks/usePortraitPause';
import {
  getViewportMode,
  useViewportMode,
  type ViewportMode,
} from '../hooks/useViewportMode';

vi.mock('../ui/panel/SelectionPanel', () => ({
  SelectionPanel: () => <div data-testid="selection-panel" />,
}));
vi.mock('../ui/panel/CommandPanel', () => ({
  CommandPanel: () => <div data-testid="command-panel" />,
}));
vi.mock('../ui/panel/StatusPanel', () => ({
  StatusPanel: () => <div data-testid="status-panel" />,
}));

const VIEWPORTS: [number, number, ViewportMode][] = [
  [1440, 900, 'desktop'],
  [1280, 720, 'desktop'],
  [1024, 768, 'desktop'],
  [844, 390, 'narrow-landscape'],
  [740, 360, 'narrow-landscape'],
  [390, 844, 'portrait'],
  [360, 640, 'portrait'],
];

const original = { w: window.innerWidth, h: window.innerHeight };

function setViewport(width: number, height: number) {
  Object.defineProperty(window, 'innerWidth', {
    configurable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    configurable: true,
    value: height,
  });
}

afterEach(() => setViewport(original.w, original.h));

describe('getViewportMode', () => {
  it.each(VIEWPORTS)('%ix%i resolves to %s', (w, h, mode) => {
    expect(getViewportMode(w, h)).toBe(mode);
  });

  it('treats a square viewport as landscape', () => {
    expect(getViewportMode(800, 800)).toBe('narrow-landscape');
  });
});

describe('useViewportMode', () => {
  it('follows resize and orientation changes', () => {
    setViewport(1440, 900);
    const { result } = renderHook(() => useViewportMode());
    expect(result.current).toBe('desktop');

    act(() => {
      setViewport(390, 844);
      window.dispatchEvent(new Event('orientationchange'));
    });
    expect(result.current).toBe('portrait');

    act(() => {
      setViewport(844, 390);
      window.dispatchEvent(new Event('resize'));
    });
    expect(result.current).toBe('narrow-landscape');
  });
});

describe('RTSUI HUD layout', () => {
  const renderHud = (w: number, h: number) => {
    setViewport(w, h);
    return render(<RTSUI {...({} as React.ComponentProps<typeof RTSUI>)} />);
  };

  it.each(VIEWPORTS)('%ix%i renders the %s HUD', (w, h, mode) => {
    const { container, queryByRole } = renderHud(w, h);
    const hud = container.firstElementChild as HTMLElement;
    expect(hud.className).toContain(`rts-ui-${mode}`);
    // Portrait swaps the three-column grid for tabs; the others keep all
    // three panels mounted side by side.
    expect(Boolean(queryByRole('tablist'))).toBe(mode === 'portrait');
  });

  it('every HUD mode honours the bottom safe-area inset', () => {
    for (const [w, h] of [
      [1440, 900],
      [844, 390],
      [390, 844],
    ] as const) {
      const { container, unmount } = renderHud(w, h);
      const hud = container.firstElementChild as HTMLElement;
      expect(hud.style.paddingBottom).toContain('safe-area-inset-bottom');
      unmount();
    }
  });

  it('portrait tabs show one panel at a time and switch on click', () => {
    const { getByRole, getByTestId } = renderHud(390, 844);
    const panel = (id: string) => getByTestId(id).closest('[role="tabpanel"]');

    expect(panel('selection-panel')).not.toHaveAttribute('hidden');
    expect(panel('command-panel')).toHaveAttribute('hidden');
    expect(getByRole('tab', { name: 'Selection' })).toHaveAttribute(
      'aria-selected',
      'true'
    );

    fireEvent.click(getByRole('tab', { name: 'Commands' }));
    expect(panel('command-panel')).not.toHaveAttribute('hidden');
    expect(panel('selection-panel')).toHaveAttribute('hidden');
  });
});

describe('usePortraitPause', () => {
  const setup = (initial: { portrait: boolean; speed: number }) => {
    const setGameSpeed = vi.fn();
    const hook = renderHook(
      (p: { portrait: boolean; speed: number }) =>
        usePortraitPause(p.portrait, p.speed, setGameSpeed),
      { initialProps: initial }
    );
    return { setGameSpeed, ...hook };
  };

  it('does nothing in landscape', () => {
    const { setGameSpeed } = setup({ portrait: false, speed: 2 });
    expect(setGameSpeed).not.toHaveBeenCalled();
  });

  it('pauses on portrait and restores the previous speed on landscape', () => {
    const { setGameSpeed, rerender } = setup({ portrait: false, speed: 2 });
    rerender({ portrait: true, speed: 2 });
    expect(setGameSpeed).toHaveBeenLastCalledWith(0);
    rerender({ portrait: true, speed: 0 });
    rerender({ portrait: false, speed: 0 });
    expect(setGameSpeed).toHaveBeenLastCalledWith(2);
  });

  it('pushes speed back to 0 if something raises it while in portrait', () => {
    const { setGameSpeed, rerender } = setup({ portrait: true, speed: 0 });
    expect(setGameSpeed).not.toHaveBeenCalled();
    rerender({ portrait: true, speed: 1 });
    expect(setGameSpeed).toHaveBeenLastCalledWith(0);
  });

  it('leaves a game that was already paused alone after rotating back', () => {
    const { setGameSpeed, rerender } = setup({ portrait: true, speed: 0 });
    rerender({ portrait: false, speed: 0 });
    expect(setGameSpeed).not.toHaveBeenCalled();
  });
});

describe('RTSUI remount safety', () => {
  it('keeps panel DOM nodes when a resize crosses the desktop/narrow breakpoint', () => {
    setViewport(1024, 720);
    const { getByTestId } = render(
      <RTSUI {...({} as React.ComponentProps<typeof RTSUI>)} />
    );
    const before = getByTestId('command-panel');

    act(() => {
      setViewport(1023, 720);
      window.dispatchEvent(new Event('resize'));
    });
    expect(getByTestId('command-panel')).toBe(before);
  });
});
