import { describe, expect, it, vi, beforeEach, afterEach } from 'vitest';
import { makeMockCtx } from './makeMockCtx';
import { Snd } from '../../game/sound';
import {
  BARN_POS,
  BOSS_HP_MULTIPLIER,
  ENEMY_FLANK_POSITIONS,
  ENEMY_TOWER_MAX_HP,
  ENEMY_TOWER_POSITIONS,
  ENEMY_WALL_MAX_HP,
  ENEMY_WALL_SPAWN,
  GRUNT_SPAWN_MS,
  LURKER_FIRST_WAVE,
  LURKER_MAX_HP,
  SHAMAN_FIRST_WAVE,
  SHAMAN_MAX_HP,
  WAR_RAM_FIRST_WAVE,
  WAR_RAM_MAX_HP,
  WARCHIEF_FIRST_WAVE,
  WARCHIEF_MAX_HP,
  WARLORD_FIRST_WAVE,
  WARLORD_MAX_HP,
} from '../../game/constants';
import { computeGruntCount, computeGruntHp } from '../spawnHelpers';
import {
  spawnTowers,
  spawnWalls,
  spawnGrunts,
  spawnSiegeUnits,
  spawnSupportUnits,
  spawnMagicUnits,
  spawnLurkers,
  buildWavePreview,
} from '../ai/spawnWaves';
import { useWaveSpawner } from '../useWaveSpawner';
import type { RTSGameContext } from '../context';

vi.mock('../../game/sound', () => ({
  Snd: {
    waveWarning: vi.fn(),
    lurkerShriek: vi.fn(),
  },
}));

type Updater<T> = T[] | ((prev: T[]) => T[]);

/**
 * A setter backed by real state: every call applies its updater to the
 * accumulated array, so tests see what a React state setter would produce
 * (append vs. replace, duplicates, ordering) rather than only "was called".
 */
function statefulSetter<T>(initial: T[] = []) {
  const state = { value: initial };
  const setter = vi.fn((u: Updater<T>) => {
    state.value = typeof u === 'function' ? u(state.value) : u;
  });
  return { state, setter };
}

const STATEFUL_KEYS = [
  'setEnemyTowers',
  'setEnemyWalls',
  'setEnemyGrunts',
  'setEnemySiege',
  'setEnemyShamans',
  'setEnemyTrolls',
  'setEnemySappers',
  'setEnemyNecromancers',
  'setEnemyWitchDoctors',
  'setEnemyWarchiefs',
  'setEnemyWarlords',
  'setEnemyLurkers',
] as const;

type StatefulKey = (typeof STATEFUL_KEYS)[number];

function createCtx() {
  const ctx = makeMockCtx();
  const states = {} as Record<StatefulKey, { value: any[] }>;
  for (const key of STATEFUL_KEYS) {
    const { state, setter } = statefulSetter<any>();
    states[key] = state;
    (ctx as any)[key] = setter;
  }
  return { ctx, states };
}

const lastAnnouncement = (ctx: RTSGameContext) => {
  const calls = (ctx.setWaveAnnouncement as ReturnType<typeof vi.fn>).mock
    .calls;
  return calls.length ? calls[calls.length - 1]![0] : undefined;
};

describe('spawnWaves', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('spawnTowers', () => {
    it('builds the first tower on its spawn wave with full hp', () => {
      const { ctx, states } = createCtx();
      spawnTowers(ctx, 5);
      expect(states.setEnemyTowers.value).toEqual([
        {
          id: 5,
          x: ENEMY_TOWER_POSITIONS[0]!.x,
          y: ENEMY_TOWER_POSITIONS[0]!.y,
          hp: ENEMY_TOWER_MAX_HP,
          maxHp: ENEMY_TOWER_MAX_HP,
        },
      ]);
      expect(lastAnnouncement(ctx)).toContain('ENEMY TOWER BUILT');
    });

    it('keeps existing towers when adding a new one', () => {
      const { ctx, states } = createCtx();
      spawnTowers(ctx, 5);
      spawnTowers(ctx, 15);
      expect(states.setEnemyTowers.value.map(t => t.id)).toEqual([5, 15]);
    });

    it('does not build a tower on a non-tower wave', () => {
      const { ctx, states } = createCtx();
      spawnTowers(ctx, 4);
      expect(ctx.setEnemyTowers).not.toHaveBeenCalled();
      expect(states.setEnemyTowers.value).toEqual([]);
      expect(lastAnnouncement(ctx)).toBe('⚔️ Wave 4!');
    });

    it('announces the boss on boss waves instead of building a tower', () => {
      const { ctx } = createCtx();
      spawnTowers(ctx, 10);
      expect(ctx.setEnemyTowers).not.toHaveBeenCalled();
      expect(lastAnnouncement(ctx)).toContain('WAR BULL');
    });

    it('clears the announcement after 3 seconds', () => {
      const { ctx } = createCtx();
      spawnTowers(ctx, 4);
      vi.advanceTimersByTime(2999);
      expect(lastAnnouncement(ctx)).toBe('⚔️ Wave 4!');
      vi.advanceTimersByTime(1);
      expect(lastAnnouncement(ctx)).toBeNull();
    });
  });

  describe('spawnWalls', () => {
    it('adds walls (not towers) at the configured positions with sequential ids', () => {
      const { ctx, states } = createCtx();
      ctx.enemyWallIdRef.current = 100;
      spawnWalls(ctx, 3);
      const expected = ENEMY_WALL_SPAWN[3]!;
      expect(ctx.setEnemyTowers).not.toHaveBeenCalled();
      expect(states.setEnemyWalls.value).toEqual(
        expected.map((pos, i) => ({
          id: 100 + i,
          x: pos.x,
          y: pos.y,
          hp: ENEMY_WALL_MAX_HP,
          maxHp: ENEMY_WALL_MAX_HP,
        }))
      );
      expect(ctx.enemyWallIdRef.current).toBe(100 + expected.length);
    });

    it('keeps existing walls and skips occupied positions', () => {
      const { ctx, states } = createCtx();
      const occupied = ENEMY_WALL_SPAWN[3]![0]!;
      states.setEnemyWalls.value = [
        {
          id: 1,
          x: occupied.x,
          y: occupied.y,
          hp: 10,
          maxHp: ENEMY_WALL_MAX_HP,
        },
      ];
      spawnWalls(ctx, 3);
      expect(states.setEnemyWalls.value).toHaveLength(
        ENEMY_WALL_SPAWN[3]!.length
      );
      expect(states.setEnemyWalls.value[0]).toMatchObject({ id: 1, hp: 10 });
    });

    it('does nothing on waves without a wall ring', () => {
      const { ctx } = createCtx();
      spawnWalls(ctx, 1);
      expect(ctx.setEnemyWalls).not.toHaveBeenCalled();
    });
  });

  describe('spawnGrunts', () => {
    it('accumulates one grunt per computed count with scaled hp and unique ids', () => {
      const { ctx, states } = createCtx();
      ctx.gruntIdRef.current = 50;
      spawnGrunts(ctx, 2, new Set());
      const count = computeGruntCount(2);
      const hp = computeGruntHp(2, 1);
      expect(count).toBeGreaterThan(0);
      expect(states.setEnemyGrunts.value).toHaveLength(count);
      expect(states.setEnemyGrunts.value.map(g => g.id)).toEqual(
        Array.from({ length: count }, (_, i) => 50 + i)
      );
      for (const g of states.setEnemyGrunts.value) {
        expect(g).toMatchObject({ hp, maxHp: hp, state: 'moving' });
        expect(g.isBoss).toBeUndefined();
      }
    });

    it('applies the difficulty hp multiplier', () => {
      const { ctx, states } = createCtx();
      ctx.difficulty = { gruntHpMult: 2 } as RTSGameContext['difficulty'];
      spawnGrunts(ctx, 2, new Set());
      expect(states.setEnemyGrunts.value[0].hp).toBe(computeGruntHp(2, 2));
    });

    it('adds a boss with multiplied hp on boss waves', () => {
      const { ctx, states } = createCtx();
      spawnGrunts(ctx, 10, new Set());
      const [boss, ...rest] = states.setEnemyGrunts.value;
      const hp = computeGruntHp(10, 1);
      expect(boss).toMatchObject({
        isBoss: true,
        hp: hp * BOSS_HP_MULTIPLIER,
        maxHp: hp * BOSS_HP_MULTIPLIER,
      });
      expect(rest).toHaveLength(computeGruntCount(10));
    });

    it('adds flanking grunts and a warning on flank waves', () => {
      const { ctx, states } = createCtx();
      spawnGrunts(ctx, 8, new Set());
      expect(states.setEnemyGrunts.value).toHaveLength(
        computeGruntCount(8) + ENEMY_FLANK_POSITIONS.length
      );
      expect(ctx.addFloatingText).toHaveBeenCalledWith(
        BARN_POS.x,
        BARN_POS.y,
        '⚠ FLANKING!',
        '#f97316'
      );
    });
  });

  describe('spawnSiegeUnits', () => {
    it('spawns a war ram on its wave and not before', () => {
      const early = createCtx();
      spawnSiegeUnits(early.ctx, WAR_RAM_FIRST_WAVE - 1, new Set());
      expect(early.ctx.setEnemySiege).not.toHaveBeenCalled();

      const { ctx, states } = createCtx();
      spawnSiegeUnits(ctx, WAR_RAM_FIRST_WAVE, new Set());
      expect(states.setEnemySiege.value).toHaveLength(1);
      expect(states.setEnemySiege.value[0]).toMatchObject({
        hp: WAR_RAM_MAX_HP,
        maxHp: WAR_RAM_MAX_HP,
        state: 'moving',
        targetBuildingId: -1,
      });
      expect(lastAnnouncement(ctx)).toContain('WAR RAM');
    });
  });

  describe('spawnSupportUnits', () => {
    it('spawns a shaman on shaman waves only', () => {
      const off = createCtx();
      spawnSupportUnits(off.ctx, SHAMAN_FIRST_WAVE - 1, new Set());
      expect(off.ctx.setEnemyShamans).not.toHaveBeenCalled();

      const { ctx, states } = createCtx();
      ctx.shamanIdRef.current = 7;
      spawnSupportUnits(ctx, SHAMAN_FIRST_WAVE, new Set());
      expect(states.setEnemyShamans.value).toHaveLength(1);
      expect(states.setEnemyShamans.value[0]).toMatchObject({
        id: 7,
        hp: SHAMAN_MAX_HP,
        maxHp: SHAMAN_MAX_HP,
      });
      expect(ctx.shamanIdRef.current).toBe(8);
    });

    it('spawns a sapper on sapper waves using the passed wall set', () => {
      const { ctx, states } = createCtx();
      spawnSupportUnits(ctx, 12, new Set());
      expect(states.setEnemySappers.value).toHaveLength(1);
    });
  });

  describe('spawnMagicUnits', () => {
    it('spawns a warchief on its wave', () => {
      const { ctx, states } = createCtx();
      spawnMagicUnits(ctx, WARCHIEF_FIRST_WAVE, new Set());
      expect(states.setEnemyWarchiefs.value).toHaveLength(1);
      expect(states.setEnemyWarchiefs.value[0]).toMatchObject({
        hp: WARCHIEF_MAX_HP,
        maxHp: WARCHIEF_MAX_HP,
      });
      expect(states.setEnemyWarlords.value).toHaveLength(0);
    });

    it('spawns a warlord on its wave', () => {
      const { ctx, states } = createCtx();
      spawnMagicUnits(ctx, WARLORD_FIRST_WAVE, new Set());
      expect(states.setEnemyWarlords.value).toHaveLength(1);
      expect(states.setEnemyWarlords.value[0]).toMatchObject({
        hp: WARLORD_MAX_HP,
        maxHp: WARLORD_MAX_HP,
      });
    });

    it('spawns nothing on an early wave', () => {
      const { ctx } = createCtx();
      spawnMagicUnits(ctx, 1, new Set());
      for (const key of STATEFUL_KEYS) {
        expect((ctx as any)[key]).not.toHaveBeenCalled();
      }
    });
  });

  describe('spawnLurkers', () => {
    it('spawns nothing before the first lurker wave', () => {
      const { ctx } = createCtx();
      spawnLurkers(ctx, LURKER_FIRST_WAVE - 1, new Set());
      expect(ctx.setEnemyLurkers).not.toHaveBeenCalled();
      expect(Snd.lurkerShriek).not.toHaveBeenCalled();
    });

    it('spawns two lurkers at flank positions and shrieks on the first lurker wave', () => {
      const { ctx, states } = createCtx();
      spawnLurkers(ctx, LURKER_FIRST_WAVE, new Set());
      expect(states.setEnemyLurkers.value).toHaveLength(2);
      expect(
        states.setEnemyLurkers.value.map(l => ({ x: l.x, y: l.y }))
      ).toEqual(ENEMY_FLANK_POSITIONS.slice(0, 2));
      expect(states.setEnemyLurkers.value[0]).toMatchObject({
        hp: LURKER_MAX_HP,
        maxHp: LURKER_MAX_HP,
      });
      expect(Snd.lurkerShriek).toHaveBeenCalledTimes(1);
    });

    it('adds an extra lurker on later lurker waves', () => {
      const { ctx, states } = createCtx();
      spawnLurkers(ctx, LURKER_FIRST_WAVE + 10, new Set());
      const base = Math.min(
        2 + Math.min(3, Math.floor(10 / 6)),
        ENEMY_FLANK_POSITIONS.length
      );
      expect(states.setEnemyLurkers.value).toHaveLength(base + 1);
    });
  });

  describe('buildWavePreview', () => {
    it('shows the preview at (nextDelay - 6000) ms and clears it afterwards', () => {
      const { ctx } = createCtx();
      buildWavePreview(ctx, 5, 15000);
      expect(ctx.setWavePreview).not.toHaveBeenCalled();
      vi.advanceTimersByTime(8999);
      expect(ctx.setWavePreview).not.toHaveBeenCalled();
      vi.advanceTimersByTime(1);
      expect(ctx.setWavePreview).toHaveBeenCalledTimes(1);
      expect(
        (ctx.setWavePreview as ReturnType<typeof vi.fn>).mock.calls[0]![0]
      ).not.toBeNull();
      vi.advanceTimersByTime(5500);
      expect(ctx.setWavePreview).toHaveBeenLastCalledWith(null);
    });
  });
});

describe('useWaveSpawner hook', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const makeHookCtx = () => {
    const { ctx, states } = createCtx();
    ctx.waveRef.current = 0;
    ctx.gameOverRef.current = null;
    ctx.gameSpeed = 1;
    ctx.difficulty = undefined;
    ctx.setWave = vi.fn();
    ctx.setNextWaveAt = vi.fn();
    ctx.setResources = vi.fn();
    ctx.addFloatingText = vi.fn();
    ctx.onAchievement = vi.fn();
    ctx.barnDmgThisWaveRef.current = 0;
    ctx.placedBuildingsRef.current = [];
    ctx.spawnTimerRef.current = null;
    ctx.nextWaveAtRef.current = null;
    return { ctx, states };
  };

  it('spawns wave 1 after GRUNT_SPAWN_MS, plays the warning once, and schedules wave 2', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { ctx, states } = makeHookCtx();
    renderHook(() => useWaveSpawner(ctx));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS - 1);
    });
    expect(ctx.setWave).not.toHaveBeenCalled();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(ctx.setWave).toHaveBeenCalledWith(1);
    expect(ctx.waveRef.current).toBe(1);
    expect(Snd.waveWarning).toHaveBeenCalledTimes(1);
    expect(states.setEnemyGrunts.value).toHaveLength(computeGruntCount(1));

    // Next wave is scheduled (not spawned yet)
    expect(ctx.spawnTimerRef.current).not.toBeNull();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.setWave).toHaveBeenLastCalledWith(2);
    expect(Snd.waveWarning).toHaveBeenCalledTimes(2);
  });

  it('awards the flawless bonus only after the first wave', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { ctx } = makeHookCtx();
    renderHook(() => useWaveSpawner(ctx));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.onAchievement).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.onAchievement).toHaveBeenCalledWith('flawless');
    expect(ctx.addFloatingText).toHaveBeenCalledTimes(1);
  });

  it('does not restart the wave countdown when unstable callbacks change identity', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { ctx } = makeHookCtx();
    const { rerender } = renderHook(
      ({ c }: { c: RTSGameContext }) => useWaveSpawner(c),
      { initialProps: { c: ctx } }
    );
    const callsAfterMount = (ctx.setNextWaveAt as ReturnType<typeof vi.fn>).mock
      .calls.length;

    // Parent re-renders with fresh callback identities (as inline lambdas do)
    rerender({
      c: { ...ctx, onAchievement: vi.fn(), addFloatingText: vi.fn() },
    });
    expect(
      (ctx.setNextWaveAt as ReturnType<typeof vi.fn>).mock.calls.length
    ).toBe(callsAfterMount);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.setWave).toHaveBeenCalledWith(1);
  });

  it('does not spawn while paused and spawns again after resuming', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { ctx } = makeHookCtx();
    const { rerender } = renderHook(
      ({ speed }: { speed: number }) =>
        useWaveSpawner({ ...ctx, gameSpeed: speed }),
      { initialProps: { speed: 1 } }
    );
    rerender({ speed: 0 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS * 2);
    });
    expect(ctx.setWave).not.toHaveBeenCalled();

    rerender({ speed: 1 });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.setWave).toHaveBeenCalledWith(1);
  });

  it('stops spawning once the game is over', async () => {
    const { renderHook, act } = await import('@testing-library/react');
    const { ctx } = makeHookCtx();
    ctx.gameOverRef.current = 'lost' as never;
    renderHook(() => useWaveSpawner(ctx));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(GRUNT_SPAWN_MS);
    });
    expect(ctx.setWave).not.toHaveBeenCalled();
  });
});
