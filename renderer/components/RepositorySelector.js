export class RepositorySelector {
  constructor(container, app, showInit = false) {
    this.container = container;
    this.app = app;
    this.showInit = showInit;
  }

  getRecentRepos() {
    try {
      const data = localStorage.getItem('recentRepos');
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  addRecentRepo(path) {
    let list = this.getRecentRepos();
    list = list.filter(p => p !== path); // remove duplicates
    list.unshift(path); // add to top
    if (list.length > 5) {
      list = list.slice(0, 5); // limit to 5
    }
    localStorage.setItem('recentRepos', JSON.stringify(list));
  }

  render() {
    const recents = this.getRecentRepos();

    // If successfully opened, save to recents list
    if (this.app.state.repoPath && this.app.state.isRepository) {
      this.addRecentRepo(this.app.state.repoPath);
    }

    if (this.showInit) {
      this.container.innerHTML = `
        <div class="repo-card">
          <h1>GitSpider</h1>
          <p>The selected folder is not a Git repository.</p>
          <div class="repo-actions" style="margin-bottom: 20px;">
            <div style="font-family: monospace; font-size: 0.8rem; background: var(--bg-primary); padding: 8px 12px; border-radius: 6px; border: 1px solid var(--border-color); word-break: break-all; margin-bottom: 12px;">
              ${this.app.state.repoPath}
            </div>
            <button class="btn-primary" id="btn-git-init">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
              Initialize Git Repository
            </button>
            <button class="btn-secondary" id="btn-open-other">
              Choose Another Folder
            </button>
          </div>
        </div>
      `;

      document.getElementById('btn-git-init').addEventListener('click', () => {
        this.app.initializeGitRepo();
      });

      document.getElementById('btn-open-other').addEventListener('click', () => {
        this.app.selectDirectory();
      });
      return;
    }

    // Default welcome view
    let recentsHTML = '';
    if (recents.length > 0) {
      recentsHTML = `
        <div style="margin-top: 32px; text-align: left;">
          <h3 style="font-size: 0.75rem; text-transform: uppercase; letter-spacing: 1px; color: var(--text-muted); margin-bottom: 12px; font-weight: 700;">Recent Repositories</h3>
          <div style="display: flex; flex-direction: column; gap: 8px;">
            ${recents.map((path, idx) => `
              <div class="recent-repo-item" data-path="${path}" style="padding: 10px 14px; background: rgba(255,255,255,0.02); border: 1px solid var(--border-color); border-radius: 6px; font-family: monospace; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; display: flex; justify-content: space-between; align-items: center; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                <span style="overflow: hidden; text-overflow: ellipsis; max-width: 90%; color: var(--text-secondary);">${path}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    }

    this.container.innerHTML = `
      <div class="repo-card">
        <h1>GitSpider</h1>
        <p>A lightweight, elegant client for managing your git repositories.</p>
        <div class="repo-actions">
          <button class="btn-primary" id="btn-select-dir">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"/></svg>
            Open Local Repository
          </button>
        </div>
        ${recentsHTML}
      </div>
    `;

    document.getElementById('btn-select-dir').addEventListener('click', () => {
      this.app.selectDirectory();
    });

    // Setup recent items listeners
    this.container.querySelectorAll('.recent-repo-item').forEach(item => {
      item.addEventListener('click', () => {
        const path = item.getAttribute('data-path');
        this.app.openRepository(path);
      });
      // Add simple hover effect dynamically if needed, or rely on CSS
      item.addEventListener('mouseenter', () => {
        item.style.borderColor = 'var(--accent-primary)';
        item.style.backgroundColor = 'rgba(255, 255, 255, 0.05)';
        item.style.transform = 'translateX(2px)';
      });
      item.addEventListener('mouseleave', () => {
        item.style.borderColor = 'var(--border-color)';
        item.style.backgroundColor = 'rgba(255, 255, 255, 0.02)';
        item.style.transform = 'translateX(0)';
      });
    });
  }
}
