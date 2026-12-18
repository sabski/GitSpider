export class ChangesPanel {
  constructor(container, app) {
    this.container = container;
    this.app = app;
    this.commitMessage = ''; // preserve typed message across renders
  }

  clearSelection() {
    this.container.querySelectorAll('.file-item').forEach(el => {
      el.classList.remove('selected');
    });
  }

  getStatusBadgeHTML(file) {
    if (file.isUntracked) return `<span class="file-status-badge untracked">untracked</span>`;
    
    // Status character mapping
    const statusChar = file.isStaged ? file.indexStatus : file.workTreeStatus;
    switch (statusChar) {
      case 'M':
        return `<span class="file-status-badge modified">modified</span>`;
      case 'A':
        return `<span class="file-status-badge added">added</span>`;
      case 'D':
        return `<span class="file-status-badge deleted">deleted</span>`;
      case 'R':
        return `<span class="file-status-badge modified">renamed</span>`;
      default:
        return `<span class="file-status-badge untracked">${statusChar}</span>`;
    }
  }

  render() {
    const { files, selectedFile, selectedFileIsStaged } = this.app.state;

    const stagedFiles = files.filter(f => f.isStaged);
    const unstagedFiles = files.filter(f => f.isUnstaged);

    let stagedContent = `
      <div style="font-size: 0.8rem; color: var(--text-muted); padding: 8px 12px; font-style: italic;">
        No staged changes.
      </div>
    `;

    if (stagedFiles.length > 0) {
      stagedContent = `
        <ul class="file-list">
          ${stagedFiles.map(f => `
            <li class="file-item ${selectedFile === f.name && selectedFileIsStaged ? 'selected' : ''}" data-file="${f.name}" data-staged="true">
              <div class="file-details">
                ${this.getStatusBadgeHTML(f)}
                <span class="file-name" title="${f.name}">${f.name}</span>
              </div>
              <div class="file-actions">
                <button class="action-btn unstage" data-file="${f.name}" title="Unstage File">-</button>
              </div>
            </li>
          `).join('')}
        </ul>
      `;
    }

    let unstagedContent = `
      <div style="font-size: 0.8rem; color: var(--text-muted); padding: 8px 12px; font-style: italic;">
        No unstaged changes.
      </div>
    `;

    if (unstagedFiles.length > 0) {
      unstagedContent = `
        <ul class="file-list">
          ${unstagedFiles.map(f => `
            <li class="file-item ${selectedFile === f.name && !selectedFileIsStaged ? 'selected' : ''}" data-file="${f.name}" data-staged="false">
              <div class="file-details">
                ${this.getStatusBadgeHTML(f)}
                <span class="file-name" title="${f.name}">${f.name}</span>
              </div>
              <div class="file-actions">
                <button class="action-btn stage" data-file="${f.name}" title="Stage File">+</button>
                <button class="action-btn discard" data-file="${f.name}" title="Discard Changes" style="color: var(--accent-danger);">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                </button>
              </div>
            </li>
          `).join('')}
        </ul>
      `;
    }

    const isCommitDisabled = stagedFiles.length === 0;

    this.container.innerHTML = `
      <div class="changes-header">
        <h2>Changes</h2>
      </div>
      <div class="changes-content">
        <div>
          <div class="file-group-header">
            <span>Staged (${stagedFiles.length})</span>
          </div>
          ${stagedContent}
        </div>
        <div>
          <div class="file-group-header">
            <span>Unstaged (${unstagedFiles.length})</span>
          </div>
          ${unstagedContent}
        </div>
      </div>
      <div class="commit-form">
        <textarea id="commit-msg-input" placeholder="Commit message..." required>${this.commitMessage}</textarea>
        <button class="btn-primary" id="btn-commit" ${isCommitDisabled ? 'disabled style="opacity: 0.5; cursor: not-allowed; box-shadow: none;"' : ''}>
          Commit (${stagedFiles.length} files)
        </button>
      </div>
    `;

    // Save commit message on input change
    const msgInput = document.getElementById('commit-msg-input');
    msgInput.addEventListener('input', () => {
      this.commitMessage = msgInput.value;
    });

    // File selection listeners
    this.container.querySelectorAll('.file-item').forEach(item => {
      item.addEventListener('click', (e) => {
        // Prevent click trigger if they clicked stage/unstage/discard buttons
        if (e.target.closest('.action-btn')) return;

        const file = item.getAttribute('data-file');
        const isStaged = item.getAttribute('data-staged') === 'true';
        this.app.loadDiff(file, isStaged);
      });
    });

    // Stage listeners
    this.container.querySelectorAll('.action-btn.stage').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const file = btn.getAttribute('data-file');
        try {
          await window.api.add(this.app.state.repoPath, file);
          await this.app.refresh();
        } catch (err) {
          alert(`Error staging file: ${err.message}`);
        }
      });
    });

    // Unstage listeners
    this.container.querySelectorAll('.action-btn.unstage').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const file = btn.getAttribute('data-file');
        try {
          // restore staged removes file from index
          await window.api.restore(this.app.state.repoPath, file, true);
          await this.app.refresh();
        } catch (err) {
          alert(`Error unstaging file: ${err.message}`);
        }
      });
    });

    // Discard listeners
    this.container.querySelectorAll('.action-btn.discard').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const file = btn.getAttribute('data-file');
        if (!confirm(`Are you sure you want to discard all local changes to ${file}? This cannot be undone.`)) {
          return;
        }
        try {
          // restore unstaged discards changes
          await window.api.restore(this.app.state.repoPath, file, false);
          await this.app.refresh();
        } catch (err) {
          alert(`Error discarding changes: ${err.message}`);
        }
      });
    });

    // Commit button listener
    const commitBtn = document.getElementById('btn-commit');
    if (commitBtn && !isCommitDisabled) {
      commitBtn.addEventListener('click', async () => {
        const msg = this.commitMessage.trim();
        if (!msg) {
          alert('Please enter a commit message.');
          return;
        }

        try {
          const res = await window.api.commit(this.app.state.repoPath, msg);
          if (res.success) {
            this.commitMessage = ''; // reset local cache
            await this.app.refresh();
          } else {
            alert(`Failed to commit: ${res.error}`);
          }
        } catch (err) {
          alert(`Error committing: ${err.message}`);
        }
      });
    }
  }
}
