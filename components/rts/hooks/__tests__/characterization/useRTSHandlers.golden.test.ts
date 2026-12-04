// Golden-master characterization of useRTSHandlers. The snapshots were
// recorded before the hook was split into modules; a change here means
// behaviour changed.

import { createHash } from 'node:crypto';

import { cleanup } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import * as handlerModule from '../../useRTSHandlers';
import { CALLS, type Call } from './useRTSHandlersCalls';
import {
  SETTER_KEYS,
  WORLDS,
  createEnv,
  renderHandlers,
  type WorldData,
} from './useRTSHandlersHarness';

const digest = (text: string) =>
  createHash('sha256').update(text).digest('hex').slice(0, 12);

// Render with `world`, optionally re-render with one prop replaced, then call.
function run(
  call: Call,
  world: () => WorldData,
  change?: { key: string; from: () => WorldData }
): string {
  const data = world();
  const env = createEnv(data);
  try {
    const initial = env.props(data, 0);
    const hook = renderHandlers(initial);
    if (change) {
      const fresh = env.props(change.from(), 1);
      const target = change.key in fresh.ctx ? 'ctx' : 'ui';
      const source = fresh[target] as unknown as Record<string, unknown>;
      hook.rerender({
        ...initial,
        [target]: { ...initial[target], [change.key]: source[change.key] },
      });
      env.seed(change.key, source[change.key]);
    }
    call.run(hook.result.current, env.log);
    env.flush();
    env.dump();
    hook.unmount();
    return env.log.join('\n');
  } finally {
    env.restore();
    cleanup();
  }
}

// Which returned functions get a new identity when one prop changes.
function identityChanges(key: string, from: () => WorldData): string[] {
  const data = WORLDS.rich!();
  const env = createEnv(data);
  try {
    const initial = env.props(data, 0);
    const hook = renderHandlers(initial);
    const before = hook.result.current;
    const fresh = env.props(from(), 1);
    const target = key in fresh.ctx ? 'ctx' : 'ui';
    const source = fresh[target] as unknown as Record<string, unknown>;
    hook.rerender({
      ...initial,
      [target]: { ...initial[target], [key]: source[key] },
    });
    const after = hook.result.current;
    return (Object.keys(before) as (keyof typeof before)[]).filter(
      name => before[name] !== after[name]
    );
  } finally {
    env.restore();
    cleanup();
  }
}

const VALUE_KEYS = Object.keys(WORLDS.rich!().props);

const CHANGES = [
  ...SETTER_KEYS.map(key => ({ key, world: 'rich' })),
  ...VALUE_KEYS.flatMap(key =>
    ['poor', 'nothingSelected', 'cooldowns', 'rallyAndBuild', 'boonActive']
      .filter(
        world =>
          JSON.stringify(WORLDS[world]!().props[key]) !==
          JSON.stringify(WORLDS.rich!().props[key])
      )
      .map(world => ({ key, world }))
  ),
];

describe('useRTSHandlers golden master', () => {
  it('keeps the module exports and returned keys', () => {
    expect(Object.keys(handlerModule).sort()).toMatchSnapshot();
    expect(handlerModule.SHOP_ITEMS).toMatchSnapshot();
    expect(handlerModule.FORMATION_OFFSETS_BY_MODE).toMatchSnapshot();
    const env = createEnv(WORLDS.rich!());
    try {
      const initial = env.props(WORLDS.rich!(), 0);
      const hook = renderHandlers(initial);
      expect(Object.keys(hook.result.current)).toMatchSnapshot();
      const first = hook.result.current;
      hook.rerender({ ...initial });
      expect(
        Object.entries(hook.result.current)
          .filter(([k, v]) => first[k as keyof typeof first] !== v)
          .map(([k]) => k)
      ).toMatchSnapshot('identities that change on an equal re-render');
    } finally {
      env.restore();
      cleanup();
    }
  });

  it.each(CALLS)('$name in the rich world', call => {
    expect(run(call, WORLDS.rich!)).toMatchSnapshot();
  });

  it.each(Object.keys(WORLDS))('every handler in world %s', world => {
    expect(
      CALLS.map(c => `${c.name} ${digest(run(c, WORLDS[world]!))}`).join('\n')
    ).toMatchSnapshot();
  });

  it('memoized identities follow their dependencies', () => {
    expect(
      CHANGES.map(
        c =>
          `${c.key} <- ${c.world}: ${identityChanges(c.key, WORLDS[c.world]!).join(' ')}`
      ).join('\n')
    ).toMatchSnapshot();
  });

  // Calls after a single-prop re-render expose captured (possibly stale)
  // values and setters.
  it.each(CHANGES)('closures after re-rendering $key from $world', change => {
    const rows = ['rich', 'dragging'].map(base => {
      const all = CALLS.map(c =>
        run(c, WORLDS[base]!, {
          key: change.key,
          from: WORLDS[change.world]!,
        })
      ).join('\n\n');
      return `${base} ${digest(all)}`;
    });
    expect(rows.join(' ')).toMatchSnapshot();
  });
});
