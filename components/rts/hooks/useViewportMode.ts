import { useEffect, useState } from 'react';

export type ViewportMode = 'desktop' | 'narrow-landscape' | 'portrait';

/** Width at which the landscape HUD switches from the compact to the full layout. */
export const DESKTOP_MIN_WIDTH = 1024;

/**
 * Single source of truth for the responsive play layout.
 * - portrait: taller than wide (the play screen asks the player to rotate)
 * - narrow-landscape: landscape below DESKTOP_MIN_WIDTH (compact HUD)
 * - desktop: everything else
 */
export function getViewportMode(width: number, height: number): ViewportMode {
  if (height > width) return 'portrait';
  return width < DESKTOP_MIN_WIDTH ? 'narrow-landscape' : 'desktop';
}

export function useViewportMode(): ViewportMode {
  const [mode, setMode] = useState<ViewportMode>('desktop');

  useEffect(() => {
    const update = () =>
      setMode(getViewportMode(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
    };
  }, []);

  return mode;
}
