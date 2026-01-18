const { app, BrowserWindow, ipcMain, Menu, Tray, shell } = require('electron');
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const os = require('os');
const http = require('http');

let mainWindow = null;
let tray = null;
let consoleProcess = null;
const isDev = process.argv.includes('--dev');

const CUE_DB_PATH = path.join(os.homedir(), '.cue', 'cue.db');
const CONSOLE_URL = 'http://localhost:3442';
const CONSOLE_PORT = 3442;
const MAX_STARTUP_RETRIES = 30;
const RETRY_INTERVAL = 1000;

function checkServerAvailable(port) {
  return new Promise((resolve) => {
    const req = http.get(`http://localhost:${port}`, (res) => {
      resolve(true);
    });
    req.on('error', () => {
      resolve(false);
    });
    req.setTimeout(1000, () => {
      req.destroy();
      resolve(false);
    });
  });
}

async function waitForServer(port, maxRetries = MAX_STARTUP_RETRIES) {
  for (let i = 0; i < maxRetries; i++) {
    const available = await checkServerAvailable(port);
    if (available) {
      console.log(`Server is ready on port ${port}`);
      return true;
    }
    console.log(`Waiting for server... (${i + 1}/${maxRetries})`);
    await new Promise(resolve => setTimeout(resolve, RETRY_INTERVAL));
  }
  return false;
}

function startConsoleProcess() {
  return new Promise((resolve, reject) => {
    console.log('Starting cue-console process...');
    
    const cueConsoleEntry = path.join(__dirname, '../../node_modules/cue-console/bin/cue-console.js');
    const args = [cueConsoleEntry, 'start', '--port', CONSOLE_PORT.toString()];
    
    consoleProcess = spawn(process.execPath, args, {
      stdio: ['ignore', 'pipe', 'pipe'],
      detached: false,
      env: { ...process.env, PORT: CONSOLE_PORT.toString() }
    });
    
    consoleProcess.stdout.on('data', (data) => {
      console.log(`[cue-console] ${data.toString().trim()}`);
    });
    
    consoleProcess.stderr.on('data', (data) => {
      console.error(`[cue-console] ${data.toString().trim()}`);
    });
    
    consoleProcess.on('error', (error) => {
      console.error('Failed to start cue-console:', error);
      reject(error);
    });
    
    consoleProcess.on('exit', (code, signal) => {
      console.log(`cue-console process exited with code ${code}, signal ${signal}`);
      consoleProcess = null;
    });
    
    setTimeout(() => {
      if (consoleProcess && !consoleProcess.killed) {
        resolve(consoleProcess);
      } else {
        reject(new Error('Process failed to start'));
      }
    }, 2000);
  });
}

function stopConsoleProcess() {
  if (consoleProcess && !consoleProcess.killed) {
    console.log('Stopping cue-console process...');
    consoleProcess.kill('SIGTERM');
    consoleProcess = null;
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
      sandbox: true
    },
    icon: path.join(__dirname, '../../assets/icon.png'),
    title: 'CueMe - Human Agent Protocol Console',
    backgroundColor: '#1f2937'
  });

  mainWindow.loadURL(CONSOLE_URL);

  if (isDev) {
    mainWindow.webContents.openDevTools();
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        {
          label: 'Reload',
          accelerator: 'CmdOrCtrl+R',
          click: () => {
            if (mainWindow) mainWindow.reload();
          }
        },
        { type: 'separator' },
        {
          label: 'Quit',
          accelerator: 'CmdOrCtrl+Q',
          click: () => {
            app.quit();
          }
        }
      ]
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' }
      ]
    },
    {
      label: 'View',
      submenu: [
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' }
      ]
    },
    {
      label: 'Window',
      submenu: [
        { role: 'minimize' },
        { role: 'close' }
      ]
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation',
          click: () => {
            shell.openExternal('https://github.com/nmhjklnm/cue-stack');
          }
        },
        {
          label: 'Report Issue',
          click: () => {
            shell.openExternal('https://github.com/nmhjklnm/cueme-app/issues');
          }
        }
      ]
    }
  ];

  if (isDev) {
    template[2].submenu.push(
      { type: 'separator' },
      { role: 'toggleDevTools' }
    );
  }

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

function createTray() {
  const trayIconPath = path.join(__dirname, '../../assets/tray-icon.png');
  
  if (fs.existsSync(trayIconPath)) {
    tray = new Tray(trayIconPath);
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show CueMe',
        click: () => {
          if (mainWindow) {
            mainWindow.show();
            mainWindow.focus();
          } else {
            createWindow();
          }
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.quit();
        }
      }
    ]);
    
    tray.setToolTip('CueMe - Human Agent Protocol Console');
    tray.setContextMenu(contextMenu);
    
    tray.on('click', () => {
      if (mainWindow) {
        mainWindow.isVisible() ? mainWindow.hide() : mainWindow.show();
      } else {
        createWindow();
      }
    });
  }
}

ipcMain.handle('get-db-path', () => {
  return CUE_DB_PATH;
});

ipcMain.handle('check-db-exists', () => {
  return fs.existsSync(CUE_DB_PATH);
});

ipcMain.handle('get-app-info', () => {
  return {
    name: app.getName(),
    version: app.getVersion(),
    platform: process.platform,
    arch: process.arch,
    electronVersion: process.versions.electron,
    nodeVersion: process.versions.node
  };
});

app.whenReady().then(async () => {
  try {
    const serverAlreadyRunning = await checkServerAvailable(CONSOLE_PORT);
    
    if (!serverAlreadyRunning) {
      console.log('cue-console not running, starting it...');
      await startConsoleProcess();
      
      const serverReady = await waitForServer(CONSOLE_PORT);
      if (!serverReady) {
        console.error('Failed to start cue-console server');
        app.quit();
        return;
      }
    } else {
      console.log('cue-console is already running');
    }
    
    createWindow();
    createTray();
  } catch (error) {
    console.error('Error during startup:', error);
    app.quit();
  }

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  if (mainWindow) {
    mainWindow.removeAllListeners('close');
  }
  stopConsoleProcess();
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled rejection at:', promise, 'reason:', reason);
});
