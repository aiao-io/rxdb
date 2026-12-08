import type { OrbitValue } from '@aiao/orbit';
import { decodeBase64, encodeBase64, type DesktopWorkspaceRequest } from '@aiao/orbit/desktop';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { DestroyRef, inject, Service } from '@angular/core';
import { Subject } from 'rxjs';
import { HOME, isRequiredDiskPath, isWithin, parentOf, samePath, toVmPath, type DiskPath } from '../disk/disk-path';
import { runWorkspaceGit, type GithubTerminalRequest } from '../vm/workspace-git';
import { DesktopAppServices } from './desktop-app-services';
import { FileSystem } from './file-system';
import { GitWorkbenchError } from './git/git-protocol';
import { GithubConnection } from './github-connection';
import { GithubGitBackend, type GitFile, type GitSnapshot } from './github-git-backend';
import {
  branchBaseOf,
  fetchedBranchesOf,
  GithubRepositoryStore,
  parseGithubRemote,
  projectIdForPath,
  type GithubRemoteOpen,
  type GithubRepositoryRecord
} from './github-repository';
import { bindClonedVolumeRepository, bindVolumeRepository, gitfile } from './github-volume-binding';
import { volumeJournal } from './github-volume-journal';
import {
  hashBytes,
  projectionHashes,
  publishWorkingFiles,
  recoverWorkingFiles,
  worktreeDelta,
  worktreeFiles
} from './github-worktree';

function wire(value: unknown): OrbitValue {
  if (value instanceof Uint8Array) return encodeBase64(value);
  if (value === null || typeof value === 'string' || typeof value === 'boolean' || typeof value === 'number')
    return value;
  if (Array.isArray(value)) return value.map(wire);
  if (typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, wire(item)]));
  throw new Error('Invalid workspace result');
}

function requireRoot(root: DiskPath): void {
  if (
    !isWithin(root, HOME) ||
    isRequiredDiskPath(root) ||
    root.some(
      part =>
        !part ||
        ['.', '..', '.git'].includes(part) ||
        part.includes('/') ||
        part.includes('\\') ||
        Array.from(part).some(ch => ch.charCodeAt(0) < 32)
    )
  )
    throw new GitWorkbenchError('invalid_path', '请选择 Macintosh HD 主目录内的项目文件夹');
}

function recordFor(
  projectId: string,
  rootPath: DiskPath,
  branch: string
): GithubRepositoryRecord & { rootPath: DiskPath } {
  return {
    projectId,
    rootPath,
    name: rootPath.at(-1)!,
    owner: null,
    repo: null,
    private: false,
    branch,
    remoteHead: null,
    remoteTree: null,
    remoteEntries: [],
    updatedAt: Date.now()
  };
}

function forBranch(record: GithubRepositoryRecord, branch: string): GithubRepositoryRecord {
  if (record.branch === branch) return record;
  const branches = new Map(record.branchBases?.map(base => [base.branch, base]));
  const base = branches.get(branch);
  branches.delete(branch);
  const previous = branchBaseOf(record, record.branch);
  if (previous) branches.set(previous.branch, previous);
  return {
    ...record,
    branch,
    localHead: base?.localHead,
    remoteHead: base?.head ?? null,
    remoteTree: base?.tree ?? null,
    remoteEntries: [],
    branchBases: [...branches.values()]
  };
}

interface CheckoutIdentity {
  readonly origin: string;
  readonly branch: string;
}

function checkoutOrigin(origin: string | null): string | null {
  const address = origin && parseGithubRemote(origin);
  return address ? `https://github.com/${address.owner.toLowerCase()}/${address.repo.toLowerCase()}` : null;
}

function withFetchedHead(record: GithubRepositoryRecord, head: string | null) {
  const { branch } = record;
  return [...fetchedBranchesOf(record).filter(item => item.branch !== branch), { branch, head }];
}

function sameFiles(left: readonly GitFile[], right: readonly GitFile[]): boolean {
  const { changed, removed } = worktreeDelta(left, right);
  return changed.length === 0 && removed.length === 0;
}

/** 所有入口共用仓库锁和 Worker。卷内工作文件的读、Git 操作与增量发布持有同一把桌面磁盘锁。 */
@Service({ autoProvided: false })
export class GithubWorkspace {
  private readonly i18nRuntime = inject(I18N);
  private readonly files = inject(FileSystem);
  private worker?: GithubGitBackend;
  private overlayTree?: {
    projectId: string;
    head: string;
    files: WeakRef<readonly GitFile[]>;
    digests: Map<string, string | null>;
  };
  private get git() {
    return (this.worker ??= new GithubGitBackend());
  }
  readonly records = inject(DesktopAppServices).get(GithubRepositoryStore);
  readonly connection = inject(DesktopAppServices).get(GithubConnection);
  readonly changes = new Subject<string>();
  constructor() {
    inject(DestroyRef).onDestroy(() => {
      this.worker?.dispose();
      this.changes.complete();
    });
  }
  restart(): void {
    this.worker?.restart();
  }

  async repositoryAt(root: DiskPath) {
    await this.records.ready();
    return this.records
      .records()
      .filter(item => item.rootPath && isWithin(root, item.rootPath))
      .sort((a, b) => b.rootPath!.length - a.rootPath!.length)[0];
  }

  async localDirectoryRoot(path: DiskPath): Promise<DiskPath> {
    requireRoot(path);
    return this.files.run(async store => {
      if ((await store.kindOf(path)) !== 'directory') throw new Error(`找不到项目文件夹：${toVmPath(path)}`);
      for (let root = path; root.length > HOME.length; root = parentOf(root)) {
        if (await store.kindOf([...root, '.git'])) return root;
      }
      return path;
    });
  }

  async openDirectory(
    root: DiskPath,
    { initialize = false, requireExisting = false }: { initialize?: boolean; requireExisting?: boolean } = {}
  ): Promise<GithubRepositoryRecord> {
    requireRoot(root);
    await this.records.ready();
    const projectId =
      this.records.records().find(item => item.rootPath && samePath(item.rootPath, root))?.projectId ??
      projectIdForPath(root);
    return this.lock(projectId, async () => {
      const record = this.records.find(projectId);
      if (record && !samePath(root, record.rootPath ?? [])) throw new Error('仓库标识已被其他目录使用');
      if (record) {
        await this.withWorktree(projectId, 'read', () => this.git.open(projectId));
        return record;
      }
      const result = await this.files.run(async store => {
        if (requireExisting && (await store.kindOf(root)) !== 'directory')
          throw new Error(`找不到项目文件夹：${toVmPath(root)}`);
        return bindVolumeRepository(store, root, projectId, this.git, { initialize }, snapshot =>
          this.registerDirectory(root, snapshot)
        );
      });
      this.files.notifyChanges([root]);
      this.changes.next(projectId);
      return result.record;
    });
  }

  async createDirectory(root: DiskPath, files: readonly GitFile[]) {
    return (await this.addDirectory(root, 'new', id => this.git.create(id, files))).record;
  }
  async importDirectory(name: string, archive: Uint8Array<ArrayBuffer>) {
    const digest = await hashBytes(archive);
    return this.addDirectory([...HOME, 'Documents', 'GitHub', name], digest, id => this.git.importArchive(id, archive));
  }

  workingDirectory(id: string) {
    return this.lock(id, async () => {
      const record = await this.registered(id);
      if (record.rootPath) return record.rootPath;
      const parent = [...HOME, 'Documents', 'GitHub'];
      const preferred = [...parent, record.repo ?? record.name];
      const legacy = [...parent, ...record.name.split('/')];
      requireRoot(preferred);
      requireRoot(legacy);
      const root = await this.files.run(store =>
        bindClonedVolumeRepository(
          store,
          preferred,
          id,
          this.git,
          async path => {
            await this.records.put({ ...record, rootPath: path });
            return path;
          },
          legacy
        )
      );
      this.files.notifyChanges([root]);
      this.changes.next(id);
      return root;
    });
  }

  /** 记录的卷内目录是否完好且 .git 标记仍指向本项目；没有卷内目录的记录视为完好。 */
  async volumePresent(id: string): Promise<boolean> {
    const root = this.records.find(id)?.rootPath;
    if (!root) return true;
    return this.files.run(async store => {
      if ((await store.kindOf(root)) !== 'directory') return false;
      if ((await store.kindOf([...root, '.git'])) !== 'file') return false;
      try {
        return new TextDecoder().decode(await store.read([...root, '.git'])) === gitfile(id);
      } catch {
        return false;
      }
    });
  }

  /** 把记录重新绑定到移动后的卷内目录：目录必须存在且 .git 标记仍指向本项目。 */
  async relocate(id: string, root: DiskPath): Promise<void> {
    requireRoot(root);
    await this.lock(id, async () => {
      const record = await this.registered(id);
      await this.files.run(async store => {
        if ((await store.kindOf(root)) !== 'directory') throw new Error(`找不到项目文件夹：${toVmPath(root)}`);
        const marker = [...root, '.git'];
        if ((await store.kindOf(marker)) !== 'file')
          throw new Error('所选目录没有指向该仓库的 .git 标记，请选择原文件夹');
        const linked = new TextDecoder().decode(await store.read(marker));
        if (linked !== gitfile(id)) throw new Error('所选目录的 .git 标记指向另一个仓库');
      });
      await this.records.put({
        ...record,
        rootPath: root,
        name: record.owner === null ? root.at(-1)! : record.name,
        updatedAt: Date.now()
      });
    });
    this.files.notifyChanges([root]);
    this.changes.next(id);
  }

  /** 从仓库列表移除记录并删除工作台里的 OPFS 项目；项目数据删除失败时保留记录。 */
  async removeRepository(id: string): Promise<void> {
    await this.lock(id, async () => {
      await this.registered(id);
      await this.git.deleteProject(id);
      await this.records.remove(id);
    });
    this.changes.next(id);
  }

  inspect(id: string) {
    return this.use(id, 'read', () => this.git.inspect(id));
  }

  open(id: string) {
    return this.use(id, 'read', () => this.git.open(id));
  }

  snapshot(id: string) {
    return this.use(id, 'read', () => this.git.snapshot(id));
  }

  status(id: string) {
    return this.use(id, 'read', () => this.git.status(id));
  }

  localCommand(id: string, cwd: string, args: readonly string[]) {
    return this.use(id, 'write', () => this.git.localCommand(id, cwd, args));
  }

  diffText(id: string, staged: boolean) {
    return this.use(id, 'read', () => this.git.diffText(id, staged));
  }

  readDiff(id: string, path: string, kind: 'working' | 'staged') {
    return this.use(id, 'read', () => this.git.readDiff(id, path, kind));
  }

  branches(id: string) {
    return this.use(id, 'read', () => this.git.branches(id));
  }

  history(id: string) {
    return this.use(id, 'read', () => this.git.history(id));
  }

  compareHistory(id: string, branch: string) {
    return this.use(id, 'read', () => this.git.compareHistory(id, branch));
  }

  commitChanges(id: string, oid: string, branch?: string) {
    return this.use(id, 'read', () => this.git.commitChanges(id, oid, branch));
  }

  exportArchive(id: string) {
    return this.use(id, 'read', () => this.git.exportArchive(id));
  }

  stage(id: string, paths: readonly string[]) {
    return this.use(id, 'index', () => this.git.stage(id, paths));
  }

  unstage(id: string, paths: readonly string[]) {
    return this.use(id, 'index', () => this.git.unstage(id, paths));
  }

  commit(id: string, message: string) {
    return this.use(id, 'index', () => this.git.commit(id, message));
  }

  createBranch(id: string, name: string) {
    return this.use(id, 'index', () => this.git.createBranch(id, name));
  }

  deleteBranch(id: string, name: string) {
    return this.use(id, 'index', () => this.git.deleteBranch(id, name));
  }

  checkout(id: string, name: string, force = false) {
    return this.use(id, 'write', async () => {
      const status = await this.git.checkout(id, name, force);
      const record = this.records.find(id);
      if (record && record.branch !== status.branch) {
        await this.records.put({ ...forBranch(record, status.branch), updatedAt: Date.now() });
      }
      return status;
    });
  }

  save(id: string, files: readonly GitFile[], expectedRevision: number, removedPaths: readonly string[] = []) {
    return this.use(id, 'write', () => this.git.save(id, files, expectedRevision, removedPaths));
  }

  discardWorking(id: string, path: string) {
    return this.use(id, 'write', () => this.git.discardWorking(id, path));
  }

  remove(id: string, path: string) {
    return this.use(id, 'write', () => this.git.remove(id, path));
  }

  rename(id: string, path: string, destination: string) {
    return this.use(id, 'write', () => this.git.rename(id, path, destination));
  }

  move(id: string, path: string, destination: string) {
    return this.use(id, 'write', () => this.git.move(id, path, destination));
  }

  restore(id: string, oid: string) {
    return this.use(id, 'write', () => this.git.restore(id, oid));
  }

  create(id: string, files: readonly GitFile[]) {
    return this.lock(id, () => this.git.create(id, files));
  }
  importArchive(id: string, bytes: Uint8Array) {
    return this.lock(id, () => this.git.importArchive(id, bytes));
  }
  origin(id: string): Promise<string | null> {
    return this.lock(id, async () => {
      await this.registered(id);
      return this.git.origin(id);
    });
  }

  /** 核对本机检出的提交与已整合的上游提交。 */
  checkoutHead(id: string, identity: CheckoutIdentity) {
    return this.lock(id, async () => {
      const checkout = await this.matchingCheckout(id, identity);
      return checkout ? { head: checkout.head, upstream: checkout.upstream } : null;
    });
  }

  /** 在同一工作区锁内读取检出分支的提交，只使用已登记的本地 Git 对象。 */
  overlayHead(id: string, identity: CheckoutIdentity, deletions?: { baseCommit: string; paths: readonly string[] }) {
    return this.lock(id, async () => {
      const checkout = await this.matchingCheckout(id, identity);
      if (!checkout) return null;
      const { head, upstream, base } = checkout;
      const { files } = await this.committedTree(id, head);
      const tracked = new Set(files.map(file => file.path));
      const missing = deletions?.paths.filter(path => !tracked.has(path)) ?? [];
      const deletedPaths =
        missing.length && base?.localHead && base.localHead !== head && base.head === deletions?.baseCommit ?
          await this.git.pathsAtAncestor(id, base.localHead, missing)
        : [];
      return { files, head, upstream, deletedPaths };
    });
  }

  async configureRemote(id: string, url: string | null, expectedOrigin?: string | null) {
    return this.lock(id, async () => {
      const record = await this.registered(id);
      const origin = await this.git.origin(id);
      if (expectedOrigin !== undefined && origin !== expectedOrigin)
        throw new Error(this.i18nRuntime.t('error.git.remoteUrlChanged'));
      if (expectedOrigin === undefined && url && origin)
        throw new Error(this.i18nRuntime.t('error.git.originAlreadyExists'));
      if (url === null && !origin && !record.owner) throw new Error(this.i18nRuntime.t('error.git.noSuchOrigin'));
      const address = url === null ? null : parseGithubRemote(url);
      if (url !== null && (!address || address.branch)) throw new Error('请输入 GitHub HTTPS 仓库地址');
      const nextUrl = address ? `https://github.com/${address.owner}/${address.repo}.git` : null;
      if (origin === nextUrl && address?.owner === record.owner && address?.repo === record.repo) return record;
      const next = {
        ...record,
        fetched: undefined,
        lastFetchedAt: undefined,
        localHead: undefined,
        branchBases: [],
        owner: address?.owner ?? null,
        repo: address?.repo ?? null,
        private: false,
        remoteHead: null,
        remoteTree: null,
        remoteEntries: [],
        updatedAt: Date.now()
      };
      await this.records.put(next);
      try {
        await this.git.setOrigin(id, nextUrl);
      } catch (cause) {
        await this.records.put(record);
        throw cause;
      }
      this.changes.next(id);
      return next;
    });
  }

  async fetch(id: string) {
    return this.lock(id, async () => {
      const record = await this.registered(id);
      const { owner, repo } = record;
      if (!owner || !repo) throw new Error(this.i18nRuntime.t('error.git.noRemoteConfigured'));
      const status = await this.git.status(id);
      const { branch } = status;
      const base = forBranch(record, branch);
      let head = await this.connection.remote.fetchHead(owner, repo, branch);
      let localHead = base.localHead;
      if (localHead === undefined && status.head && head && head === base.remoteHead) {
        const remote = await this.connection.remote.open(owner, repo, branch);
        head = remote.record.remoteHead;
        if (head === base.remoteHead) localHead = await this.matchLocalHead(id, status.head, remote.files);
      }
      const now = Date.now();
      await this.records.put({
        ...base,
        localHead,
        fetched: withFetchedHead(base, head),
        lastFetchedAt: now,
        updatedAt: now
      });
      this.changes.next(id);
      return { name: `${owner}/${repo}`, branch, head, changed: head !== base.remoteHead };
    });
  }

  async pull(id: string, knownRemote?: GithubRemoteOpen): Promise<GitSnapshot> {
    return this.lock(id, async () => {
      const record = await this.registered(id);
      const { owner, repo } = record;
      if (!owner || !repo) throw new Error(this.i18nRuntime.t('error.git.noRemoteConfigured'));
      const status = await this.git.status(id);
      const { branch } = status;
      if (
        knownRemote &&
        (knownRemote.record.owner !== owner || knownRemote.record.repo !== repo || knownRemote.record.branch !== branch)
      )
        throw new Error('当前分支或远端已变化，请重试');
      const remote = knownRemote ?? (await this.connection.remote.open(owner, repo, branch));
      const base = forBranch(record, branch);
      const current = await this.withWorktree(id, 'read', () => this.git.snapshot(id));
      const head = remote.record.remoteHead;
      let localHead = base.localHead;
      let snapshot = current;
      if (head !== base.remoteHead) {
        ({ snapshot, localHead } = await this.mergePull(id, base, current, remote));
      } else if (localHead === undefined && status.head) {
        localHead = await this.matchLocalHead(id, status.head, remote.files);
      }
      const now = Date.now();
      await this.records.put({
        ...base,
        ...remote.record,
        projectId: id,
        name: record.name,
        localHead,
        fetched: withFetchedHead(base, head),
        lastFetchedAt: now,
        updatedAt: now
      });
      this.changes.next(id);
      return snapshot;
    });
  }

  async push(id: string, message: string) {
    return this.lock(id, async () => {
      const record = await this.registered(id);
      const snapshot = await this.withWorktree(id, 'read', async () => {
        const status = await this.git.status(id);
        return { ...(await this.git.committed(id)), branch: status.branch, head: status.head };
      });
      const base = forBranch(record, snapshot.branch);
      const observed = fetchedBranchesOf(base).find(item => item.branch === base.branch);
      const target =
        observed?.head === null ? { ...base, remoteHead: null, remoteTree: null, remoteEntries: [] } : base;
      const parent = base.remoteHead ?? (await this.upstreamAncestor(id, base));
      const result = await this.connection.remote.push(target, snapshot.files, message, parent);
      const next = {
        ...base,
        localHead: snapshot.head,
        remoteHead: result.head,
        remoteTree: result.tree,
        remoteEntries: [],
        fetched: withFetchedHead(base, result.head),
        updatedAt: Date.now()
      };
      await this.records.put(next);
      this.changes.next(id);
      return next;
    });
  }

  async setClonedOrigin(record: GithubRepositoryRecord) {
    await this.git.setOrigin(record.projectId, `https://github.com/${record.owner}/${record.repo}.git`);
  }

  runTerminal(request: GithubTerminalRequest) {
    return runWorkspaceGit(this, request);
  }

  async call(request: DesktopWorkspaceRequest): Promise<OrbitValue> {
    const id = request.projectId;
    await this.registered(id);
    const result = await this.editorCommand(id, request);
    return wire(result);
  }

  private async committedTree(id: string, head: string) {
    const cached = this.overlayTree;
    const match = cached?.projectId === id && cached.head === head ? cached : undefined;
    const files = match?.files.deref() ?? (await this.git.committed(id)).files;
    const digests = match?.digests ?? new Map<string, string | null>();
    if (match?.files.deref() !== files) this.overlayTree = { projectId: id, head, files: new WeakRef(files), digests };
    return { files, digests };
  }

  private readHead(id: string, paths: readonly string[]) {
    return this.lock(id, async () => {
      const { head, origin, branch, revision } = await this.git.checkoutRevision(id);
      const address = origin && parseGithubRemote(origin);
      if (!head || !address) return null;
      const { files, digests } = await this.committedTree(id, head);
      const bytesByPath = new Map(files.map(file => [file.path, file.bytes]));
      const blobs = await Promise.all(
        [...new Set(paths)].map(async path => {
          if (digests.has(path)) return { path, sha256: digests.get(path) ?? null };
          const bytes = bytesByPath.get(path);
          const sha256 = bytes ? await hashBytes(bytes) : null;
          if (bytes) digests.set(path, sha256);
          return { path, sha256 };
        })
      );
      return {
        origin: `https://github.com/${address.owner.toLowerCase()}/${address.repo.toLowerCase()}`,
        branch,
        head,
        revision,
        blobs
      };
    });
  }

  private async matchLocalHead(id: string, head: string, remoteFiles: readonly GitFile[]): Promise<string | null> {
    return sameFiles((await this.git.committed(id)).files, remoteFiles) ? head : null;
  }

  private async mergePull(id: string, base: GithubRepositoryRecord, current: GitSnapshot, remote: GithubRemoteOpen) {
    const merged = await this.connection.remote.pull(base, current.files, true, remote);
    const delta = worktreeDelta(current.files, merged.files);
    const matchesRemote = sameFiles(merged.files, remote.files);
    return this.withWorktree(id, 'write', async () => {
      const status = await this.git.status(id);
      const dirty = status.entries.length > 0;
      const canAdopt =
        !!base.localHead &&
        status.head === base.localHead &&
        matchesRemote &&
        status.entries.every(({ index }) => index === ' ' || index === '?');
      const snapshot = await this.git.save(id, delta.changed, current.revision, delta.removed);
      if (dirty && !canAdopt) return { snapshot, localHead: base.localHead };
      const committedDelta = dirty ? worktreeDelta((await this.git.committed(id)).files, merged.files) : delta;
      const paths = [...committedDelta.removed, ...committedDelta.changed.map(file => file.path)];
      let head = status.head;
      if (paths.length) {
        await this.git.stage(id, paths);
        head = await this.git.commit(id, `Pull ${remote.record.name}@${base.branch}`);
      }
      return { snapshot, localHead: matchesRemote ? head : (base.localHead ?? null) };
    });
  }

  private async registerDirectory(root: DiskPath, snapshot: GitSnapshot) {
    const id = snapshot.projectId;
    const url = await this.git.origin(id);
    const address = url ? parseGithubRemote(url) : null;
    const record = {
      ...recordFor(id, root, (await this.git.status(id)).branch),
      owner: address?.owner ?? null,
      repo: address?.repo ?? null
    };
    await this.records.put(record);
    return { record, snapshot };
  }

  private async addDirectory(root: DiskPath, source: string, create: (id: string) => Promise<GitSnapshot>) {
    requireRoot(root);
    const id = projectIdForPath(root);
    return this.lock(id, async () => {
      await this.records.ready();
      if (this.records.find(id)) throw new Error(`目标目录已存在：${toVmPath(root)}`);
      const result = await this.files.run(store =>
        bindVolumeRepository(store, root, id, this.git, { copy: { source, create: () => create(id) } }, snapshot =>
          this.registerDirectory(root, snapshot)
        )
      );
      this.files.notifyChanges([root]);
      this.changes.next(id);
      return result;
    });
  }

  private lock<T>(id: string, task: () => Promise<T>): Promise<T> {
    return navigator.locks.request(`aiao-desktop:git-workspace:${id}`, task);
  }

  private async use<T>(id: string, mode: 'read' | 'index' | 'write', task: () => Promise<T>): Promise<T> {
    return this.lock(id, () => this.withWorktree(id, mode, task));
  }

  private async withWorktree<T>(id: string, mode: 'read' | 'index' | 'write', task: () => Promise<T>): Promise<T> {
    await this.records.ready();
    const root = this.records.find(id)?.rootPath;
    let paths: DiskPath[] = [];
    const result =
      root ?
        await this.files.run(async store => {
          if ((await store.kindOf(root)) !== 'directory')
            throw new GitWorkbenchError('project_missing', '卷内仓库文件夹已不存在');
          if ((await store.kindOf([...root, '.git'])) !== 'file')
            throw new GitWorkbenchError('project_missing', '卷内仓库的 .git 标记已丢失');
          const linked = new TextDecoder().decode(await store.read([...root, '.git']));
          if (linked !== gitfile(id))
            throw new GitWorkbenchError('project_missing', '卷内目录已移动或已指向另一个仓库');
          let disk = await worktreeFiles(store, root);
          const current = await this.git.snapshot(id);
          const journal = await volumeJournal(id);
          const interrupted = await journal.read();
          if (interrupted) {
            paths = await recoverWorkingFiles(store, root, interrupted, disk, current.files);
            await journal.clear();
            disk = await worktreeFiles(store, root);
          }
          const diff = worktreeDelta(current.files, disk);
          if (diff.changed.length || diff.removed.length)
            await this.git.save(id, diff.changed, current.revision, diff.removed);
          if (mode !== 'write') return task();
          await journal.write(await projectionHashes(disk));
          const value = await task();
          const next = worktreeDelta(disk, (await this.git.snapshot(id)).files);
          paths.push(...(await publishWorkingFiles(store, root, next)));
          await journal.clear();
          return value;
        })
      : await task();
    if (paths.length) this.files.notifyChanges(paths);
    if (mode !== 'read') this.changes.next(id);
    return result;
  }

  private async upstreamAncestor(id: string, record: GithubRepositoryRecord): Promise<string | null> {
    const upstreamByLocal = new Map<string, string>();
    for (const { localHead, head } of record.branchBases ?? []) {
      if (localHead) upstreamByLocal.set(localHead, head);
    }
    if (!upstreamByLocal.size) return null;
    const local = await this.git.nearestAncestor(id, [...upstreamByLocal.keys()]);
    return local ? (upstreamByLocal.get(local) ?? null) : null;
  }

  private async matchingCheckout(id: string, identity: CheckoutIdentity) {
    const record = await this.registered(id);
    const { branch, head, origin } = await this.git.checkoutRevision(id);
    if (!head || branch !== identity.branch || checkoutOrigin(origin) !== identity.origin) return null;
    const base = branchBaseOf(record, branch);
    return { head, base, upstream: base?.localHead === head ? base.head : null };
  }

  private async registered(id: string) {
    await this.records.ready();
    const record = this.records.find(id);
    if (!record) throw new GitWorkbenchError('project_missing', '仓库未登记');
    return record;
  }
  private async editorCommand(id: string, request: DesktopWorkspaceRequest): Promise<unknown> {
    switch (request.operation) {
      case 'open':
        return this.open(id);
      case 'save':
        return this.save(
          id,
          request.files.map(file => ({ path: file.path, bytes: decodeBase64(file.base64) })),
          request.expectedRevision,
          request.removedPaths
        );
      case 'remove':
        return this.remove(id, request.path);
      case 'rename':
        return this.rename(id, request.path, request.destination);
      case 'move':
        return this.move(id, request.path, request.destination);
      case 'status':
        return this.status(id);
      case 'stage':
        return this.stage(id, request.paths);
      case 'unstage':
        return this.unstage(id, request.paths);
      case 'readDiff':
        return this.readDiff(id, request.path, request.kind);
      case 'readHead':
        return this.readHead(id, request.paths);
      case 'discardWorking':
        return this.discardWorking(id, request.path);
      case 'commit':
        return this.commit(id, request.message);
      case 'pull':
        return this.pull(id);
      case 'history':
        return this.history(id);
      case 'restore':
        return this.restore(id, request.oid);
    }
  }
}
