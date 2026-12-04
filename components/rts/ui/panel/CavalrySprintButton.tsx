import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';

export const CavalrySprintButton: React.FC<
  Pick<RTSUIProps, 'selectedWorkers' | 'onCavalrySprint'>
> = ({ selectedWorkers, onCavalrySprint }) => {
  const sprintReady = selectedWorkers.some(
    w => w.unitType === 'cavalry' && w.sprintCooldown <= 0
  );
  const maxCd = Math.max(
    ...selectedWorkers
      .filter(w => w.unitType === 'cavalry')
      .map(w => w.sprintCooldown)
  );
  const anySprinting = selectedWorkers.some(
    w => w.unitType === 'cavalry' && w.sprinting
  );
  return (
    <button
      type="button"
      className={`col-span-3 rounded border py-2.5 text-xs font-semibold disabled:opacity-40 ${anySprinting ? 'border-amber-400 bg-amber-500/30 text-amber-100' : sprintReady ? 'border-amber-500/70 bg-amber-500/20 text-amber-100 hover:bg-amber-500/30' : 'border-amber-800/50 bg-amber-900/20 text-amber-600'}`}
      onClick={onCavalrySprint}
      disabled={!sprintReady || anySprinting}
      title="Sprint [S] — 2× speed for 5s; 20s cooldown; passive trample dmg while moving"
    >
      {anySprinting
        ? '🐴 Sprinting!'
        : sprintReady
          ? '🐴 Sprint [S]'
          : `🐴 Sprint ${maxCd}s`}
    </button>
  );
};
