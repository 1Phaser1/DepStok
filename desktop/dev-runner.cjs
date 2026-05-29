const { spawn, spawnSync } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const frontendDir = path.join(rootDir, 'frontend');
const startedProcesses = [];
let isShuttingDown = false;

function npmCommand() {
  return process.platform === 'win32' ? 'npm.cmd' : 'npm';
}

function npmSpawnCommand(args) {
  if (process.platform !== 'win32') {
    return { command: 'npm', args };
  }

  return {
    command: 'cmd.exe',
    args: ['/d', '/s', '/c', `npm ${args.join(' ')}`]
  };
}

function runRequired(command, args, cwd, label) {
  console.log(`[DepoStok] ${label}...`);
  const result = spawnSync(command, args, {
    cwd,
    env: process.env,
    stdio: 'inherit'
  });

  if (result.status !== 0) {
    process.exit(result.status || 1);
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isHttpReady(url) {
  return new Promise((resolve) => {
    const request = http.get(url, (response) => {
      response.resume();
      resolve(response.statusCode < 500);
    });

    request.setTimeout(1000, () => {
      request.destroy();
      resolve(false);
    });
    request.once('error', () => resolve(false));
  });
}

async function waitForFrontend(timeoutMs = 120000) {
  const urls = ['http://localhost:5173', 'http://localhost:5174'];
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    for (const url of urls) {
      if (await isHttpReady(url)) {
        return url;
      }
    }
    await sleep(1000);
  }

  throw new Error('Frontend zamaninda acilmadi. Beklenen portlar: 5173 veya 5174');
}

function startNpmScript(cwd, scriptName, label, extraArgs = []) {
  console.log(`[DepoStok] ${label} baslatiliyor...`);
  const npm = npmSpawnCommand(['run', scriptName, ...extraArgs]);
  const child = spawn(npm.command, npm.args, {
    cwd,
    env: process.env,
    stdio: 'inherit'
  });

  startedProcesses.push(child);
  return child;
}

function killProcessTree(child) {
  if (!child || child.killed || !child.pid) {
    return;
  }

  if (process.platform === 'win32') {
    spawn('taskkill', ['/pid', String(child.pid), '/T', '/F'], { stdio: 'ignore' });
    return;
  }

  child.kill('SIGTERM');
}

function cleanup(exitCode = 0) {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;
  for (const child of [...startedProcesses].reverse()) {
    killProcessTree(child);
  }

  process.exit(exitCode);
}

async function main() {
  const buildBackend = npmSpawnCommand(['run', 'build', '--prefix', 'backend']);
  runRequired(buildBackend.command, buildBackend.args, rootDir, 'Backend build aliniyor');
  runRequired('node', ['desktop/generate-desktop-client.cjs'], rootDir, 'SQLite Prisma client uretiliyor');

  let frontendUrl = await waitForFrontend(2000).catch(() => null);
  if (!frontendUrl) {
    startNpmScript(frontendDir, 'dev', 'Frontend', ['--', '--host', '0.0.0.0']);
    frontendUrl = await waitForFrontend();
  }

  console.log(`[DepoStok] Electron frontend adresi: ${frontendUrl}`);
  const electronPath = require('electron');
  const electronProcess = spawn(electronPath, ['.'], {
    cwd: rootDir,
    env: {
      ...process.env,
      DEPOSTOK_DESKTOP_URL: frontendUrl,
      DEPOSTOK_MANAGED_BACKEND: 'true'
    },
    stdio: 'inherit'
  });

  startedProcesses.push(electronProcess);
  electronProcess.on('exit', (code) => cleanup(code || 0));
}

process.on('SIGINT', () => cleanup(0));
process.on('SIGTERM', () => cleanup(0));

main().catch((error) => {
  console.error(`[DepoStok] ${error.message}`);
  cleanup(1);
});
