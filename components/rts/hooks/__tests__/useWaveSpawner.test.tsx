import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { makeMockCtx } from './makeMockCtx';
import { Snd } from '../../game/sound';

describe('useWaveSpawner spawn functions', () => {
  const getSpawnWaves = async () => await import('../ai/spawnWaves');

  // Helper to create mock context with working setters
  const createMockCtx = () => {
    const ctx = makeMockCtx();
    // Override setters to actually call the callback function
    ctx.setEnemyWalls = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyTowers = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyGrunts = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemySiege = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyShamans = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyTrolls = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemySappers = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyNecromancers = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyWitchDoctors = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyWarchiefs = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyWarlords = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    ctx.setEnemyLurkers = vi.fn(updater => {
      const prev: unknown[] = [];
      const next = typeof updater === 'function' ? updater(prev) : updater;
      return next;
    });
    return ctx;
  };

  // Mock Snd module
  vi.mock('../../game/sound', () => ({
    Snd: {
      waveWarning: vi.fn(),
      lurkerShriek: vi.fn(),
    },
  }));

  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('spawnTowers does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnTowers } = await getSpawnWaves();
    expect(() => spawnTowers(ctx, 1)).not.toThrow();
    expect(ctx.setWaveAnnouncement).toHaveBeenCalled();
  });

  it('spawnTowers calls setEnemyTowers for tower waves', async () => {
    const ctx = createMockCtx();
    const { spawnTowers } = await getSpawnWaves();
    expect(() => spawnTowers(ctx, 5)).not.toThrow();
    expect(ctx.setEnemyTowers).toHaveBeenCalled();
  });

  it('spawnWalls does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnWalls } = await getSpawnWaves();
    expect(() => spawnWalls(ctx, 1)).not.toThrow();
  });

  it('spawnWalls calls setEnemyWalls for wall waves', async () => {
    const ctx = createMockCtx();
    const { spawnWalls } = await getSpawnWaves();
    expect(() => spawnWalls(ctx, 3)).not.toThrow();
    expect(ctx.setEnemyWalls).toHaveBeenCalled();
  });

  it('spawnGrunts does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnGrunts } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnGrunts(ctx, 1, wallSet)).not.toThrow();
    expect(ctx.setEnemyGrunts).toHaveBeenCalled();
  });

  it('spawnSiegeUnits does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnSiegeUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSiegeUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnSiegeUnits calls setEnemySiege for siege waves', async () => {
    const ctx = createMockCtx();
    const { spawnSiegeUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSiegeUnits(ctx, 6, wallSet)).not.toThrow();
    expect(ctx.setEnemySiege).toHaveBeenCalled();
  });

  it('spawnSupportUnits does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnSupportUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSupportUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnSupportUnits calls setEnemyShamans for shaman waves', async () => {
    const ctx = createMockCtx();
    const { spawnSupportUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSupportUnits(ctx, 8, wallSet)).not.toThrow();
    expect(ctx.setEnemyShamans).toHaveBeenCalled();
  });

  it('spawnMagicUnits does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnMagicUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnMagicUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnMagicUnits calls setEnemyWarchiefs for warchief waves', async () => {
    const ctx = createMockCtx();
    const { spawnMagicUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnMagicUnits(ctx, 18, wallSet)).not.toThrow();
    expect(ctx.setEnemyWarchiefs).toHaveBeenCalled();
  });

  it('spawnLurkers does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { spawnLurkers } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Test wave below LURKER_FIRST_WAVE so it doesn't try to play sound
    expect(() => spawnLurkers(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnLurkers calls setEnemyLurkers for lurker waves and mocks sound', async () => {
    const ctx = createMockCtx();
    const { spawnLurkers } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Wave 15 is a lurker wave
    expect(() => spawnLurkers(ctx, 15, wallSet)).not.toThrow();
    expect(ctx.setEnemyLurkers).toHaveBeenCalled();
    expect(Snd.lurkerShriek).toHaveBeenCalled();
  });

  it('buildWavePreview does not throw with empty state', async () => {
    const ctx = createMockCtx();
    const { buildWavePreview } = await getSpawnWaves();
    expect(() => buildWavePreview(ctx, 5, 15000)).not.toThrow();
  });

  it('buildWavePreview uses fake timers for preview timing', async () => {
    const ctx = createMockCtx();
    const { buildWavePreview } = await getSpawnWaves();
    buildWavePreview(ctx, 5, 15000);
    // Before previewDelay (15000 - 6000 = 9000ms), no preview should be set
    expect(ctx.setWavePreview).not.toHaveBeenCalled();
    // Advance to previewDelay (9000ms)
    await vi.advanceTimersByTimeAsync(9000);
    expect(ctx.setWavePreview).toHaveBeenCalled();
    // Advance another 5500ms for preview to clear
    await vi.advanceTimersByTimeAsync(5500);
    expect(ctx.setWavePreview).toHaveBeenLastCalledWith(null);
  });

  describe('useWaveSpawner hook integration', () => {
    it('first wave calls setWave(1) and spawns grunts with fake timers', async () => {
      const { renderHook, act } = await import('@testing-library/react');
      const { useWaveSpawner } = await import('../useWaveSpawner');
      const ctx = makeMockCtx();
      // Start at wave 0 so first wave is wave 1
      ctx.waveRef.current = 0;
      ctx.gameOverRef.current = null;
      ctx.gameSpeed = 1;
      ctx.difficulty = undefined;
      ctx.setWave = vi.fn();
      ctx.setNextWaveAt = vi.fn();
      ctx.setResources = vi.fn(r => r);
      ctx.addFloatingText = vi.fn();
      ctx.onAchievement = vi.fn();
      ctx.barnDmgThisWaveRef.current = 0;
      ctx.placedBuildingsRef.current = [];
      ctx.spawnTimerRef.current = null;
      ctx.nextWaveAtRef.current = null;

      const { result: _result } = renderHook(() => useWaveSpawner(ctx));
      // Trigger first wave spawn
      await act(async () => {
        await vi.advanceTimersByTimeAsync(40000); // GRUNT_SPAWN_MS
      });
      expect(ctx.setWave).toHaveBeenCalledWith(1);
      expect(ctx.setEnemyGrunts).toHaveBeenCalled();
      expect(Snd.waveWarning).toHaveBeenCalledTimes(1);
    });
  });
});
