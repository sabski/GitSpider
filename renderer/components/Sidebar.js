export class Sidebar {
  constructor(container, app) {
    this.container = container;
    this.app = app;
  }

  showCreateBranchModal() {
    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
      <div class="modal-content">
        <div class="modal-title">Create New Branch</div>
        <input type="text" id="new-branch-name" class="modal-input" placeholder="e.g. feature/cool-stuff" autofocus />
        <div class="modal-buttons">
          <button class="btn-cancel" id="btn-modal-cancel">Cancel</button>
          <button class="btn-confirm" id="btn-modal-confirm">Create Branch</button>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
    const input = document.getElementById('new-branch-name');
    input.focus();

    // Event handlers
    const closeModal = () => modal.remove();
    
    document.getElementById('btn-modal-cancel').addEventListener('click', closeModal);
    
    const handleConfirm = async () => {
      const name = input.value.trim();
      if (!name) return;
      
      try {
        const res = await window.api.createBranch(this.app.state.repoPath, name);
        if (res.success) {
          closeModal();
          await this.app.refresh();
        } else {
          alert(`Error creating branch: ${res.error}`);
        }
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    };

    document.getElementById('btn-modal-confirm').addEventListener('click', handleConfirm);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleConfirm();
      if (e.key === 'Escape') closeModal();
    });
  }

  render() {
    const { repoPath, branch, branches } = this.app.state;
    // Extract base folder name from absolute path
    const folderName = repoPath ? repoPath.substring(repoPath.lastIndexOf('\\') + 1).substring(repoPath.lastIndexOf('/') + 1) : '';

    const localBranches = branches.filter(b => !b.isRemote);
    const remoteBranches = branches.filter(b => b.isRemote);

    this.container.innerHTML = `
      <div class="sidebar-header">
        <div class="repo-name" title="${repoPath}">${folderName}</div>
        <button id="btn-close-repo" title="Close Repository">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/></svg>
        </button>
      </div>
      <div class="sidebar-content">
        <div class="sidebar-section">
          <div class="sidebar-section-header">
            <span>Branches</span>
            <button id="btn-add-branch" title="Create New Branch">+</button>
          </div>
          <ul class="branch-list">
            ${localBranches.map(b => `
              <li class="branch-item ${b.isCurrent ? 'active' : ''}" data-branch="${b.name}">
                <span class="branch-icon">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
                </span>
                <span>${b.name}</span>
              </li>
            `).join('')}
          </ul>
        </div>
        
        ${remoteBranches.length > 0 ? `
          <div class="sidebar-section">
            <div class="sidebar-section-header">
              <span>Remote Branches</span>
            </div>
            <ul class="branch-list">
              ${remoteBranches.map(b => `
                <li class="branch-item" data-branch="${b.name}" style="opacity: 0.65;">
                  <span class="branch-icon">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/></svg>
                  </span>
                  <span>${b.name}</span>
                </li>
              `).join('')}
            </ul>
          </div>
        ` : ''}
      </div>
    `;

    // Setup event listeners
    document.getElementById('btn-close-repo').addEventListener('click', () => {
      this.app.closeRepository();
    });

    document.getElementById('btn-add-branch').addEventListener('click', () => {
      this.showCreateBranchModal();
    });

    this.container.querySelectorAll('.branch-item').forEach(item => {
      item.addEventListener('click', async () => {
        const branchName = item.getAttribute('data-branch');
        if (branchName === branch) return; // already active

        try {
          const res = await window.api.checkout(repoPath, branchName);
          if (res.success) {
            await this.app.refresh();
          } else {
            alert(`Failed to checkout branch: ${res.error}`);
          }
        } catch (err) {
          alert(`Error switching branch: ${err.message}`);
        }
      });
    });
  }
}
