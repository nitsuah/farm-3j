import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { DIFFICULTY_CONFIGS } from '../RTSGameRoot';
import RTSMap from '../RTSMap';
import { setAmbientVolume } from '../game/sound';
import { installEnv } from './characterization/support';

vi.mock('../game/sound', async original => ({
  ...(await original<typeof import('../game/sound')>()),
  setAmbientVolume: vi.fn(),
  // jsdom has no AudioContext
  startAmbient: vi.fn(),
  stopAmbient: vi.fn(),
}));

describe('RTSMap ambient volume wiring', () => {
  it('calls the sound setter once with the slider value', () => {
    const env = installEnv();
    try {
      const view = render(
        <RTSMap difficulty={DIFFICULTY_CONFIGS.demo} slot={-1} />
      );
      const slider = screen.getByRole<HTMLInputElement>('slider', {
        name: 'Ambient volume',
      });
      fireEvent.change(slider, { target: { value: '80' } });
      expect(setAmbientVolume).toHaveBeenCalledTimes(1);
      expect(setAmbientVolume).toHaveBeenCalledWith(80);
      expect(slider.value).toBe('80');
      view.unmount();
    } finally {
      env.restore();
    }
  });
});
