'use client';
import { useEffect } from 'react';

import type React from 'react';

export function useSaveOnUnload(
  doSave: () => void,
  gameOverRef: React.RefObject<'victory' | 'defeat' | null>
) {
  // Save on tab close
  useEffect(() => {
    const handler = () => {
      if (!gameOverRef.current) doSave();
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [doSave]);
}
