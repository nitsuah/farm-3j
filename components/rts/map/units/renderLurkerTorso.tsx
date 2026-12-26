import React from 'react';

/** Night Lurker shadow, body, wing-capes and eyes, centred on (cx, cy). */
export function renderLurkerTorso(
  cx: number,
  cy: number,
  isAttacking: boolean
) {
  return (
    <>
      {/* Shadow */}
      <ellipse cx={cx} cy={cy + 8} rx={14} ry={5} fill="#000" opacity={0.25} />
      {/* Body — sleek dark teal teardrop */}
      <ellipse
        cx={cx}
        cy={cy}
        rx={11}
        ry={14}
        fill={isAttacking ? '#0f766e' : '#115e59'}
        stroke="#042f2e"
        strokeWidth={2}
      />
      {/* Wing-cape left */}
      <path
        d={`M${cx - 8},${cy - 2} Q${cx - 22},${cy - 12} ${cx - 16},${cy + 10}`}
        fill="#134e4a"
        stroke="#042f2e"
        strokeWidth={1.5}
      />
      {/* Wing-cape right */}
      <path
        d={`M${cx + 8},${cy - 2} Q${cx + 22},${cy - 12} ${cx + 16},${cy + 10}`}
        fill="#134e4a"
        stroke="#042f2e"
        strokeWidth={1.5}
      />
      {/* Glowing teal eyes */}
      <circle cx={cx - 4} cy={cy - 4} r={3} fill="#2dd4bf" opacity={0.9} />
      <circle cx={cx + 4} cy={cy - 4} r={3} fill="#2dd4bf" opacity={0.9} />
    </>
  );
}
