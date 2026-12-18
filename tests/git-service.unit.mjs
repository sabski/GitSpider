import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { GitService } from '../git-service.js';

const execFileAsync = promisify(execFile);

describe('GitService', () => {
  let tempDir;

  before(async () => {
    tempDir = await fs.mkdtemp(path.join(os.tmpdir(), 'gitspider-test-'));
  });

  after(async () => {
    if (tempDir) {
      await fs.rm(tempDir, { recursive: true, force: true });
    }
  });

  it('reports non-repository before git init', async () => {
    const status = await GitService.status(tempDir);
    assert.equal(status.isRepository, false);
  });

  it('initializes a repo, stages, commits, and lists history and branches', async () => {
    const initRes = await GitService.init(tempDir);
    assert.equal(initRes.success, true);

    // Configure local git user for commits in CI environments
    await execFileAsync('git', ['config', 'user.name', 'GitSpider Test'], { cwd: tempDir });
    await execFileAsync('git', ['config', 'user.email', 'test@gitspider.local'], { cwd: tempDir });

    const testFile = path.join(tempDir, 'hello.txt');
    await fs.writeFile(testFile, 'hello world\n', 'utf8');

    let status = await GitService.status(tempDir);
    assert.equal(status.isRepository, true);
    assert.equal(status.files.length, 1);
    assert.equal(status.files[0].name, 'hello.txt');
    assert.equal(status.files[0].isUntracked, true);

    const diff = await GitService.diff(tempDir, 'hello.txt', false);
    assert.match(diff, /\+hello world/);

    await GitService.add(tempDir, 'hello.txt');
    status = await GitService.status(tempDir);
    assert.equal(status.files[0].isStaged, true);

    const commitRes = await GitService.commit(tempDir, 'Initial commit');
    assert.equal(commitRes.success, true);

    const log = await GitService.log(tempDir);
    assert.equal(log.length, 1);
    assert.equal(log[0].message, 'Initial commit');

    await GitService.createBranch(tempDir, 'feature/test');
    const branches = await GitService.getBranches(tempDir);
    const current = branches.find((b) => b.isCurrent);
    assert.equal(current?.name, 'feature/test');
  });
});
