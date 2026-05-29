const { app, BrowserWindow, dialog, shell } = require('electron');
const { spawn } = require('node:child_process');
const fs = require('node:fs');
const http = require('node:http');
const net = require('node:net');
const path = require('node:path');

let mainWindow = null;
let staticServer = null;
let backendProcess = null;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

function getFrontendDistPath() {
  return path.join(app.getAppPath(), 'frontend', 'dist');
}

function toPrismaSqliteUrl(filePath) {
  return `file:${filePath.replace(/\\/g, '/')}`;
}

function getDesktopDataPaths() {
  const dataRoot = path.join(app.getPath('appData'), 'DepoStok');
  return {
    dataRoot,
    databasePath: path.join(dataRoot, 'depostok.db'),
    uploadRoot: path.join(dataRoot, 'uploads'),
    logRoot: path.join(dataRoot, 'logs')
  };
}

function ensureDirectory(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function sendFile(response, filePath) {
  const extension = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[extension] || 'application/octet-stream';

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Dosya bulunamadi.');
      return;
    }

    response.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache'
    });
    response.end(data);
  });
}

function createStaticFrontendServer(rootDir) {
  const root = path.resolve(rootDir);

  return new Promise((resolve, reject) => {
    const server = http.createServer((request, response) => {
      const requestUrl = new URL(request.url || '/', 'http://127.0.0.1');
      const decodedPath = decodeURIComponent(requestUrl.pathname);
      const requestedPath = decodedPath === '/' ? '/login' : decodedPath;
      const candidatePath = path.resolve(root, `.${requestedPath}`);

      let filePath = path.join(root, 'index.html');
      if (candidatePath.startsWith(root) && fs.existsSync(candidatePath)) {
        const stat = fs.statSync(candidatePath);
        if (stat.isFile()) {
          filePath = candidatePath;
        }
      }

      sendFile(response, filePath);
    });

    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve({
        server,
        url: `http://127.0.0.1:${address.port}/login`
      });
    });
  });
}

async function resolveAppUrl() {
  if (!app.isPackaged) {
    return process.env.DEPOSTOK_DESKTOP_URL || 'http://localhost:5173';
  }

  const distPath = getFrontendDistPath();
  const indexPath = path.join(distPath, 'index.html');

  if (!fs.existsSync(indexPath)) {
    dialog.showErrorBox(
      'DepoStok',
      'Frontend build dosyasi bulunamadi. Once npm run desktop:package komutunu calistirin.'
    );
    app.quit();
    return null;
  }

  const frontendServer = await createStaticFrontendServer(distPath);
  staticServer = frontendServer.server;
  return frontendServer.url;
}

function getFreePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      const port = address.port;
      server.close(() => resolve(port));
    });
  });
}

function waitForHttp(url, timeoutMs = 60000) {
  const startedAt = Date.now();

  return new Promise((resolve, reject) => {
    const check = () => {
      const request = http.get(url, (response) => {
        response.resume();
        if (response.statusCode < 500) {
          resolve();
          return;
        }
        retry();
      });

      request.setTimeout(1000, () => {
        request.destroy();
        retry();
      });
      request.once('error', retry);
    };

    const retry = () => {
      if (Date.now() - startedAt > timeoutMs) {
        reject(new Error('Backend zamaninda baslatilamadi.'));
        return;
      }
      setTimeout(check, 1000);
    };

    check();
  });
}

async function startManagedBackend(frontendUrl) {
  if (!app.isPackaged && process.env.DEPOSTOK_MANAGED_BACKEND !== 'true') {
    return process.env.DEPOSTOK_API_URL || 'http://localhost:5000';
  }

  const backendScript = path.join(app.getAppPath(), 'backend', 'dist', 'src', 'main.js');
  if (!fs.existsSync(backendScript)) {
    dialog.showErrorBox(
      'DepoStok',
      'Backend build dosyasi bulunamadi. Once npm run desktop:build komutunu calistirin.'
    );
    app.quit();
    return null;
  }

  const paths = getDesktopDataPaths();
  ensureDirectory(paths.dataRoot);
  ensureDirectory(paths.uploadRoot);
  ensureDirectory(paths.logRoot);

  const port = await getFreePort();
  const apiBaseUrl = `http://127.0.0.1:${port}`;
  const stdoutPath = path.join(paths.logRoot, 'backend.out.log');
  const stderrPath = path.join(paths.logRoot, 'backend.err.log');
  const stdout = fs.openSync(stdoutPath, 'a');
  const stderr = fs.openSync(stderrPath, 'a');

  backendProcess = spawn(process.execPath, [backendScript], {
    cwd: path.dirname(backendScript),
    env: {
      ...process.env,
      ELECTRON_RUN_AS_NODE: '1',
      DEPOSTOK_DESKTOP: 'true',
      DATABASE_URL: toPrismaSqliteUrl(paths.databasePath),
      UPLOAD_ROOT: paths.uploadRoot,
      JWT_SECRET: process.env.JWT_SECRET || 'depostok_desktop_super_secret_key',
      PORT: String(port),
      FRONTEND_URL: frontendUrl
    },
    stdio: ['ignore', stdout, stderr],
    windowsHide: true
  });

  backendProcess.once('exit', (code) => {
    if (code !== 0 && !app.isQuitting) {
      dialog.showErrorBox('DepoStok', 'Backend beklenmedik sekilde kapandi.');
    }
  });

  await waitForHttp(`${apiBaseUrl}/auth/me`);
  return apiBaseUrl;
}

async function createWindow() {
  const appUrl = await resolveAppUrl();
  if (!appUrl) {
    return;
  }

  const apiBaseUrl = await startManagedBackend(appUrl);
  if (!apiBaseUrl) {
    return;
  }

  process.env.DEPOSTOK_API_URL = apiBaseUrl;

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1100,
    minHeight: 720,
    title: 'DepoStok',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  await mainWindow.loadURL(appUrl);
}

app.whenReady().then(async () => {
  await createWindow();

  app.on('activate', async () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      await createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  app.isQuitting = true;
  if (backendProcess) {
    backendProcess.kill();
    backendProcess = null;
  }
  if (staticServer) {
    staticServer.close();
    staticServer = null;
  }
});
