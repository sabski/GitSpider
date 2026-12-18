import { execFile } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';

const execFilePromise = promisify(execFile);

async function runGit(repoPath, args) {
  try {
    const { stdout, stderr } = await execFilePromise('git', args, {
      cwd: repoPath,
      maxBuffer: 10 * 1024 * 1024, // 10MB
      env: { ...process.env, LANG: 'en_US.UTF-8' } // Force English outputs for parsing
    });
    return { success: true, stdout, stderr };
  } catch (err) {
    return {
      success: false,
      error: err.message,
      stdout: err.stdout || '',
      stderr: err.stderr || ''
    };
  }
}

export const GitService = {
  async init(repoPath) {
    const result = await runGit(repoPath, ['init']);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  },

  async status(repoPath) {
    // Check if the directory is a git repository first
    const checkGit = await runGit(repoPath, ['rev-parse', '--is-inside-work-tree']);
    if (!checkGit.success) {
      return { isRepository: false };
    }

    const result = await runGit(repoPath, ['status', '--porcelain', '-b']);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }

    const lines = result.stdout.split('\n');
    let branch = 'no-branch';
    const files = [];

    for (const line of lines) {
      if (!line.trim()) continue;

      if (line.startsWith('## ')) {
        const branchPart = line.substring(3).trim();
        branch = branchPart.split('...')[0].trim();
        if (branch.startsWith('Initial commit on ') || branch.startsWith('No commits yet on ')) {
          branch = branch.replace('Initial commit on ', '').replace('No commits yet on ', '').trim();
        }
        continue;
      }

      const indexStatus = line[0];
      const workTreeStatus = line[1];
      const file = line.substring(3).trim();

      // Clean up potential quotes if git status prints quoted paths
      const cleanedFile = file.replace(/^"|"$/g, '');

      files.push({
        name: cleanedFile,
        indexStatus,
        workTreeStatus,
        isStaged: indexStatus !== ' ' && indexStatus !== '?',
        isUnstaged: workTreeStatus !== ' ' || indexStatus === '?',
        isUntracked: indexStatus === '?' && workTreeStatus === '?'
      });
    }

    return {
      isRepository: true,
      branch,
      files
    };
  },

  async log(repoPath) {
    // Get commit log. Uses a custom separator to avoid splitting issues.
    const result = await runGit(repoPath, [
      'log',
      '--pretty=format:%h||%an||%ad||%s',
      '--date=short',
      '-n',
      '100'
    ]);
    if (!result.success) {
      // If no commits yet (empty repository), git log returns error
      return [];
    }

    return result.stdout
      .split('\n')
      .filter(Boolean)
      .map(line => {
        const [hash, author, date, message] = line.split('||');
        return { hash, author, date, message };
      });
  },

  async show(repoPath, hash) {
    const result = await runGit(repoPath, ['show', hash]);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return result.stdout;
  },

  async diff(repoPath, file, staged) {
    // If the file is untracked, we manually construct a diff of all additions
    const statusResult = await this.status(repoPath);
    const fileStatus = statusResult.files?.find(f => f.name === file);

    if (fileStatus && fileStatus.isUntracked) {
      try {
        const fullPath = path.join(repoPath, file);
        const content = await fs.readFile(fullPath, 'utf8');
        const lines = content.split('\n');
        const diffLines = [
          `diff --git a/${file} b/${file}`,
          'new file mode 100644',
          '--- /dev/null',
          `+++ b/${file}`,
          `@@ -0,0 +1,${lines.length} @@`
        ];
        for (const line of lines) {
          diffLines.push(`+${line}`);
        }
        return diffLines.join('\n');
      } catch (err) {
        return `Error generating diff for untracked file: ${err.message}`;
      }
    }

    // Otherwise, perform a standard git diff
    const args = ['diff'];
    if (staged) {
      args.push('--cached');
    }
    args.push('--', file);

    const result = await runGit(repoPath, args);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return result.stdout;
  },

  async add(repoPath, file) {
    const result = await runGit(repoPath, ['add', '--', file]);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  },

  async restore(repoPath, file, staged) {
    const args = ['restore'];
    if (staged) {
      args.push('--staged');
    }
    args.push('--', file);

    const result = await runGit(repoPath, args);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  },

  async commit(repoPath, message) {
    const result = await runGit(repoPath, ['commit', '-m', message]);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  },

  async getBranches(repoPath) {
    const result = await runGit(repoPath, ['branch', '-a']);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }

    return result.stdout
      .split('\n')
      .filter(line => line.trim())
      .map(line => {
        const isCurrent = line.startsWith('*');
        const cleaned = line.replace(/^\*/, '').trim();
        const isRemote = cleaned.startsWith('remotes/');
        const name = isRemote ? cleaned.replace(/^remotes\//, '') : cleaned;
        return { name, isCurrent, isRemote };
      });
  },

  async checkout(repoPath, branchName) {
    // If remote, we may need to create a local tracking branch or checkout directly
    const args = ['checkout', branchName];
    const result = await runGit(repoPath, args);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  },

  async createBranch(repoPath, branchName) {
    const result = await runGit(repoPath, ['checkout', '-b', branchName]);
    if (!result.success) {
      throw new Error(result.stderr || result.error);
    }
    return { success: true };
  }
};
