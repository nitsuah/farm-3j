import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ResourceBar } from '../hud/ResourceBar';

type Props = React.ComponentProps<typeof ResourceBar>;

const base = {
  resources: { gold: 500, lumber: 500, stone: 500, food: 1, foodCap: 10 },
  incomeRate: { gold: 0, lumber: 0, stone: 0 },
  enemyGrunts: [],
  enemySappers: [],
  enemyShamans: [],
  enemySiege: [],
  enemyTrolls: [],
  enemyWarchiefs: [],
  dayPhase: 'day',
  dayProgress: 0,
  gameOver: null,
  gameSpeed: 1,
  nextWaveAt: null,
  startTimeRef: { current: 0 },
  waveTimerRemainingRef: { current: null },
  zoom: 1,
} as unknown as Props;

describe('ResourceBar ambient volume slider', () => {
  it('shows the current volume and reports a new one', () => {
    const onChange = vi.fn();
    render(
      <ResourceBar
        {...base}
        ambientVolume={35}
        onAmbientVolumeChange={onChange}
      />
    );
    const slider = screen.getByRole('slider', { name: 'Ambient volume' });
    expect((slider as HTMLInputElement).value).toBe('35');
    fireEvent.change(slider, { target: { value: '80' } });
    expect(onChange).toHaveBeenCalledWith(80);
  });

  it('is left out when nothing handles the change', () => {
    render(<ResourceBar {...base} />);
    expect(screen.queryByRole('slider')).toBeNull();
  });
});
