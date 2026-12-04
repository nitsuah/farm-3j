// Shared helpers for the RTS UI characterization tests.

import { createHash } from 'node:crypto';

import { vi } from 'vitest';

export const NOW = Date.UTC(2026, 0, 15, 12, 0, 0);

export const digest = (text: string): string =>
  createHash('sha256').update(text).digest('hex').slice(0, 16);

/** One element per line, so snapshot diffs point at the element that moved. */
export const markup = (html: string): string => html.replace(/></g, '>\n<');

function seededRandom(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface TestEnv {
  /** Every fetch URL and method, in call order. */
  fetches: string[];
  restore: () => void;
}

/**
 * Fake clock, seeded Math.random, offline fetch and inert animation frames.
 * Callers must `restore()` in a finally block.
 */
export function installEnv(): TestEnv {
  const fetches: string[] = [];
  vi.useFakeTimers({ now: NOW });
  const random = vi.spyOn(Math, 'random').mockImplementation(seededRandom(7));
  vi.stubGlobal('fetch', (url: string, init?: { method?: string }) => {
    fetches.push(
      `${init?.method ?? 'GET'} ${url.replace(/deviceId=[^&]+/, 'deviceId=*')}`
    );
    return Promise.reject(new Error('offline'));
  });
  vi.stubGlobal('requestAnimationFrame', () => 1);
  vi.stubGlobal('cancelAnimationFrame', () => undefined);
  // The game-end screen saves a locale date; pin it for any host.
  const format = Date.prototype.toLocaleDateString;
  const localeDate = vi
    .spyOn(Date.prototype, 'toLocaleDateString')
    .mockImplementation(function (this: Date) {
      return format.call(this, 'en-US', { timeZone: 'UTC' });
    });
  localStorage.clear();
  return {
    fetches,
    restore: () => {
      localStorage.clear();
      random.mockRestore();
      localeDate.mockRestore();
      vi.unstubAllGlobals();
      vi.useRealTimers();
    },
  };
}

export function withEnv<T>(run: (env: TestEnv) => T): T {
  const env = installEnv();
  try {
    return run(env);
  } finally {
    env.restore();
  }
}

/** JSON with stable handling of the values React state commonly holds. */
export function encode(value: unknown): string {
  return (
    JSON.stringify(value, (_key, v: unknown) => {
      if (typeof v === 'function') return 'fn';
      if (typeof Element !== 'undefined' && v instanceof Element)
        return `<${v.tagName}>`;
      if (v instanceof Set) return { set: [...v] };
      if (v instanceof Map) return { map: [...v] };
      if (v === undefined) return 'undefined';
      // JSON would turn NaN and Infinity into null
      if (typeof v === 'number' && !Number.isFinite(v)) return `number:${v}`;
      if (
        Array.isArray(v) &&
        v.length > 0 &&
        v.every(item => typeof item === 'boolean')
      )
        return v.map(item => (item ? '1' : '0')).join('');
      return v;
    }) ?? 'undefined'
  );
}

/** Long encodings are replaced by a digest so snapshots stay reviewable. */
export function summarize(value: unknown, limit = 600): string {
  const text = encode(value);
  return text.length <= limit
    ? text
    : `#${digest(text)} (${text.length} chars)`;
}

const NODE_MARK = '__characterizationMark';

type Marked = Element & { [NODE_MARK]?: string };

/** Tag every DOM node so a later render can show which nodes survived. */
export function markNodes(root: Element): void {
  root.querySelectorAll('*').forEach((el, i) => {
    (el as Marked)[NODE_MARK] = `${i}:${el.tagName}`;
  });
}

/** For each current node: the mark it kept (reused) or "new" (mounted). */
export function nodeReuse(root: Element): string {
  return [...root.querySelectorAll('*')]
    .map(el => `${el.tagName}<-${(el as Marked)[NODE_MARK] ?? 'new'}`)
    .join(' ');
}
