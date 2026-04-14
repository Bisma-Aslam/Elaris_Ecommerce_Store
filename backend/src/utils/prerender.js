const path = require('path');
const fs = require('fs');
const { spawn } = require('child_process');

const customersDir = path.resolve(__dirname, '../../../customers');
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm';

let isRunning = false;
let hasPendingRequest = false;
let runCount = 0;

const logPrefix = '[Prerender]';

const resolveCommandArgs = () => {
  const buildIndex = path.join(customersDir, 'build', 'index.html');
  if (fs.existsSync(buildIndex)) {
    return ['run', 'prerender'];
  }

  console.warn(
    `${logPrefix} Build output missing. Falling back to full customer build before prerender.`
  );
  return ['run', 'build'];
};

function launchPrerender() {
  const runId = ++runCount;
  const args = resolveCommandArgs();
  console.info(`${logPrefix} Starting prerender run #${runId} (${args.join(' ')})`);

  const child = spawn(npmCommand, args, {
    cwd: customersDir,
    shell: true,
    stdio: ['ignore', 'inherit', 'inherit'],
    env: {
      ...process.env,
      NODE_ENV: 'production',
    },
  });

  child.on('close', (code, signal) => {
    isRunning = false;
    if (code === 0) {
      console.info(`${logPrefix} Prerender run #${runId} completed successfully.`);
    } else {
      console.error(`${logPrefix} Prerender run #${runId} failed with code ${code}${signal ? ` (signal: ${signal})` : ''}`);
    }

    if (hasPendingRequest) {
      hasPendingRequest = false;
      queueMicrotask(schedulePrerender);
    }
  });
}

function schedulePrerender() {
  if (isRunning) {
    hasPendingRequest = true;
    return;
  }

  isRunning = true;
  launchPrerender();
}

module.exports = {
  schedulePrerender,
};
