import { describe, expect, it } from 'vitest';
import { makeMockCtx } from './makeMockCtx';

describe('useWaveSpawner spawn functions', () => {
  // Import spawn functions dynamically to avoid AudioContext issues
  const getSpawnWaves = async () => await import('../ai/spawnWaves');

  it('spawnTowers does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnTowers } = await getSpawnWaves();
    expect(() => spawnTowers(ctx, 1)).not.toThrow();
    expect(ctx.setWaveAnnouncement).toHaveBeenCalled();
  });

  it('spawnTowers calls setEnemyTowers for tower waves', async () => {
    const ctx = makeMockCtx();
    const { spawnTowers } = await getSpawnWaves();
    // Wave 5 is a tower wave
    expect(() => spawnTowers(ctx, 5)).not.toThrow();
    expect(ctx.setEnemyTowers).toHaveBeenCalled();
  });

  it('spawnWalls does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnWalls } = await getSpawnWaves();
    expect(() => spawnWalls(ctx, 1)).not.toThrow();
  });

  it('spawnWalls calls setEnemyWalls for wall waves', async () => {
    const ctx = makeMockCtx();
    const { spawnWalls } = await getSpawnWaves();
    // Wave 3 has wall spawns
    expect(() => spawnWalls(ctx, 3)).not.toThrow();
    expect(ctx.setEnemyWalls).toHaveBeenCalled();
  });

  it('spawnGrunts does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnGrunts } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnGrunts(ctx, 1, wallSet)).not.toThrow();
    expect(ctx.setEnemyGrunts).toHaveBeenCalled();
  });

  it('spawnSiegeUnits does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnSiegeUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSiegeUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnSiegeUnits calls setEnemySiege for siege waves', async () => {
    const ctx = makeMockCtx();
    const { spawnSiegeUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Wave 6 is a War Ram wave
    expect(() => spawnSiegeUnits(ctx, 6, wallSet)).not.toThrow();
    expect(ctx.setEnemySiege).toHaveBeenCalled();
  });

  it('spawnSupportUnits does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnSupportUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnSupportUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnSupportUnits calls setEnemyShamans for shaman waves', async () => {
    const ctx = makeMockCtx();
    const { spawnSupportUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Wave 8 is a shaman wave
    expect(() => spawnSupportUnits(ctx, 8, wallSet)).not.toThrow();
    expect(ctx.setEnemyShamans).toHaveBeenCalled();
  });

  it('spawnMagicUnits does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnMagicUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    expect(() => spawnMagicUnits(ctx, 1, wallSet)).not.toThrow();
  });

  it('spawnMagicUnits calls setEnemyWarchiefs for warchief waves', async () => {
    const ctx = makeMockCtx();
    const { spawnMagicUnits } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Wave 18 is a warchief wave
    expect(() => spawnMagicUnits(ctx, 18, wallSet)).not.toThrow();
    expect(ctx.setEnemyWarchiefs).toHaveBeenCalled();
  });

  it('spawnLurkers does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { spawnLurkers } = await getSpawnWaves();
    const wallSet = new Set<string>();
    // Test wave below LURKER_FIRST_WAVE so it doesn't try to play sound
    expect(() => spawnLurkers(ctx, 1, wallSet)).not.toThrow();
  });

  it('buildWavePreview does not throw with empty state', async () => {
    const ctx = makeMockCtx();
    const { buildWavePreview } = await getSpawnWaves();
    expect(() => buildWavePreview(ctx, 5, 15000)).not.toThrow();
    // setWavePreview is called inside a setTimeout, so we can't easily assert it
  });
});
