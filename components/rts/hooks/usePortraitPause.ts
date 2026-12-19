import { useEffect, useRef } from 'react';

/**
 * Pauses the simulation (gameSpeed 0) while the device is in portrait and
 * restores the previous speed once it is back in landscape. Anything that
 * raises the speed while portrait (e.g. a hotkey) is pushed back to 0.
 */
export function usePortraitPause(
  isPortrait: boolean,
  gameSpeed: number,
  setGameSpeed: (speed: number) => void
): void {
  const pausedRef = useRef(false);
  const speedBeforeRef = useRef(0);

  useEffect(() => {
    if (isPortrait) {
      if (gameSpeed !== 0) {
        if (!pausedRef.current) {
          speedBeforeRef.current = gameSpeed;
          pausedRef.current = true;
        }
        setGameSpeed(0);
      }
    } else if (pausedRef.current) {
      pausedRef.current = false;
      setGameSpeed(speedBeforeRef.current);
    }
  }, [isPortrait, gameSpeed, setGameSpeed]);
}
