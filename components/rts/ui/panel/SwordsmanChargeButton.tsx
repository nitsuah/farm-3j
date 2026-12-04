import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';

export const SwordsmanChargeButton: React.FC<
  Pick<RTSUIProps, 'selectedWorkers' | 'onSwordsmanCharge'>
> = ({ selectedWorkers, onSwordsmanCharge }) => {
  const chargeReady = selectedWorkers.some(
    w => w.unitType === 'swordsman' && w.chargeCooldown <= 0
  );
  const maxCd = Math.max(
    ...selectedWorkers
      .filter(w => w.unitType === 'swordsman')
      .map(w => w.chargeCooldown)
  );
  return (
    <button
      type="button"
      className={`col-span-3 rounded border py-2.5 text-xs font-semibold disabled:opacity-40 ${chargeReady ? 'border-red-400 bg-red-500/20 text-red-100 hover:bg-red-500/30' : 'border-red-800/50 bg-red-900/20 text-red-600'}`}
      onClick={onSwordsmanCharge}
      disabled={!chargeReady}
      title="Charge [C] — instant 2× damage to nearest grunt; 12s cooldown"
    >
      {chargeReady ? '⚡ Charge [C]' : `⚡ Charge ${maxCd}s`}
    </button>
  );
};
