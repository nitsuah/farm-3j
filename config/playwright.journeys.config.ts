// Nightly "AI user" journeys: happy paths a real player takes, one visual
// baseline per DOM-only screen. Run by .github/workflows/journeys.yml through
// the shared nitsuah/.github journeys harness, which files/dedups/closes
// `bot:journey` issues from the JSON report (contract: journeys/STANDARD.md).
//
// Baselines are Linux-only: generate them in the Playwright Docker image
// (see tests/journeys/README.md). The live game map is never baselined (it
// animates); those steps assert behaviour instead.
import path from 'node:path';
import { defineConfig, devices } from '@playwright/test';

const repoRoot = path.resolve(__dirname, '..'); // this package is CommonJS;
const PORT = 3100;

function smoke(name: string, width: number, height: number, touch = false) {
  return {
    name,
    testMatch: 'layout.spec.ts',
    grep: height > width ? /@portrait/ : /@landscape/,
    use: {
      ...devices['Desktop Chrome'],
      viewport: { width, height },
      hasTouch: touch,
      isMobile: touch,
    },
  };
}

export default defineConfig({
  testDir: path.join(repoRoot, 'tests', 'journeys'),
  outputDir: path.join(repoRoot, 'test-results', 'journeys'),
  snapshotPathTemplate:
    '{testDir}/__screenshots__/{testFilePath}/{testName}/{arg}{ext}',
  // A missing baseline must fail in CI instead of being written and thrown away.
  updateSnapshots: process.env.CI ? 'none' : 'missing',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0, // pass-on-retry = flaky, not an issue
  timeout: 90_000,
  // CI's shared workflow uploads journeys-report/ and test-results/ as the
  // `journeys-report` artifact, pass or fail, and keeps it for 14 days.
  reporter: [
    ['list'],
    [
      'html',
      {
        outputFolder: path.join(repoRoot, 'journeys-report', 'html'),
        open: 'never',
      },
    ],
    [path.join(repoRoot, 'tests', 'journeys', 'evidence-reporter.ts')],
    [
      'json',
      { outputFile: path.join(repoRoot, 'journeys-report', 'report.json') },
    ],
  ],
  expect: {
    timeout: 15_000,
    toHaveScreenshot: {
      maxDiffPixels: 100,
      animations: 'disabled',
      caret: 'hide',
      scale: 'css',
    },
  },
  webServer: {
    command: `pnpm build && pnpm exec next start -p ${PORT}`,
    cwd: repoRoot,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 480_000,
    env: { NEXT_TELEMETRY_DISABLED: '1' },
  },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    colorScheme: 'dark',
    locale: 'en-US',
    timezoneId: 'UTC',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // Every CI run keeps a recording for review; small frames bound its size.
    video: {
      mode: process.env.CI ? 'on' : 'retain-on-failure',
      size: { width: 640, height: 400 },
    },
  },
  // `chromium` runs the whole suite. The others run only the layout smoke test
  // that fits their orientation (tests/journeys/layout.spec.ts).
  projects: [
    {
      name: 'chromium',
      grepInvert: /@portrait/,
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
    smoke('desktop-1440', 1440, 900),
    smoke('laptop-1024', 1024, 768),
    smoke('phone-landscape-844', 844, 390, true),
    smoke('phone-landscape-740', 740, 360, true),
    smoke('phone-portrait-390', 390, 844, true),
    smoke('phone-portrait-360', 360, 640, true),
  ],
});
