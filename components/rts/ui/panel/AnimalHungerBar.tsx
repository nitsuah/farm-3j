import React from 'react';

type AnimalHungerBarProps = {
  hunger: number;
};

export const AnimalHungerBar: React.FC<AnimalHungerBarProps> = ({ hunger }) => {
  const percentage = Math.min(Math.max(hunger, 0), 100);
  let bgClass: string;
  if (percentage <= 33) {
    bgClass = 'low';
  } else if (percentage <= 66) {
    bgClass = 'mid';
  } else {
    bgClass = 'high';
  }
  return (
    <div
      className={`w-[calc(100% * ${percentage}%)] bg-[${bgClass}]`}
      title={`Hunger: ${percentage}%`}
    />
  );
};