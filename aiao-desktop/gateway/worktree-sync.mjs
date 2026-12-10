const commit = /^[a-f\d]{40}$/u;

/** 同步网页确认的 GitHub 提交，保留真机分支与未提交内容。 */
export async function fastForwardWorktree({ identity, git, fetchBranch = git }, frame) {
  const { origin, branch, baseCommit } = await identity();
  if (frame.origin !== origin || frame.branch !== branch || frame.baseCommit !== baseCommit)
    throw new Error('workspace_changed');
  if (typeof frame.head !== 'string' || !commit.test(frame.head)) throw new Error('workspace_changed');
  if (frame.head === baseCommit) return { head: baseCommit };
  const dirty = () => git('status', '--porcelain=v1', '--untracked-files=all', '--ignore-submodules=none');
  if ((await dirty()) !== '') throw new Error('dirty');
  await fetchBranch(
    'fetch',
    '--no-tags',
    '--no-recurse-submodules',
    '--no-auto-maintenance',
    '--refmap=',
    '--',
    origin,
    `refs/heads/${branch}`
  );
  const upstream = await git('rev-parse', '--verify', 'FETCH_HEAD^{commit}');
  if (upstream !== frame.head) throw new Error('upstream_changed');
  if ((await identity()).baseCommit !== baseCommit) throw new Error('workspace_changed');
  if ((await dirty()) !== '') throw new Error('dirty');
  if ((await git('merge-base', '--is-ancestor', baseCommit, upstream)) === null) throw new Error('diverged');
  await git(
    '-c',
    `core.hooksPath=${process.platform === 'win32' ? 'NUL' : '/dev/null'}`,
    'merge',
    '--ff-only',
    '--no-overwrite-ignore',
    '--no-autostash',
    upstream
  );
  if ((await identity()).baseCommit !== upstream) throw new Error('workspace_changed');
  return { head: upstream };
}
