// Records what RTSMap hands to its collaborators. Used from vi.mock factories.

import React, { useEffect } from 'react';

export const seen: {
  /** Latest props / arguments per collaborator. */
  last: Record<string, unknown>;
  /** Mounts and unmounts of the wrapped child components. */
  mounts: string[];
  /** Calls into handlers, persistence and sound. */
  calls: string[];
} = { last: {}, mounts: [], calls: [] };

export function resetSeen(): void {
  seen.last = {};
  seen.mounts = [];
  seen.calls = [];
}

export function captured<P extends object>(
  name: string,
  Component: React.ComponentType<P>
): React.FC<P> {
  const Captured: React.FC<P> = props => {
    seen.last[name] = props;
    useEffect(() => {
      seen.mounts.push(`+${name}`);
      return () => {
        seen.mounts.push(`-${name}`);
      };
    }, []);
    return <Component {...props} />;
  };
  return Captured;
}

/** Wrap a hook so its arguments (and result) are recorded. */
export function observed<A extends unknown[], R>(
  name: string,
  hook: (...args: A) => R
): (...args: A) => R {
  return function useObserved(...args: A): R {
    seen.last[`${name}:args`] = args;
    const result = hook(...args);
    seen.last[name] = result;
    return result;
  };
}
