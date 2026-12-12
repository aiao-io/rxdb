import { execFile } from 'node:child_process';
import { lstat } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);
const github =
  /^(?:https:\/\/github\.com\/|ssh:\/\/git@github\.com\/|git@github\.com:)([a-z\d-]+)\/([a-z\d_.-]+)\/?$/iu;

export function worktreeGit(directory, raw = false, { signal, fetch = false } = {}) {
  if (!isAbsolute(directory)) throw new Error('Select an absolute Git worktree directory');
  return async (...args) => {
    try {
      const { stdout } = await run(
        'git',
        [
          '--no-optional-locks',
          '--git-dir',
          join(directory, '.git'),
          '--work-tree',
          directory,
          '-c',
          'core.fsmonitor=false',
          ...(fetch ?
            ['-c', 'protocol.allow=never', '-c', 'protocol.https.allow=always', '-c', 'http.followRedirects=false']
          : []),
          ...args
        ],
        {
          cwd: directory,
          timeout: fetch ? 30_000 : 5000,
          signal,
          maxBuffer: raw ? 16 * 1024 : 4 * 1024 * 1024,
          ...(raw && { encoding: 'buffer' }),
          env: {
            PATH: process.env.PATH,
            GIT_CONFIG_NOSYSTEM: '1',
            ...(fetch ?
              { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE, GIT_TERMINAL_PROMPT: '0' }
            : { GIT_CONFIG_GLOBAL: process.platform === 'win32' ? 'NUL' : '/dev/null' })
          }
        }
      );
      return raw ? stdout : stdout.replace(/\r?\n$/u, '');
    } catch (error) {
      if (!fetch && error.code === 1) return null;
      throw new Error('Could not read the selected Git worktree', { cause: error });
    }
  };
}

/** 只读取操作者选定工作树的身份，私有地址和凭据不会进入配对信息。 */
export async function readOverlayRepository(directory) {
  const git = worktreeGit(directory);
  try {
    await lstat(join(directory, '.git'));
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
  const url = await git('config', '--local', '--get', 'remote.origin.url');
  const match = url?.match(github);
  const repo = match?.[2].replace(/\.git$/iu, '');
  if (!repo || /^\.{1,2}$/u.test(repo)) return null;
  const ref = await git('symbolic-ref', '--quiet', 'HEAD');
  if (!ref?.startsWith('refs/heads/')) return null;
  const baseCommit = await git('rev-parse', '--verify', '--quiet', `${ref}^{commit}`);
  if (!baseCommit) return null;
  return {
    origin: `https://github.com/${match[1].toLowerCase()}/${repo.toLowerCase()}`,
    branch: ref.slice(11),
    baseCommit
  };
}

/** 本地编码只要求具有提交的 Git 工作树。GitHub 身份单独用于回显与同步。 */
export async function readProjectRepository(directory) {
  const githubIdentity = await readOverlayRepository(directory);
  if (githubIdentity) return githubIdentity;
  const git = worktreeGit(directory);
  const baseCommit = await git('rev-parse', '--verify', '--quiet', 'HEAD^{commit}');
  if (!baseCommit) return null;
  const ref = await git('symbolic-ref', '--quiet', 'HEAD');
  return { origin: null, branch: ref?.startsWith('refs/heads/') ? ref.slice(11) : 'HEAD', baseCommit };
}
