// Writes journeys-report/summary.md: which commit ran, when, and each test's
// device project, viewport, outcome and time.
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import type {
  FullConfig,
  Reporter,
  Suite,
  TestCase,
  TestResult,
} from '@playwright/test/reporter';

export default class EvidenceReporter implements Reporter {
  private config!: FullConfig;
  private rows: string[] = [];

  onBegin(config: FullConfig, _suite: Suite) {
    this.config = config;
  }

  onTestEnd(test: TestCase, result: TestResult) {
    const project = test.parent.project();
    const size = project?.use.viewport;
    this.rows.push(
      `| ${project?.name} | ${size ? `${size.width}x${size.height}` : '-'} | ${test.title} | ${result.status} | ${result.startTime.toISOString()} |`
    );
  }

  onEnd() {
    const dir = path.join(this.config.rootDir, '..', '..', 'journeys-report');
    const env = process.env;
    mkdirSync(dir, { recursive: true });
    writeFileSync(
      path.join(dir, 'summary.md'),
      [
        '# Journey run',
        '',
        `- Commit: ${env.GITHUB_SHA ?? 'local'}`,
        `- Branch: ${env.GITHUB_HEAD_REF || env.GITHUB_REF_NAME || 'local'}`,
        `- Finished: ${new Date().toISOString()}`,
        '- Browser: Chromium',
        '',
        '| Project | Viewport | Test | Result | Started |',
        '| --- | --- | --- | --- | --- |',
        ...this.rows,
        '',
      ].join('\n')
    );
  }
}
