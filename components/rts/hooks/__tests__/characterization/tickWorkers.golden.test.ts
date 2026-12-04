// Golden-master characterization of tickWorkers. The snapshots were recorded
// before tickWorkers was split into modules; a change here means behaviour
// changed.

import { createHash } from 'node:crypto';

import { describe, expect, it } from 'vitest';

import { randomWorld } from './tickWorkersFuzz';
import { runScenario } from './tickWorkersHarness';
import { SCENARIOS } from './tickWorkersScenarios';

describe('tickWorkers golden master', () => {
  it('has uniquely named scenarios', () => {
    expect(new Set(SCENARIOS.map(s => s.name)).size).toBe(SCENARIOS.length);
  });

  it.each(SCENARIOS)('$name', ({ world, opts }) => {
    expect(runScenario(world, opts).join('\n')).toMatchSnapshot();
  });

  it('seeded random worlds', () => {
    const digests = Array.from({ length: 600 }, (_, seed) => {
      const log = runScenario(randomWorld(seed), {
        rounds: 6,
        dt: seed % 3 === 0 ? 1 : 0.1,
        seed,
        fireOn: round => seed % 2 === 0 || round % 2 === 1,
      }).join('\n');
      const hash = createHash('sha256').update(log).digest('hex').slice(0, 16);
      return `${seed} ${hash} ${log.length}`;
    });
    expect(digests.join('\n')).toMatchSnapshot();
  });
});
