import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import { GitService } from './git-service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));

  // Open developer tools in non-production mode if needed
  // mainWindow.webContents.openDevTools();
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

// IPC handlers
ipcMain.handle('git:select-dir', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
  });
  if (result.canceled) {
    return null;
  }
  return result.filePaths[0];
});

ipcMain.handle('git:init', async (event, repoPath) => {
  try {
    return await GitService.init(repoPath);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:status', async (event, repoPath) => {
  try {
    return await GitService.status(repoPath);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:log', async (event, repoPath) => {
  try {
    return await GitService.log(repoPath);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:show', async (event, repoPath, hash) => {
  try {
    return await GitService.show(repoPath, hash);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:diff', async (event, repoPath, file, staged) => {
  try {
    return await GitService.diff(repoPath, file, staged);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:add', async (event, repoPath, file) => {
  try {
    return await GitService.add(repoPath, file);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:restore', async (event, repoPath, file, staged) => {
  try {
    return await GitService.restore(repoPath, file, staged);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:commit', async (event, repoPath, message) => {
  try {
    return await GitService.commit(repoPath, message);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:get-branches', async (event, repoPath) => {
  try {
    return await GitService.getBranches(repoPath);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:checkout', async (event, repoPath, branchName) => {
  try {
    return await GitService.checkout(repoPath, branchName);
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle('git:create-branch', async (event, repoPath, branchName) => {
  try {
    return await GitService.createBranch(repoPath, branchName);
  } catch (err) {
    return { success: false, error: err.message };
  }
});
