#!/usr/bin/env node
const { detect } = require('detect-port');
const { spawn } = require('child_process');

const DEFAULT_PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

(async () => {
  let port = DEFAULT_PORT;
  let found = false;
  for (let i = 0; i < 20; i++) {
    const _port = await detect(port);
    if (_port === port) {
      found = true;
      break;
    }
    port++;
  }
  if (!found) {
    console.error(
      `No available port found in range ${DEFAULT_PORT}-${DEFAULT_PORT + 19}.`
    );
    process.exit(1);
  }
  process.env.PORT = port;
  console.log(`\n[Farm RTS] Starting on port ${port}...`);
  // Run Next with this Node binary, so no shell is needed on any platform
  const nextBin = require.resolve('next/dist/bin/next');
  const child = spawn(process.execPath, [nextBin, 'dev'], {
    stdio: 'inherit',
    env: process.env,
  });
  child.on('exit', code => process.exit(code));
})();
