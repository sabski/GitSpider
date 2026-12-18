const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  selectDir: () => ipcRenderer.invoke('git:select-dir'),
  init: (repoPath) => ipcRenderer.invoke('git:init', repoPath),
  status: (repoPath) => ipcRenderer.invoke('git:status', repoPath),
  log: (repoPath) => ipcRenderer.invoke('git:log', repoPath),
  show: (repoPath, hash) => ipcRenderer.invoke('git:show', repoPath, hash),
  diff: (repoPath, file, staged) => ipcRenderer.invoke('git:diff', repoPath, file, staged),
  add: (repoPath, file) => ipcRenderer.invoke('git:add', repoPath, file),
  restore: (repoPath, file, staged) => ipcRenderer.invoke('git:restore', repoPath, file, staged),
  commit: (repoPath, message) => ipcRenderer.invoke('git:commit', repoPath, message),
  getBranches: (repoPath) => ipcRenderer.invoke('git:get-branches', repoPath),
  checkout: (repoPath, branchName) => ipcRenderer.invoke('git:checkout', repoPath, branchName),
  createBranch: (repoPath, branchName) => ipcRenderer.invoke('git:create-branch', repoPath, branchName)
});
