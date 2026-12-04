import { useEffect } from 'react';

export function useSecondCountdown(
  active: boolean,
  setValue: (updater: (prev: number) => number) => void
): void {
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setValue(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [active, setValue]);
}
