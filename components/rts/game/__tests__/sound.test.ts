import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

async function load(stored?: string) {
  vi.resetModules();
  localStorage.clear();
  if (stored !== undefined) localStorage.setItem('farm3j_muted', stored);
  return import('../sound');
}

beforeEach(() => {
  localStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('mute state', () => {
  it('reads the stored flag at import time', async () => {
    expect((await load()).getSoundMuted()).toBe(false);
    expect((await load('1')).getSoundMuted()).toBe(true);
    expect((await load('0')).getSoundMuted()).toBe(false);
  });

  it('setSoundMuted updates the flag and storage', async () => {
    const { getSoundMuted, setSoundMuted } = await load();
    setSoundMuted(true);
    expect(getSoundMuted()).toBe(true);
    expect(localStorage.getItem('farm3j_muted')).toBe('1');
    setSoundMuted(false);
    expect(getSoundMuted()).toBe(false);
    expect(localStorage.getItem('farm3j_muted')).toBe('0');
  });

  it('does not throw when storage throws', async () => {
    const { getSoundMuted, setSoundMuted } = await load();
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });
    expect(() => setSoundMuted(true)).not.toThrow();
    expect(getSoundMuted()).toBe(true);
  });
});

describe('playTone', () => {
  function stubAudio() {
    const param = () => ({
      setValueAtTime: vi.fn(),
      linearRampToValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
    });
    const ctx = {
      state: 'running',
      currentTime: 0,
      destination: {},
      createOscillator: vi.fn(() => ({
        connect: vi.fn(),
        frequency: param(),
        start: vi.fn(),
        stop: vi.fn(),
        type: 'square',
      })),
      createGain: vi.fn(() => ({ connect: vi.fn(), gain: param() })),
    };
    const Ctor = vi.fn(function () {
      return ctx;
    });
    vi.stubGlobal('AudioContext', Ctor);
    return { Ctor, ctx };
  }

  it('does nothing when muted', async () => {
    const { Ctor } = stubAudio();
    const { playTone } = await load('1');
    playTone(440, 0.1);
    expect(Ctor).not.toHaveBeenCalled();
  });

  it('creates one AudioContext and an oscillator when unmuted', async () => {
    const { Ctor, ctx } = stubAudio();
    const { playTone } = await load();
    expect(() => playTone(440, 0.1)).not.toThrow();
    expect(Ctor).toHaveBeenCalledTimes(1);
    expect(ctx.createOscillator).toHaveBeenCalledTimes(1);
  });

  it('always fades, even for a tone quieter than the normal end level', async () => {
    const { ctx } = stubAudio();
    const { playTone } = await load();
    playTone(440, 0.1, 0.1);
    playTone(440, 0.1, 0.0002);
    const ends = ctx.createGain.mock.results.map(
      r => r.value.gain.exponentialRampToValueAtTime.mock.calls[0]?.[0]
    );
    expect(ends[0]).toBe(0.001);
    expect(ends[1]).toBeGreaterThan(0);
    expect(ends[1]).toBeLessThan(0.0002);
  });
});

describe('voice line tables', () => {
  it('has only non-empty arrays of non-empty strings', async () => {
    const { ACK_MOVE, ACK_ATTACK, ENEMY_VOICELINES } = await load();
    for (const table of [ACK_MOVE, ACK_ATTACK, ENEMY_VOICELINES]) {
      for (const lines of Object.values(table)) {
        expect(Array.isArray(lines)).toBe(true);
        expect(lines.length).toBeGreaterThan(0);
        for (const line of lines) expect(line.length).toBeGreaterThan(0);
      }
    }
  });

  it('matches attack acknowledgements to move acknowledgements', async () => {
    const { ACK_MOVE, ACK_ATTACK } = await load();
    for (const key of Object.keys(ACK_ATTACK))
      expect(ACK_MOVE).toHaveProperty(key);
  });
});

describe('pickAck', () => {
  it('picks by Math.random', async () => {
    const { pickAck } = await load();
    const random = vi.spyOn(Math, 'random');
    random.mockReturnValue(0);
    expect(pickAck(['a', 'b', 'c'])).toBe('a');
    random.mockReturnValue(0.99);
    expect(pickAck(['a', 'b', 'c'])).toBe('c');
  });

  it('returns an empty string for no lines', async () => {
    const { pickAck } = await load();
    expect(pickAck([])).toBe('');
  });
});

describe('ambient volume', () => {
  const KEY = 'farm3j_ambient_volume';
  // load() clears storage, so reload the module on its own to read what is there
  const reload = () => {
    vi.resetModules();
    return import('../sound');
  };

  it('defaults to 50, also for a stored value that is not 0-100', async () => {
    expect((await load()).getAmbientVolume()).toBe(50);
    for (const bad of ['', 'loud', '-1', '101']) {
      localStorage.setItem(KEY, bad);
      expect((await reload()).getAmbientVolume(), bad).toBe(50);
    }
  });

  it('clamps and rounds what it is given', async () => {
    const { setAmbientVolume, getAmbientVolume } = await load();
    for (const [given, kept] of [
      [-5, 0],
      [150, 100],
      [33.4, 33],
    ] as const) {
      setAmbientVolume(given);
      expect(getAmbientVolume()).toBe(kept);
    }
    setAmbientVolume(NaN);
    expect(getAmbientVolume()).toBe(33);
  });

  it('is saved, and read back on the next load', async () => {
    (await load()).setAmbientVolume(75);
    expect(localStorage.getItem(KEY)).toBe('75');
    expect((await reload()).getAmbientVolume()).toBe(75);
  });
});

describe('wind loop volume', () => {
  it('follows the slider while the loop runs', async () => {
    const node = () => ({
      connect: vi.fn(),
      disconnect: vi.fn(),
      start: vi.fn(),
      stop: vi.fn(),
      frequency: { value: 0 },
      gain: { value: 0 },
      Q: { value: 0 },
    });
    const wind = node();
    vi.stubGlobal(
      'AudioContext',
      vi.fn(function () {
        return {
          state: 'running',
          sampleRate: 10,
          destination: {},
          createBuffer: () => ({ getChannelData: () => new Float32Array(20) }),
          createBufferSource: node,
          createBiquadFilter: node,
          createGain: () => wind,
        };
      })
    );
    const { setAmbientVolume, startAmbient, stopAmbient } = await load();
    setAmbientVolume(100);
    startAmbient(false);
    expect(wind.gain.value).toBeCloseTo(0.045);
    setAmbientVolume(20);
    expect(wind.gain.value).toBeCloseTo(0.009);
    stopAmbient();
    setAmbientVolume(100);
    expect(wind.gain.value).toBeCloseTo(0.009);
  });
});
