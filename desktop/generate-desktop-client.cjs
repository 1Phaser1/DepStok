const { spawnSync } = require('node:child_process');
const path = require('node:path');

const rootDir = path.resolve(__dirname, '..');
const backendDir = path.join(rootDir, 'backend');

const command = process.platform === 'win32' ? 'cmd.exe' : 'npm';
const args =
  process.platform === 'win32'
    ? ['/d', '/s', '/c', 'npm exec -- prisma generate --schema prisma/schema.desktop.prisma']
    : ['exec', '--', 'prisma', 'generate', '--schema', 'prisma/schema.desktop.prisma'];

const result = spawnSync(command, args, {
  cwd: backendDir,
  env: {
    ...process.env,
    DATABASE_URL: process.env.DATABASE_URL || 'file:depostok.db'
  },
  stdio: 'inherit'
});

if (result.error) {
  console.error(result.error.message);
}

if (result.status !== 0) {
  process.exit(result.status || 1);
}
