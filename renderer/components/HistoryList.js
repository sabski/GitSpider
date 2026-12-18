export class HistoryList {
  constructor(container, app) {
    this.container = container;
    this.app = app;
  }

  clearSelection() {
    this.container.querySelectorAll('.commit-item').forEach(el => {
      el.classList.remove('selected');
    });
  }

  render() {
    const { commits, selectedCommit } = this.app.state;

    let listContent = '';
    if (commits.length === 0) {
      listContent = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; color: var(--text-muted); font-size: 0.85rem; padding: 32px; text-align: center;">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="margin-bottom: 8px; opacity: 0.5;"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          No commits found.<br/>Staged changes and make your first commit!
        </div>
      `;
    } else {
      listContent = `
        <div class="commit-list">
          ${commits.map(c => `
            <div class="commit-item ${selectedCommit === c.hash ? 'selected' : ''}" data-hash="${c.hash}">
              <div class="commit-hash">${c.hash}</div>
              <div class="commit-info">
                <div class="commit-message" title="${c.message}">${c.message}</div>
                <div class="commit-meta">
                  <span class="commit-author" title="${c.author}">${c.author}</span>
                  <span>•</span>
                  <span>${c.date}</span>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `;
    }

    this.container.innerHTML = `
      <div class="panel-header">
        <h2>History</h2>
        <div class="panel-header-actions">
          <button id="btn-refresh-history" class="icon-btn" title="Refresh Repository">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M23 4v6h-6M1 20v-6h6"/><path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/></svg>
          </button>
        </div>
      </div>
      ${listContent}
    `;

    // Setup event listeners
    document.getElementById('btn-refresh-history').addEventListener('click', () => {
      this.app.refresh();
    });

    this.container.querySelectorAll('.commit-item').forEach(item => {
      item.addEventListener('click', () => {
        const hash = item.getAttribute('data-hash');
        this.app.loadCommitDetails(hash);
      });
    });
  }
}
