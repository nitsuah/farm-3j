'use client';
import { useCallback, useState } from 'react';

// Combat log shown by DamageLogPanel; keeps the last fifty entries.
export function useDamageLog() {
  const [damageLog, setDamageLog] = useState<
    { source: string; amount: number; t: number }[]
  >([]);
  const [damageLogOpen, setDamageLogOpen] = useState(false);
  const addDmgLog = useCallback((source: string, amount: number) => {
    setDamageLog(prev => [
      ...prev.slice(-49),
      { source, amount, t: Date.now() },
    ]);
  }, []);

  return {
    damageLog,
    setDamageLog,
    damageLogOpen,
    setDamageLogOpen,
    addDmgLog,
  };
}
