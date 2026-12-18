# GitSpider

A lightweight, desktop Git repository management client built with Electron, native ES Modules, and a modular, themeable UI.

## Features

- **Repository Management**: Open local Git repositories, view up to 5 recent repositories, or initialize a new repository (`git init`) in an existing folder.
- **Branch Explorer**: View local and remote branches, switch branches with a click, and create new branches via a modal dialog.
- **Commit History**: Browse the recent commit log (hash, message, author, date) and inspect full commit diffs (`git show`).
- **Working Copy & Staging**: View staged and unstaged/untracked files with status badges, stage/unstage individual files, discard local changes, and create commits.
- **Diff Viewer**: Line-by-line diff view with syntax highlighting for additions, deletions, and hunk headers.
- **Theme-Ready Styling**: CSS custom properties isolated into separate theme files (`theme-dark.css`, `theme-light.css`).

## Prerequisites

- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Git](https://git-scm.com/) installed and available on your system `PATH`

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the application:**
   ```bash
   npm start
   ```

3. **Run automated tests:**
   ```bash
   npm test
   ```

## Project Structure

```text
GitSpider/
├── main.js                     # Electron main process & IPC handlers
├── preload.cjs                 # Secure contextBridge API for the renderer
├── git-service.js              # Git CLI wrapper using child_process.execFile
├── package.json                # Project metadata, scripts, and dependencies
├── tests/
│   └── app.spec.js             # Playwright E2E test for Electron launch & UI
└── renderer/
    ├── index.html              # Application HTML shell
    ├── index.js                # Root App controller and state manager
    ├── components/             # Native ES Module UI components
    │   ├── RepositorySelector.js
    │   ├── Sidebar.js
    │   ├── HistoryList.js
    │   ├── ChangesPanel.js
    │   └── DiffViewer.js
    └── styles/                 # Layout and theme stylesheets
        ├── base.css
        ├── theme-dark.css
        └── theme-light.css
```

## Architecture Notes

- **Security**: The renderer runs with `contextIsolation: true` and `nodeIntegration: false`, communicating with Node/Git strictly through IPC methods exposed in `preload.cjs`.
- **No Native Git Addons**: Git operations are executed against the system `git` binary via `child_process.execFile`, avoiding native C++ module rebuild issues across Electron versions.

## Roadmap

- Remote operations and authentication (Fetch, Pull, Push, Clone via HTTPS/SSH)
- Theme switcher UI in the app
- Zero external Git dependency (bundled Git binary or `isomorphic-git`)
- Packaging and automated CI/CD workflows (ESLint, unit tests, `electron-builder`)

## License

ISC
