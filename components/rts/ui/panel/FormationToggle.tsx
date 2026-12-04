import React from 'react';

import type { RTSUIProps } from '../rtsUiTypes';

export const FormationToggle: React.FC<
  Pick<RTSUIProps, 'formationMode' | 'onCycleFormation'>
> = ({ formationMode, onCycleFormation }) => (
  <div className="mt-2 flex items-center gap-2 border-t border-slate-700/50 pt-2">
    <span className="text-xs text-slate-400">Formation:</span>
    <button
      type="button"
      onClick={onCycleFormation}
      className="rounded border border-slate-500/60 bg-slate-800/60 px-2 py-1 text-xs text-slate-200 hover:bg-slate-700/60"
      title="Cycle formation shape: cluster → line → wedge → box"
    >
      {formationMode === 'cluster' && '⬡ Cluster'}
      {formationMode === 'line' && '▬ Line'}
      {formationMode === 'wedge' && '▲ Wedge'}
      {formationMode === 'box' && '⬛ Box'}
    </button>
  </div>
);
