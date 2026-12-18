export class DiffViewer {
  constructor(container, app) {
    this.container = container;
    this.app = app;
  }

  escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  render() {
    const { diffContent, diffHeader, selectedFile, selectedCommit } = this.app.state;

    if (!selectedFile && !selectedCommit) {
      this.container.innerHTML = `
        <div class="diff-empty-state">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
            <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            <line x1="9" y1="9" x2="15" y2="9"/>
            <line x1="9" y1="13" x2="15" y2="13"/>
            <line x1="9" y1="17" x2="11" y2="17"/>
          </svg>
          <div>Select a file or commit to view the diff</div>
        </div>
      `;
      return;
    }

    const lines = diffContent.split('\n');
    const formattedLines = lines.map(line => {
      let className = 'diff-line';
      
      if (line.startsWith('@@')) {
        className = 'diff-line header';
      } else if (line.startsWith('+') && !line.startsWith('+++')) {
        className = 'diff-line added';
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        className = 'diff-line removed';
      } else if (line.startsWith('diff --git') || line.startsWith('---') || line.startsWith('+++') || line.startsWith('index ')) {
        className = 'diff-line header';
      }
      
      return `<span class="${className}">${this.escapeHtml(line)}</span>`;
    }).join('\n');

    this.container.innerHTML = `
      <div class="diff-header-bar">
        <div class="diff-file-name" title="${diffHeader}">${diffHeader}</div>
      </div>
      <div class="diff-body">${formattedLines}</div>
    `;
  }
}
