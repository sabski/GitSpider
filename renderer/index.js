import { RepositorySelector } from './components/RepositorySelector.js';
import { Sidebar } from './components/Sidebar.js';
import { HistoryList } from './components/HistoryList.js';
import { ChangesPanel } from './components/ChangesPanel.js';
import { DiffViewer } from './components/DiffViewer.js';

class App {
  constructor() {
    this.state = {
      repoPath: null,
      isRepository: false,
      branch: '',
      files: [],
      commits: [],
      branches: [],
      selectedCommit: null,
      selectedFile: null,
      selectedFileIsStaged: false,
      diffContent: '',
      diffHeader: '',
      theme: 'dark'
    };

    this.container = document.getElementById('app');
  }

  async init() {
    // Attempt to open last repository
    const lastPath = localStorage.getItem('lastRepoPath');
    if (lastPath) {
      await this.openRepository(lastPath);
    } else {
      this.renderSelector();
    }
  }

  async openRepository(path) {
    this.state.repoPath = path;
    await this.refresh();
  }

  async closeRepository() {
    this.state.repoPath = null;
    this.state.isRepository = false;
    this.state.branch = '';
    this.state.files = [];
    this.state.commits = [];
    this.state.branches = [];
    this.state.selectedCommit = null;
    this.state.selectedFile = null;
    this.state.diffContent = '';
    this.state.diffHeader = '';
    localStorage.removeItem('lastRepoPath');
    this.renderSelector();
  }

  async initializeGitRepo() {
    if (!this.state.repoPath) return;
    try {
      const res = await window.api.init(this.state.repoPath);
      if (res.success) {
        await this.refresh();
      } else {
        alert(`Failed to initialize git repository: ${res.error}`);
      }
    } catch (err) {
      alert(`Error initializing repo: ${err.message}`);
    }
  }

  async refresh() {
    if (!this.state.repoPath) return;

    try {
      const statusRes = await window.api.status(this.state.repoPath);
      
      if (!statusRes.isRepository) {
        this.state.isRepository = false;
        this.state.files = [];
        this.state.commits = [];
        this.state.branches = [];
        this.renderSelector(true); // Show selector with "Initialize Repo" option
        return;
      }

      this.state.isRepository = true;
      this.state.branch = statusRes.branch;
      this.state.files = statusRes.files;
      localStorage.setItem('lastRepoPath', this.state.repoPath);

      // Fetch branches & logs
      this.state.branches = await window.api.getBranches(this.state.repoPath);
      this.state.commits = await window.api.log(this.state.repoPath);

      // If a file is currently selected, refresh its diff
      if (this.state.selectedFile) {
        // Double check if file is still modified
        const stillModified = this.state.files.find(f => f.name === this.state.selectedFile);
        if (stillModified) {
          // If stage status changed, we update our flag
          this.state.selectedFileIsStaged = stillModified.isStaged;
          await this.loadDiff(this.state.selectedFile, this.state.selectedFileIsStaged);
        } else {
          // File was committed or changes discarded
          this.state.selectedFile = null;
          this.state.diffContent = '';
          this.state.diffHeader = '';
        }
      } else if (this.state.selectedCommit) {
        await this.loadCommitDetails(this.state.selectedCommit);
      }

      this.renderWorkspace();
    } catch (err) {
      console.error(err);
      alert(`Error loading repository: ${err.message}`);
      this.closeRepository();
    }
  }

  async loadDiff(file, isStaged) {
    this.state.selectedCommit = null;
    this.state.selectedFile = file;
    this.state.selectedFileIsStaged = isStaged;
    this.state.diffHeader = file;
    try {
      this.state.diffContent = await window.api.diff(this.state.repoPath, file, isStaged);
    } catch (err) {
      this.state.diffContent = `Error loading diff: ${err.message}`;
    }
    this.diffViewer?.render();
    this.historyList?.clearSelection();
  }

  async loadCommitDetails(commitHash) {
    this.state.selectedFile = null;
    this.state.selectedCommit = commitHash;
    this.state.diffHeader = `Commit: ${commitHash}`;
    try {
      this.state.diffContent = await window.api.show(this.state.repoPath, commitHash);
    } catch (err) {
      this.state.diffContent = `Error loading commit detail: ${err.message}`;
    }
    this.diffViewer?.render();
    this.changesPanel?.clearSelection();
  }

  async selectDirectory() {
    const dir = await window.api.selectDir();
    if (dir) {
      await this.openRepository(dir);
    }
  }

  renderSelector(showInit = false) {
    this.container.innerHTML = '';
    const selectorContainer = document.createElement('div');
    selectorContainer.className = 'repo-selector-container';
    this.container.appendChild(selectorContainer);

    this.repoSelector = new RepositorySelector(selectorContainer, this, showInit);
    this.repoSelector.render();
  }

  renderWorkspace() {
    // Clear and build workspace layout if not present
    if (!this.container.querySelector('.sidebar')) {
      this.container.innerHTML = `
        <div class="sidebar" id="sidebar-mount"></div>
        <div class="main-workspace">
          <div class="history-container" id="history-mount"></div>
          <div class="diff-container" id="diff-mount"></div>
        </div>
        <div class="changes-panel" id="changes-mount"></div>
      `;

      // Instantiate subcomponents
      this.sidebar = new Sidebar(document.getElementById('sidebar-mount'), this);
      this.historyList = new HistoryList(document.getElementById('history-mount'), this);
      this.diffViewer = new DiffViewer(document.getElementById('diff-mount'), this);
      this.changesPanel = new ChangesPanel(document.getElementById('changes-mount'), this);
    }

    // Render/Refresh all components
    this.sidebar.render();
    this.historyList.render();
    this.diffViewer.render();
    this.changesPanel.render();
  }
}

// Bootstrap
document.addEventListener('DOMContentLoaded', () => {
  const app = new App();
  app.init();
});
