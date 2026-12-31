import React from 'react';

type AnimalHungerBarProps = {
  /** 0 is fed, 100 is starving (lib/farm/gameLogic.ts). */
  hunger: number;
};

// Fills and turns red as the animal gets hungrier.
export const AnimalHungerBar: React.FC<AnimalHungerBarProps> = ({ hunger }) => {
  const pct = Math.round(Math.min(Math.max(hunger, 0), 100));
  // Food left (100 - hunger): 71-100 green, 31-70 yellow, 0-30 red.
  const color =
    pct < 30 ? 'bg-green-500' : pct < 70 ? 'bg-yellow-500' : 'bg-red-500';
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded bg-black/40"
      role="meter"
      aria-label="Hunger"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      title={`Hunger: ${pct}%`}
    >
      <div className={`h-full ${color}`} style={{ width: `${pct}%` }} />
    </div>
  );
};
