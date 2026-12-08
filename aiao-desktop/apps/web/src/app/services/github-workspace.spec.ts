import { TestBed } from '@angular/core/testing';
import { Subject } from 'rxjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HOME, type DiskPath } from '../disk/disk-path';
import { MemoryDiskStore } from '../disk/memory-disk-store';
import { configureServices } from '../testing/angular';
import { DesktopAppServices } from './desktop-app-services';
import { FileSystem } from './file-system';
import { GithubConnection } from './github-connection';
import type { GithubGitBackend } from './github-git-backend';
import { projectIdForPath, type GithubRepositoryRecord } from './github-repository';
import { gitfile } from './github-volume-binding';
import { GithubWorkspace } from './github-workspace';

const githubFile = (path: string, value: string) => ({ path, bytes: new TextEncoder().encode(value) });
type WorkspaceGitFixture = Record<keyof GithubGitBackend, ReturnType<typeof vi.fn>>;

const git = vi.hoisted(
  () =>
    new Proxy({} as WorkspaceGitFixture, {
      get(target, key: keyof WorkspaceGitFixture) {
        return (target[key] ??= vi.fn());
      }
    })
);
vi.mock('./github-git-backend', () => ({
  GithubGitBackend: class {
    constructor() {
      return git;
    }
  }
}));
const journal = vi.hoisted(() => ({ read: vi.fn(), write: vi.fn(), clear: vi.fn() }));
vi.mock('./github-volume-journal', () => ({ volumeJournal: async () => journal }));
const root = [...HOME, 'Desktop', 'repo'];
const id = projectIdForPath(root);
const original = githubFile('a', 'original');
const snapshot = { projectId: id, revision: 1, files: [original] };
const initial: GithubRepositoryRecord = {
  projectId: id,
  name: 'repo',
  rootPath: root,
  branch: 'main',
  owner: null,
  repo: null,
  remoteTree: null,
  remoteHead: null,
  remoteEntries: [],
  updatedAt: 1,
  private: false
};

describe('桌面共享 Git 仓库', () => {
  const disk = new MemoryDiskStore();
  const changes = new Subject<unknown>();
  const remote = { fetchHead: vi.fn(), open: vi.fn(), pull: vi.fn(), push: vi.fn() };
  const rows = new Map<string, GithubRepositoryRecord>();
  const store = {
    ready: async () => undefined,
    records: () => [...rows.values()],
    find: (key: string) => rows.get(key),
    put: vi.fn(async (row: GithubRepositoryRecord) => {
      rows.set(row.projectId, row);
    }),
    remove: vi.fn(async (key: string) => {
      rows.delete(key);
    })
  };
  let workspace: GithubWorkspace;
  beforeEach(async () => {
    vi.resetAllMocks();
    rows.clear();
    rows.set(id, initial);
    await disk.remove(root);
    await disk.write([...root, 'a'], original.bytes);
    await disk.write([...root, '.git'], new TextEncoder().encode(gitfile(id)));
    vi.stubGlobal('navigator', { locks: { request: async (_name: string, task: () => unknown) => task() } });
    configureServices([
      GithubWorkspace,
      {
        provide: DesktopAppServices,
        useValue: { get: (type: unknown) => (type === GithubConnection ? { remote } : store) }
      },
      {
        provide: FileSystem,
        useValue: {
          notifyChanges: (paths: readonly DiskPath[]) => changes.next(paths),
          run: (task: (store: MemoryDiskStore) => unknown) => task(disk)
        }
      }
    ]);
    workspace = TestBed.inject(GithubWorkspace);
    git.snapshot.mockResolvedValue(snapshot);
    git.open.mockResolvedValue(snapshot);
    git.origin.mockResolvedValue(null);
    git.status.mockResolvedValue({ head: 'abc', branch: 'main', raw: '', entries: [] });
    journal.read.mockResolvedValue(null);
  });

  it('核对回显仅使用匹配 origin 和检出分支的已提交文件，并区分远程与本地提交号', async () => {
    rows.set(id, {
      ...initial,
      owner: 'Example',
      repo: 'Repo',
      remoteHead: 'r1',
      remoteTree: 'tree',
      localHead: 'abc'
    });
    const revision = { origin: 'https://github.com/example/repo.git', branch: 'main', head: 'abc' };
    git.checkoutRevision.mockResolvedValue(revision);
    git.committed.mockResolvedValue(snapshot);
    const identity = { origin: 'https://github.com/example/repo', branch: 'main' };
    expect(await workspace.overlayHead(id, identity)).toMatchObject({ head: 'abc', upstream: 'r1', files: [original] });
    await workspace.overlayHead(id, identity);
    expect(git.committed).toHaveBeenCalledTimes(1);
    git.checkoutRevision.mockResolvedValue({ ...revision, head: 'new-local' });
    expect((await workspace.overlayHead(id, identity))?.upstream).toBeNull();
    const deletions = { baseCommit: 'r1', paths: ['a', 'removed', 'never-tracked'] };
    git.pathsAtAncestor.mockResolvedValue(['removed']);
    expect((await workspace.overlayHead(id, identity, deletions))?.deletedPaths).toEqual(['removed']);
    expect(git.pathsAtAncestor).toHaveBeenCalledWith(id, 'abc', ['removed', 'never-tracked']);
    expect((await workspace.overlayHead(id, identity, { ...deletions, baseCommit: 'other' }))?.deletedPaths).toEqual(
      []
    );
    expect(git.pathsAtAncestor).toHaveBeenCalledTimes(1);
    expect(git.committed).toHaveBeenCalledTimes(2);
    expect(git.status).not.toHaveBeenCalled();
    git.checkoutRevision.mockResolvedValue({ ...revision, branch: 'other' });
    expect(await workspace.overlayHead(id, identity)).toBeNull();
    git.checkoutRevision.mockResolvedValue({ ...revision, origin: 'https://github.com/another/repo' });
    expect(await workspace.overlayHead(id, identity)).toBeNull();
    expect(git.save).not.toHaveBeenCalled();
    expect(remote.fetchHead).not.toHaveBeenCalled();
  });

  it('显示真实本地 HEAD，只有整合记录与当前提交一致才标明已整合的上游', async () => {
    const identity = { origin: 'https://github.com/example/repo', branch: 'main' };
    const revision = { ...identity, head: 'local', revision: 2 };
    rows.set(id, { ...initial, remoteHead: 'upstream', remoteTree: 'tree', localHead: 'local' });
    git.checkoutRevision.mockResolvedValue(revision);
    await expect(workspace.checkoutHead(id, identity)).resolves.toEqual({ head: 'local', upstream: 'upstream' });
    git.checkoutRevision.mockResolvedValue({ ...revision, head: 'independent' });
    await expect(workspace.checkoutHead(id, identity)).resolves.toEqual({ head: 'independent', upstream: null });
    git.checkoutRevision.mockResolvedValue({ ...revision, branch: 'other' });
    await expect(workspace.checkoutHead(id, identity)).resolves.toBeNull();
    expect(git.committed).not.toHaveBeenCalled();
    expect(remote.fetchHead).not.toHaveBeenCalled();
  });

  it('只返回当前 HEAD 的指定路径摘要，显式区分空文件、工作树和缺失文件', async () => {
    git.checkoutRevision.mockResolvedValue({
      origin: 'https://github.com/Example/Repo.git',
      head: 'old',
      branch: 'main',
      revision: 3
    });
    git.committed.mockResolvedValue({
      ...snapshot,
      files: [githubFile('empty', ''), githubFile('repo-only', 'secret')]
    });
    const request = { projectId: id, operation: 'readHead', paths: ['empty', 'a'] } as const;
    const result = await workspace.call(request);
    expect(result).toEqual({
      origin: 'https://github.com/example/repo',
      branch: 'main',
      head: 'old',
      revision: 3,
      blobs: [
        { path: 'empty', sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855' },
        { path: 'a', sha256: null }
      ]
    });
    expect(await workspace.call(request)).toEqual(result);
    expect(git.committed).toHaveBeenCalledTimes(1);
    expect(git.snapshot).not.toHaveBeenCalled();
    expect(git.save).not.toHaveBeenCalled();
    git.checkoutRevision.mockResolvedValue({
      origin: 'https://github.com/Example/Repo.git',
      head: null,
      branch: 'main',
      revision: 3
    });
    await expect(workspace.call(request)).resolves.toBeNull();
  });

  it('按最深目录查找仓库，打开已有目录不创建仓库，同名导入会先拒绝', async () => {
    const nested = { ...initial, projectId: 'nested', rootPath: [...root, 'nested'] };
    rows.set('nested', nested);
    expect(await workspace.repositoryAt([...nested.rootPath, 'src'])).toBe(nested);
    expect(await workspace.openDirectory(root)).toBe(initial);
    await expect(workspace.openDirectory(HOME, { initialize: true })).rejects.toThrow('请选择');
    await expect(workspace.createDirectory(root, [])).rejects.toThrow('已存在');
    await expect(workspace.importDirectory('..', new Uint8Array())).rejects.toThrow('请选择');
    rows.set(id, { ...initial, rootPath: ['other'] });
    await expect(workspace.openDirectory(root)).rejects.toThrow('其他目录');
  });

  it('只读识别卷内子目录最近的仓库根，不为已移走的目录初始化仓库', async () => {
    const nested = [...root, 'nested'];
    const child = [...nested, 'src'];
    const plain = [...HOME, 'Desktop', 'plain'];
    await disk.mkdir(child);
    await disk.mkdir(plain);
    expect(await workspace.localDirectoryRoot(child)).toEqual(root);
    await disk.mkdir([...nested, '.git']);
    expect(await workspace.localDirectoryRoot(child)).toEqual(nested);
    expect(await workspace.localDirectoryRoot(plain)).toEqual(plain);
    expect(await disk.kindOf([...plain, '.git'])).toBeNull();
    await disk.remove(plain);
    await expect(workspace.localDirectoryRoot(plain)).rejects.toThrow('找不到项目文件夹');
    await expect(workspace.openDirectory(plain, { initialize: true, requireExisting: true })).rejects.toThrow(
      '找不到项目文件夹'
    );
    expect(git.create).not.toHaveBeenCalled();
    expect(store.put).not.toHaveBeenCalled();
  });

  it('编辑器调用绑定的仓库并编码文件字节，打开、索引与写入使用同一工作树', async () => {
    const request = { projectId: id } as const;
    expect(await workspace.call({ ...request, operation: 'open' })).toMatchObject({
      files: [{ bytes: 'b3JpZ2luYWw=' }]
    });
    const edited = githubFile('a', 'edited');
    git.save.mockImplementation(async () => {
      git.snapshot.mockResolvedValue({ ...snapshot, revision: 2, files: [edited] });
      return { ...snapshot, revision: 2, files: [edited] };
    });
    await workspace.call({
      ...request,
      operation: 'save',
      expectedRevision: 1,
      files: [{ path: 'a', base64: 'ZWRpdGVk' }]
    });
    expect(await disk.read([...root, 'a'])).toEqual(edited.bytes);
    git.stage.mockResolvedValue({});
    git.unstage.mockResolvedValue({});
    git.readDiff.mockResolvedValue({});
    git.commit.mockResolvedValue('abc');
    git.history.mockResolvedValue([]);
    git.remove.mockResolvedValue(snapshot);
    git.rename.mockResolvedValue(snapshot);
    git.move.mockResolvedValue(snapshot);
    git.discardWorking.mockResolvedValue(snapshot);
    git.restore.mockResolvedValue(snapshot);
    for (const operation of ['stage', 'unstage'] as const)
      await workspace.call({ ...request, operation, paths: ['a'] });
    for (const operation of ['remove', 'discardWorking'] as const)
      await workspace.call({ ...request, operation, path: 'a' });
    for (const operation of ['rename', 'move'] as const)
      await workspace.call({ ...request, operation, path: 'a', destination: 'b' });
    for (const operation of ['status', 'history'] as const) await workspace.call({ ...request, operation });
    await workspace.call({ ...request, operation: 'restore', oid: 'abc' });
    await workspace.call({ ...request, operation: 'readDiff', path: 'a', kind: 'working' });
    expect(await workspace.call({ ...request, operation: 'commit', message: 'message' })).toBe('abc');
    expect(git.stage).toHaveBeenCalledWith(id, ['a']);
    expect(git.save).toHaveBeenCalledWith(id, [edited], 1, []);
    await expect(workspace.call({ projectId: 'missing', operation: 'status' })).rejects.toThrow('未登记');
    await disk.write([...root, '.git'], original.bytes);
    await expect(workspace.open(id)).rejects.toThrow('另一个仓库');
  });

  it('卷内目录缺失时以 project_missing 拒绝读写，volumePresent 只认完好标记', async () => {
    expect(await workspace.volumePresent(id)).toBe(true);
    await disk.remove(root);
    expect(await workspace.volumePresent(id)).toBe(false);
    await expect(workspace.open(id)).rejects.toMatchObject({ code: 'project_missing' });
    await expect(workspace.status(id)).rejects.toMatchObject({ code: 'project_missing' });
    await disk.mkdir(root);
    expect(await workspace.volumePresent(id)).toBe(false);
    await disk.write([...root, '.git'], new TextEncoder().encode(gitfile(id)));
    expect(await workspace.volumePresent(id)).toBe(true);
    rows.set(id, { ...initial, rootPath: undefined });
    expect(await workspace.volumePresent(id)).toBe(true);
  });

  it('relocate 只接受仍指向本项目标记的目录，并回写新的根路径', async () => {
    const moved = [...HOME, 'Desktop', 'moved-repo'];
    await disk.mkdir(moved);
    await disk.write([...moved, 'a'], original.bytes);
    await disk.write([...moved, '.git'], new TextEncoder().encode(gitfile(id)));
    await workspace.relocate(id, moved);
    expect(rows.get(id)?.rootPath).toEqual(moved);
    await expect(workspace.open(id)).resolves.toBeDefined();
    await disk.remove([...moved, '.git']);
    await expect(workspace.relocate(id, moved)).rejects.toThrow('标记');
    await disk.write([...moved, '.git'], original.bytes);
    await expect(workspace.relocate(id, moved)).rejects.toThrow('另一个仓库');
    await disk.remove(moved);
    await expect(workspace.relocate(id, moved)).rejects.toThrow('找不到项目文件夹');
    expect(rows.get(id)?.rootPath).toEqual(moved);
  });

  it('removeRepository 删除记录与工作台项目，OPFS 项目删除失败时保留记录', async () => {
    await workspace.removeRepository(id);
    expect(git.deleteProject).toHaveBeenCalledWith(id);
    expect(rows.has(id)).toBe(false);
    git.deleteProject.mockRejectedValueOnce(new DOMException('missing project', 'NotFoundError'));
    rows.set(id, initial);
    await expect(workspace.removeRepository(id)).rejects.toThrow('missing project');
    expect(rows.has(id)).toBe(true);
  });

  it('离线添加、移除、回滚 origin，fetch 单独记观察值，pull 后才推进基线', async () => {
    await expect(workspace.fetch(id)).rejects.toThrow('remote');
    await expect(workspace.pull(id)).rejects.toThrow('remote');
    await expect(workspace.configureRemote(id, 'https://example.invalid/a/b')).rejects.toThrow('GitHub');
    await expect(workspace.configureRemote(id, null)).rejects.toThrow('No such');
    git.origin.mockResolvedValue(null);
    const configured = await workspace.configureRemote(id, 'octo/repo');
    git.origin.mockResolvedValue('https://github.com/octo/repo.git');
    await expect(workspace.configureRemote(id, 'octo/repo')).rejects.toThrow('exists');
    store.put.mockRejectedValueOnce(new Error('quota'));
    git.setOrigin.mockClear();
    await expect(workspace.configureRemote(id, null)).rejects.toThrow('quota');
    expect(git.setOrigin).not.toHaveBeenCalled();
    remote.open.mockResolvedValue({
      record: { ...configured, remoteHead: 'r1', remoteTree: 'tree' },
      files: [githubFile('b', 'remote')]
    });
    remote.fetchHead.mockResolvedValue('r1');
    await workspace.fetch(id);
    expect(rows.get(id)).toMatchObject({
      fetched: [{ branch: 'main', head: 'r1' }],
      lastFetchedAt: expect.any(Number),
      remoteHead: null
    });
    remote.pull.mockResolvedValue(await remote.open());
    git.save.mockResolvedValue(snapshot);
    await workspace.call({ projectId: id, operation: 'pull' });
    expect(remote.pull).toHaveBeenCalledWith(
      expect.objectContaining({ remoteHead: null }),
      [original],
      true,
      expect.anything()
    );
    expect(rows.get(id)?.remoteHead).toBe('r1');
    git.committed.mockResolvedValue(snapshot);
    await workspace.pull(id);
    expect(remote.pull).toHaveBeenCalledTimes(1);
    remote.push.mockResolvedValue({ head: 'r2', tree: 't2' });
    await workspace.push(id, 'publish');
    expect(rows.get(id)?.remoteHead).toBe('r2');
    git.status.mockResolvedValue({ ...snapshot, branch: 'other' });
    git.nearestAncestor.mockResolvedValueOnce('abc');
    await workspace.push(id, 'publish branch');
    expect(remote.push).toHaveBeenLastCalledWith(
      expect.objectContaining({ branch: 'other', remoteHead: null }),
      snapshot.files,
      'publish branch',
      'r2'
    );
    await workspace.configureRemote(id, null);
    expect(rows.get(id)?.owner).toBeNull();
  });

  it('切换分支后立即登记当前分支，并保留其他分支的已整合版本', async () => {
    rows.set(id, {
      ...initial,
      localHead: 'local-main',
      remoteHead: 'upstream-main',
      remoteTree: 'tree-main',
      fetched: [{ branch: 'topic', head: 'upstream-topic' }],
      branchBases: [
        { branch: 'topic', localHead: 'local-topic', head: 'upstream-topic', tree: 'tree-topic' },
        { branch: 'unrelated', localHead: 'local-unrelated', head: 'upstream-unrelated', tree: 'tree-unrelated' }
      ]
    });
    git.checkout.mockResolvedValueOnce({ branch: 'topic', head: 'local-topic', entries: [] });
    await workspace.checkout(id, 'topic');
    expect(rows.get(id)).toMatchObject({
      branch: 'topic',
      localHead: 'local-topic',
      remoteHead: 'upstream-topic',
      remoteTree: 'tree-topic',
      fetched: [{ branch: 'topic', head: 'upstream-topic' }],
      branchBases: [
        { branch: 'unrelated', localHead: 'local-unrelated', head: 'upstream-unrelated', tree: 'tree-unrelated' },
        { branch: 'main', localHead: 'local-main', head: 'upstream-main', tree: 'tree-main' }
      ]
    });
    git.checkout.mockRejectedValueOnce(new Error('dirty checkout'));
    await expect(workspace.checkout(id, 'main')).rejects.toThrow('dirty checkout');
    expect(rows.get(id)?.branch).toBe('topic');
    git.checkout.mockResolvedValueOnce({ branch: 'draft', head: 'draft-head', entries: [] });
    await workspace.checkout(id, 'draft');
    git.checkout.mockResolvedValueOnce({ branch: 'unrelated', head: 'local-unrelated', entries: [] });
    await workspace.checkout(id, 'unrelated');
    git.checkout.mockResolvedValueOnce({ branch: 'draft', head: 'draft-head', entries: [] });
    await workspace.checkout(id, 'draft');
    git.nearestAncestor.mockResolvedValueOnce('local-topic');
    git.status.mockResolvedValueOnce({ branch: 'draft', head: 'draft-head', entries: [] });
    git.committed.mockResolvedValueOnce(snapshot);
    remote.push.mockResolvedValueOnce({ head: 'upstream-draft', tree: 'tree-draft' });
    await workspace.push(id, 'publish draft');
    expect(remote.push).toHaveBeenCalledWith(
      expect.objectContaining({ branch: 'draft', remoteHead: null }),
      snapshot.files,
      'publish draft',
      'upstream-topic'
    );
    expect(git.nearestAncestor).toHaveBeenCalledWith(id, ['local-main', 'local-topic', 'local-unrelated']);
    expect(remote.fetchHead).not.toHaveBeenCalled();
  });

  it('Fetch 只更新当前分支的观察值，不改工作区或覆盖其他分支的观察值', async () => {
    rows.set(id, {
      ...initial,
      owner: 'octo',
      repo: 'repo',
      remoteHead: 'main-1',
      remoteTree: 'main-tree',
      localHead: 'abc',
      fetched: { branch: 'main', head: 'main-1' }
    });
    remote.fetchHead.mockResolvedValueOnce('main-2').mockResolvedValueOnce(null);
    expect(await workspace.fetch(id)).toMatchObject({ head: 'main-2', changed: true });
    expect(rows.get(id)).toMatchObject({ remoteHead: 'main-1', localHead: 'abc' });
    git.status.mockResolvedValue({ branch: 'topic', head: 'topic-1', raw: '', entries: [] });
    expect(await workspace.fetch(id)).toMatchObject({ branch: 'topic', head: null });
    expect(rows.get(id)).toMatchObject({
      fetched: [
        { branch: 'main', head: 'main-2' },
        { branch: 'topic', head: null }
      ],
      branchBases: [{ branch: 'main', head: 'main-1', tree: 'main-tree', localHead: 'abc' }]
    });
    expect(remote.open).not.toHaveBeenCalled();
    expect(git.save).not.toHaveBeenCalled();
  });

  it.each([
    ['original', 'abc'],
    ['local commit', null]
  ])('为旧仓库用提交快照确定同步基线，不读取未提交文件 (%s)', async (text, localHead) => {
    const old = { ...initial, owner: 'octo', repo: 'repo', remoteHead: 'r1', remoteTree: 't1' };
    rows.set(id, old);
    remote.fetchHead.mockResolvedValue('r1');
    remote.open.mockResolvedValue({ record: old, files: snapshot.files });
    git.committed.mockResolvedValue({ ...snapshot, files: [githubFile('a', text)] });
    await workspace.fetch(id);
    expect(rows.get(id)).toMatchObject({ localHead });
    await workspace.fetch(id);
    expect(remote.open).toHaveBeenCalledTimes(1);
    expect(git.committed).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['remote', 'pull-commit'],
    ['remote and local', 'abc']
  ])('Pull 只在本地提交内容与远端一致时标记为已同步 (%s)', async (text, localHead) => {
    const old = { ...initial, owner: 'octo', repo: 'repo', remoteHead: 'r1', remoteTree: 't1', localHead: 'abc' };
    rows.set(id, old);
    const remoteRecord = { ...old, remoteHead: 'r2', remoteTree: 't2' };
    const merged = { ...snapshot, files: [githubFile('a', text)] };
    remote.open.mockResolvedValue({ record: remoteRecord, files: [githubFile('a', 'remote')] });
    remote.pull.mockResolvedValue({ record: remoteRecord, files: merged.files });
    git.save.mockResolvedValue(merged);
    git.commit.mockResolvedValue('pull-commit');
    await workspace.pull(id);
    expect(rows.get(id)).toMatchObject({ remoteHead: 'r2', localHead, fetched: [{ branch: 'main', head: 'r2' }] });

    git.status.mockResolvedValue({ head: 'pull-commit', branch: 'main', raw: '', entries: [] });
    git.committed.mockResolvedValue(merged);
    remote.push.mockResolvedValue({ head: 'r3', tree: 't3' });
    await workspace.push(id, 'sync');
    expect(rows.get(id)).toMatchObject({
      remoteHead: 'r3',
      localHead: 'pull-commit',
      fetched: [{ branch: 'main', head: 'r3' }]
    });
  });

  it.each([
    { scenario: '已回显的上游提交', index: ' ', head: 'abc', extra: false, advances: true },
    { scenario: '已有暂存', index: 'M', head: 'abc', extra: false, advances: false },
    { scenario: '本地 HEAD 分叉', index: ' ', head: 'local-commit', extra: false, advances: false },
    { scenario: '包含无关本地文件', index: ' ', head: 'abc', extra: true, advances: false }
  ])('拉取上游时仅提交与上游树完全相同的未暂存回显：$scenario', async ({ index, head, extra, advances }) => {
    const old = { ...initial, owner: 'octo', repo: 'repo', remoteHead: 'r1', remoteTree: 't1', localHead: 'abc' };
    rows.set(id, old);
    const incoming = [githubFile('a', 'remote')];
    const files = extra ? [...incoming, githubFile('local.txt', 'local change')] : incoming;
    const working = { ...snapshot, revision: 2, files };
    const record = { ...old, remoteHead: 'r2', remoteTree: 't2' };
    git.status.mockResolvedValue({
      head,
      branch: 'main',
      entries: [
        { path: 'a', index, worktree: 'M' },
        { path: 'deleted.txt', index: ' ', worktree: 'D' }
      ]
    });
    git.committed.mockResolvedValue({ ...snapshot, files: [original, githubFile('deleted.txt', 'tracked')] });
    git.snapshot.mockResolvedValue(working);
    git.save.mockResolvedValue(working);
    git.commit.mockResolvedValue('pull-commit');
    remote.open.mockResolvedValue({ record, files: incoming });
    remote.pull.mockResolvedValue({ record, files });
    for (const file of files) await disk.write([...root, file.path], file.bytes);

    await expect(workspace.pull(id)).resolves.toEqual(working);
    if (advances) {
      expect(git.stage).toHaveBeenCalledWith(id, ['deleted.txt', 'a']);
      expect(git.commit).toHaveBeenCalledWith(id, 'Pull repo@main');
      expect(rows.get(id)).toMatchObject({ localHead: 'pull-commit', remoteHead: 'r2' });
    } else {
      expect(git.stage).not.toHaveBeenCalled();
      expect(git.commit).not.toHaveBeenCalled();
    }
  });

  it('读取实际 origin，拒绝过期草稿，不改动相同地址或在配置写入失败时留下新远端', async () => {
    const url = 'https://github.com/octo/one.git';
    const existing = { ...initial, owner: 'octo', repo: 'one', remoteHead: 'one-head' };
    rows.set(id, existing);
    git.origin.mockResolvedValue(url);
    expect(await workspace.origin(id)).toBe(url);
    await expect(workspace.configureRemote(id, 'octo/two', null)).rejects.toThrow('changed');
    expect(await workspace.configureRemote(id, ' octo/one ', url)).toBe(existing);
    expect(git.setOrigin).not.toHaveBeenCalled();
    expect(store.put).not.toHaveBeenCalled();
    git.setOrigin.mockRejectedValueOnce(new Error('write failed'));
    await expect(workspace.configureRemote(id, 'octo/two', url)).rejects.toThrow('write failed');
    expect(rows.get(id)).toBe(existing);
  });

  it('切回已同步的分支复用它自己的远端基线，更换 origin 后清除所有旧基线', async () => {
    rows.set(id, { ...initial, owner: 'octo', repo: 'one', remoteHead: 'main-head', remoteTree: 'main-tree' });
    git.committed.mockResolvedValue(snapshot);
    git.status.mockResolvedValue({ branch: 'topic' });
    remote.push.mockResolvedValueOnce({ head: 'topic-head', tree: 'topic-tree' });
    await workspace.push(id, 'topic');
    git.status.mockResolvedValue({ branch: 'main' });
    remote.push.mockResolvedValueOnce({ head: 'main-2', tree: 'main-tree-2' });
    await workspace.push(id, 'back on main');
    expect(remote.push.mock.calls[1][0]).toMatchObject({
      branch: 'main',
      remoteHead: 'main-head',
      remoteTree: 'main-tree'
    });

    git.status.mockResolvedValue({ branch: 'topic' });
    remote.open.mockResolvedValue({
      record: { ...rows.get(id), branch: 'topic', remoteHead: 'topic-head', remoteTree: 'topic-tree' },
      files: snapshot.files
    });
    await workspace.pull(id);
    expect(remote.pull).not.toHaveBeenCalled();
    expect(rows.get(id)).toMatchObject({ branch: 'topic', remoteHead: 'topic-head' });

    const origin = 'https://github.com/octo/one.git';
    git.origin.mockResolvedValue(origin);
    const replaced = await workspace.configureRemote(id, ' https://github.com/octo/two ', origin);
    expect(git.setOrigin).toHaveBeenCalledExactlyOnceWith(id, 'https://github.com/octo/two.git');
    expect(replaced).toMatchObject({ branchBases: [], remoteEntries: [], fetched: undefined });
    git.status.mockResolvedValue({ branch: 'main' });
    remote.push.mockResolvedValueOnce({ head: 'new', tree: 'new-tree' });
    await workspace.push(id, 'new origin');
    expect(remote.push.mock.calls[2][0]).toMatchObject({
      repo: 'two',
      branch: 'main',
      remoteHead: null,
      remoteTree: null
    });
  });

  it('先对齐卷内改动，再通过一次 Worker 读取得到工作区、状态、分支和历史', async () => {
    const edited = githubFile('a', 'edited on disk');
    await disk.write([...root, 'a'], edited.bytes);
    const inspection = {
      snapshot: { ...snapshot, revision: 2, files: [edited] },
      status: { head: 'abc', branch: 'main', raw: ' M a', entries: [{ path: 'a', index: ' ', worktree: 'M' }] },
      branches: [{ name: 'main', current: true, oid: 'abc' }],
      history: [{ oid: 'abc', message: 'Initial', description: '', author: 'Fixture', authoredAt: null }]
    };
    git.save.mockResolvedValue(inspection.snapshot);
    git.inspect.mockResolvedValue(inspection);

    const result = await workspace.inspect(id);
    expect(git.snapshot).toHaveBeenCalledExactlyOnceWith(id);
    expect(git.save).toHaveBeenCalledExactlyOnceWith(id, [edited], 1, []);
    expect(git.inspect).toHaveBeenCalledExactlyOnceWith(id);
    expect(git.save.mock.invocationCallOrder[0]).toBeLessThan(git.inspect.mock.invocationCallOrder[0]);
    expect(git.status).not.toHaveBeenCalled();
    expect(git.branches).not.toHaveBeenCalled();
    expect(git.history).not.toHaveBeenCalled();
    expect(result).toEqual(inspection);
  });

  it('只发布本次改动，并把卷内编辑和恢复后的工作目录带入 Git 操作', async () => {
    const called = vi.fn();
    changes.subscribe(called);
    await disk.write([...root, 'a'], githubFile('a', 'terminal').bytes);
    journal.read.mockResolvedValueOnce(await (await import('./github-worktree')).projectionHashes([original]));
    git.save.mockResolvedValue(snapshot);
    await workspace.inspect(id);
    expect(git.save).toHaveBeenCalled();
    await workspace.diffText(id, false);
    await workspace.localCommand(id, '', ['ls-files']);
    await workspace.commitChanges(id, 'abc');
    await workspace.branches(id);
    await workspace.createBranch(id, 'topic');
    git.checkout.mockResolvedValueOnce({ branch: 'topic', head: 'abc', entries: [] });
    await workspace.checkout(id, 'topic');
    await workspace.deleteBranch(id, 'topic');
    await workspace.exportArchive(id);
    await workspace.create(id, []);
    await workspace.importArchive(id, new Uint8Array());
    await workspace.setClonedOrigin({ ...initial, owner: 'o', repo: 'r' });
    workspace.restart();
    expect(git.setOrigin).toHaveBeenLastCalledWith(id, 'https://github.com/o/r.git');
  });
});
