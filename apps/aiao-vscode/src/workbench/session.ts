import { assertGitPath, assertNoPathCollisions } from './git/git-paths.js';
import { GitWorkbenchError } from './git/git-protocol.js';

/** 工作区的普通文件；二进制内容不会被编辑器隐式转码。 */
export type WorkbenchFiles = Readonly<Record<string, string | Uint8Array>>;

/** 一次已持久化的项目快照。 */
export interface WorkbenchSnapshot {
  readonly projectId: string;
  readonly revision: string;
  readonly files: WorkbenchFiles;
}

/** Git 的 index 与工作区状态。 */
export interface WorkbenchStatus {
  readonly branch: string;
  readonly head: string | null;
  readonly remote?: {
    readonly name: string;
    readonly url: string;
  };
  readonly entries: readonly {
    readonly path: string;
    readonly originalPath?: string;
    readonly index: string;
    readonly worktree: string;
  }[];
}

/** 差异一侧的精确文本或二进制说明。 */
export interface WorkbenchFileVersion {
  readonly exists: boolean;
  readonly binary: boolean;
  readonly text: string | null;
  readonly byteLength: number;
}

/** Git 暂存区或工作区的双侧差异。 */
export interface WorkbenchDiff {
  readonly projectId: string;
  readonly path: string;
  readonly kind: 'working' | 'staged';
  readonly base: WorkbenchFileVersion;
  readonly modified: WorkbenchFileVersion;
}

/** 一个可达 Git 提交。 */
export interface WorkbenchCommit {
  readonly oid: string;
  readonly message: string;
}

/** 当前检出的已提交文件字节摘要；显式 null 表示路径不在提交树中。 */
export interface WorkbenchHeadProof {
  readonly origin: string;
  readonly branch: string;
  readonly head: string;
  readonly revision: string;
  readonly blobs: Readonly<Record<string, string | null>>;
}

/** Git Worker 对工作台暴露的文件与版本管理入口。 */
export interface WorkbenchBackend {
  open(projectId: string): Promise<WorkbenchSnapshot>;
  create(projectId: string, files: WorkbenchFiles): Promise<WorkbenchSnapshot>;
  save(
    projectId: string,
    files: WorkbenchFiles,
    expectedRevision: string,
    removedPaths?: readonly string[]
  ): Promise<WorkbenchSnapshot>;
  remove(projectId: string, path: string): Promise<void>;
  rename(projectId: string, from: string, to: string): Promise<void>;
  /** 移动文件或整个文件夹前缀（单次事务）。 */
  move(projectId: string, from: string, to: string): Promise<void>;
  status(projectId: string): Promise<WorkbenchStatus>;
  /** 桌面绑定仓库可只读核对指定的已提交路径。 */
  readHead?(projectId: string, paths: readonly string[]): Promise<WorkbenchHeadProof | null>;
  stage(projectId: string, paths: readonly string[]): Promise<void>;
  unstage(projectId: string, paths: readonly string[]): Promise<void>;
  readDiff(projectId: string, path: string, kind: 'working' | 'staged'): Promise<WorkbenchDiff>;
  discardWorking(projectId: string, path: string): Promise<WorkbenchSnapshot>;
  commit(projectId: string, message: string): Promise<string>;
  /** 拉取远端快照并保留不冲突的工作区与暂存更改。 */
  pull?(projectId: string): Promise<WorkbenchSnapshot>;
  history(projectId: string): Promise<readonly WorkbenchCommit[]>;
  restore(projectId: string, oid: string): Promise<WorkbenchSnapshot>;
  exportArchive(projectId: string): Promise<Uint8Array>;
  importArchive(projectId: string, bytes: Uint8Array): Promise<void>;
  dispose(): void;
}

/** 可注入的编译输出。 */
export interface WorkbenchCompilation {
  readonly js: string;
  readonly css: string;
  readonly html?: string;
}

/** 已编译预览对应的项目与文件版本。 */
export interface WorkbenchPreview extends WorkbenchCompilation {
  readonly projectId: string;
  readonly revision: string;
  readonly runId: number;
}

/** 未保存文本与其编辑基线；源码保存和 Git 暂存不包含此恢复记录。 */
export type WorkbenchDrafts = Readonly<Record<string, { readonly base: string | null; readonly content: string }>>;

/** 文件选择时的预览策略；替换目标由当前编辑器组确定。 */
export interface WorkbenchFileSelection {
  readonly preview?: boolean;
  readonly replacePreview?: string;
}

/** 远程候选仅写入匹配的项目，其他外部写入默认保留编辑缓冲。 */
export type WorkbenchExternalFilesOptions =
  | { readonly mode: 'merge' }
  | {
      readonly mode: 'adjudicate';
      readonly projectId: string;
      readonly sourceId: string;
      readonly branch?: string;
      readonly signal?: AbortSignal;
    };

/** 远程文件内容，null 表示远端删除。 */
export type WorkbenchRemoteFile = string | Uint8Array | null;

/** 远程已写入的路径；只对同一配对和本地保存版本有效，不保存正文。 */
export interface WorkbenchRemoteWrites {
  readonly sourceId: string;
  readonly revision: string;
  readonly paths: readonly string[];
}

/** 冲突选择只作用于本机；保存本地稿后仍能查看远程候选。 */
export type WorkbenchRemoteDecision = 'save-local' | 'accept-remote' | 'keep-both';

interface AcceptedRemoteFile {
  readonly path: string;
  readonly local: WorkbenchFiles[string] | undefined;
}

/** 工作台的可订阅状态。 */
export interface WorkbenchState {
  readonly projectId: string | null;
  readonly revision: string | null;
  readonly files: WorkbenchFiles;
  readonly activePath: string | null;
  readonly tabs: readonly string[];
  readonly previewTabs: readonly string[];
  readonly dirty: boolean;
  readonly busy: boolean;
  readonly error: string | null;
  readonly preview: WorkbenchPreview | null;
  readonly remoteConflicts: ReadonlyMap<string, WorkbenchRemoteFile>;
}

const initialState: WorkbenchState = {
  projectId: null,
  revision: null,
  files: {},
  activePath: null,
  tabs: [],
  previewTabs: [],
  dirty: false,
  busy: false,
  error: null,
  preview: null,
  remoteConflicts: new Map()
};

const errorMessage = (cause: unknown): string => (cause instanceof Error ? cause.message : String(cause));
const fileEncoder = new TextEncoder();
const equalFile = (left: string | Uint8Array | undefined, right: string | Uint8Array | undefined): boolean => {
  if (left === right) return true;
  if (left === undefined || right === undefined) return false;
  if (typeof left === 'string' && typeof right === 'string') return false;
  const leftBytes = typeof left === 'string' ? fileEncoder.encode(left) : left;
  const rightBytes = typeof right === 'string' ? fileEncoder.encode(right) : right;
  return leftBytes.length === rightBytes.length && leftBytes.every((byte, index) => byte === rightBytes[index]);
};
const fileAt = (files: WorkbenchFiles, path: string): WorkbenchFiles[string] | undefined =>
  Object.hasOwn(files, path) ? files[path] : undefined;
async function remoteDigest(content: WorkbenchRemoteFile): Promise<string | null> {
  if (content === null) return null;
  const bytes = typeof content === 'string' ? fileEncoder.encode(content) : new Uint8Array(content);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

const equalFiles = (left: WorkbenchFiles, right: WorkbenchFiles): boolean =>
  Object.keys(left).length === Object.keys(right).length &&
  Object.keys(left).every(path => equalFile(left[path], fileAt(right, path)));

/** 管理编辑缓冲、真实保存回执和编译代次，三端共用。 */
export class WorkbenchSession {
  #state: WorkbenchState = initialState;
  #saved: WorkbenchFiles = {};
  #remoteWrites = new Map<string, WorkbenchRemoteFile>();
  #remoteSourceId: string | null = null;
  #listeners = new Set<(state: WorkbenchState) => void>();
  #generation = 0;
  #opening: number | null = null;
  #runId = 0;
  #closed = false;
  #savePending: Promise<void> | null = null;
  #saveTarget = '*';
  #pendingWork = new Map<symbol, number>();

  get state(): WorkbenchState {
    return this.#state;
  }

  constructor(readonly backend: WorkbenchBackend) {}

  subscribe(listener: (state: WorkbenchState) => void): () => void {
    this.#assertOpen();
    this.#listeners.add(listener);
    listener(this.#state);
    return () => this.#listeners.delete(listener);
  }

  /** 某个文件的编辑缓冲是否包含未保存修改。 */
  isModified(path: string): boolean {
    return !equalFile(fileAt(this.#state.files, path), fileAt(this.#saved, path));
  }

  /** 返回独立的已保存快照，未保存缓冲不会进入外部运行环境。 */
  getSavedSnapshot(): WorkbenchSnapshot {
    const projectId = this.#project();
    const revision = this.#state.revision;
    if (!revision) throw new Error('项目尚未保存');
    const files = Object.fromEntries(
      Object.entries(this.#saved).map(([path, value]) => [path, typeof value === 'string' ? value : value.slice()])
    );
    return Object.freeze({ projectId, revision, files: Object.freeze(files) });
  }

  /** 返回可跨重载的写入归属；本地保存发生变化时不会沿用旧记录。 */
  getRemoteWrites(): WorkbenchRemoteWrites | undefined {
    const { revision } = this.#state;
    if (!revision || !this.#remoteSourceId || !this.#remoteWrites.size) return undefined;
    return { sourceId: this.#remoteSourceId, revision, paths: [...this.#remoteWrites.keys()].sort() };
  }

  /** 文件已打开且修订号一致时才恢复归属；之后仍须匹配远程配对。 */
  restoreRemoteWrites(writes: WorkbenchRemoteWrites): void {
    this.#project();
    if (writes.revision !== this.#state.revision) return;
    const entries = writes.paths.map(path => {
      assertGitPath(path);
      return [path, fileAt(this.#saved, path) ?? null] as const;
    });
    this.#remoteWrites = new Map(entries);
    this.#remoteSourceId = writes.sourceId;
  }

  /** 只清理已进入匹配仓库及分支 HEAD 的回显归属，不写文件或丢弃草稿。 */
  async reconcileRemoteWrites(
    projectId: string,
    source: { readonly sourceId: string; readonly origin: string; readonly branch: string },
    signal?: AbortSignal
  ): Promise<boolean> {
    const generation = this.#generation;
    const revision = this.#state.revision;
    const active = () =>
      !signal?.aborted &&
      this.#current(generation) &&
      this.#opening === null &&
      !this.#savePending &&
      this.#state.projectId === projectId &&
      this.#state.revision === revision &&
      this.#remoteSourceId === source.sourceId;
    if (!active() || !this.backend.readHead || !this.#remoteWrites.size) return false;
    const paths = [...this.#remoteWrites.keys()].sort();
    const proof = await this.backend.readHead(projectId, paths);
    if (!active() || !proof?.head || proof.origin !== source.origin || proof.branch !== source.branch) return false;
    const matching = await Promise.all(
      paths.map(async path => {
        const value = this.#remoteWrites.get(path);
        const matched =
          value !== undefined && Object.hasOwn(proof.blobs, path) && proof.blobs[path] === (await remoteDigest(value));
        return matched ? path : null;
      })
    );
    if (!active() || !matching.some(path => path !== null)) return false;
    const snapshot = proof.revision === revision ? null : await this.backend.open(projectId);
    if (!active() || (snapshot && (snapshot.projectId !== projectId || snapshot.revision !== proof.revision)))
      return false;
    for (const path of matching) if (path !== null) this.#remoteWrites.delete(path);
    if (snapshot) {
      this.#runId++;
      this.#mergeSavedSnapshot(snapshot, []);
    } else this.#update({});
    return true;
  }

  /** 获取独立于源码文件的未保存文本快照。 */
  getDrafts(): WorkbenchDrafts {
    return Object.fromEntries(
      Object.entries(this.#state.files)
        .filter(([path, value]) => typeof value === 'string' && this.isModified(path))
        .map(([path, content]) => [
          path,
          {
            base: typeof this.#saved[path] === 'string' ? this.#saved[path] : null,
            content: content as string
          }
        ])
    );
  }

  /** 原子恢复草稿并返回编辑基线已变化的文件，保留当前已保存版本。 */
  restoreDrafts(drafts: WorkbenchDrafts): readonly string[] {
    this.#project();
    const entries = Object.entries(drafts);
    for (const [path] of entries) assertGitPath(path);
    const files = {
      ...this.#state.files,
      ...Object.fromEntries(entries.map(([path, draft]) => [path, draft.content]))
    };
    assertNoPathCollisions(Object.keys(files));
    const conflicts = entries
      .filter(([path, draft]) => draft.base !== (this.#saved[path] ?? null))
      .map(([path]) => path);
    this.#update({ files, dirty: !equalFiles(files, this.#saved) });
    return conflicts;
  }

  async open(projectId: string): Promise<void> {
    return this.#transition(() => this.backend.open(projectId));
  }

  /** 重新读取本地工作区，合并拉取后的文件，同时保留编辑缓冲。 */
  refreshSaved(projectId: string, signal: AbortSignal): Promise<void> {
    const generation = this.#generation;
    const active = () =>
      !signal.aborted && this.#current(generation) && this.#opening === null && this.#state.projectId === projectId;
    return this.#queueExternalSave(async () => {
      if (!active()) return;
      const snapshot = await this.backend.open(projectId);
      if (!active() || snapshot.projectId !== projectId || snapshot.revision === this.#state.revision) return;
      this.#runId++;
      this.#mergeSavedSnapshot(snapshot, []);
    });
  }

  async create(projectId: string, files: WorkbenchFiles): Promise<void> {
    return this.#transition(() => this.backend.create(projectId, files));
  }

  select(path: string, options: WorkbenchFileSelection = {}): void {
    this.#assertOpen();
    if (!Object.hasOwn(this.#state.files, path)) throw new Error('文件不存在');
    const opened = this.#state.tabs.includes(path);
    const temporary = options.preview && !this.isModified(path);
    const replaced =
      (
        !opened &&
        temporary &&
        options.replacePreview &&
        this.#state.previewTabs.includes(options.replacePreview) &&
        !this.isModified(options.replacePreview)
      ) ?
        options.replacePreview
      : null;
    const tabs = this.#state.tabs.filter(tab => tab !== replaced);
    if (!opened) tabs.push(path);
    const previewTabs = this.#state.previewTabs.filter(tab => tab !== replaced && (temporary || tab !== path));
    if (!opened && temporary) previewTabs.push(path);
    this.#update({ activePath: path, tabs, previewTabs });
  }

  closeTab(path: string): void {
    this.#assertOpen();
    const tabs = this.#state.tabs.filter(item => item !== path);
    this.#update({
      tabs,
      activePath: this.#state.activePath === path ? (tabs.at(-1) ?? null) : this.#state.activePath
    });
  }

  /** 重开项目时恢复上次的标签与活动文件，不存在的路径被过滤。 */
  restoreTabs(paths: readonly string[], activePath: string | null, previews: readonly string[] = []): void {
    this.#assertOpen();
    const tabs = [...new Set(paths)].filter(path => Object.hasOwn(this.#state.files, path));
    const active = tabs.length && activePath && tabs.includes(activePath) ? activePath : (tabs.at(-1) ?? null);
    this.#update({
      tabs,
      activePath: active,
      previewTabs: previews.filter(path => tabs.includes(path) && !this.isModified(path))
    });
  }

  edit(path: string, content: string): void {
    this.#assertOpen();
    assertGitPath(path);
    const files = { ...this.#state.files, [path]: content };
    assertNoPathCollisions(Object.keys(files));
    this.#update({ files, dirty: !equalFiles(files, this.#saved), error: null });
  }

  discard(): void {
    this.#assertOpen();
    this.#update({ files: { ...this.#saved }, dirty: false, error: null });
  }

  save(paths?: readonly string[]): Promise<void> {
    this.#assertOpen();
    const selected = paths ? [...new Set(paths)] : undefined;
    const target = selected ? JSON.stringify([...selected].sort()) : '*';
    if (this.#savePending) {
      const generation = this.#generation;
      const projectId = this.#state.projectId;
      return target === this.#saveTarget ?
          this.#savePending
        : this.#savePending.then(() => {
            if (!this.#current(generation) || this.#state.projectId !== projectId) return;
            return this.save(selected);
          });
    }
    const pending = this.#performSave(selected);
    this.#saveTarget = target;
    this.#savePending = pending;
    void pending
      .finally(() => {
        if (this.#savePending === pending) this.#savePending = null;
      })
      .catch(() => undefined);
    return pending;
  }

  /** 串行持久化外部变更，远程回显遇到同路径草稿时等待裁决。 */
  applyExternalFiles(
    files: WorkbenchFiles,
    removedPaths: readonly string[],
    options?: WorkbenchExternalFilesOptions
  ): Promise<void> {
    this.#assertOpen();
    const adjudicate = options?.mode === 'adjudicate';
    if (
      adjudicate &&
      (this.#opening !== null || options.projectId !== this.#state.projectId || options.signal?.aborted)
    ) {
      return Promise.resolve();
    }
    const projectId = this.#project();
    const generation = this.#generation;
    const changes = Object.fromEntries(
      Object.entries(files).map(([path, value]) => [path, typeof value === 'string' ? value : value.slice()])
    );
    const removed = [...removedPaths];
    if (!adjudicate) {
      return this.#queueExternalSave(() => this.#performExternalSave(projectId, generation, changes, removed));
    }
    const remote = new Map<string, WorkbenchRemoteFile>(Object.entries(changes));
    for (const path of removed) remote.set(path, null);
    return this.#queueExternalSave(() => this.#applyRemoteFiles(projectId, generation, remote, options));
  }

  /** 只裁决用户确认时看到的候选和草稿，等待写入期间的新编辑仍保留。 */
  resolveRemoteConflict(path: string, decision: WorkbenchRemoteDecision): Promise<void> {
    const projectId = this.#project();
    const candidate = this.#state.remoteConflicts.get(path);
    if (decision === 'keep-both' || candidate === undefined || this.#opening !== null) return Promise.resolve();
    const generation = this.#generation;
    const local = fileAt(this.#state.files, path);
    return this.#queueExternalSave(async () => {
      if (!this.#current(generation) || this.#state.remoteConflicts.get(path) !== candidate) return;
      if (!equalFile(fileAt(this.#state.files, path), local)) return;
      if (decision === 'save-local') return this.#performSave([path]);
      await this.#persistRemoteFiles(projectId, generation, new Map([[path, candidate]]), { path, local });
      if (!this.#current(generation)) return;
      const pending = new Map(this.#state.remoteConflicts);
      pending.delete(path);
      this.#update({ remoteConflicts: pending });
    });
  }

  /** 让在途编译失效，保留上次成功的预览。 */
  cancelRun(): void {
    this.#assertOpen();
    this.#runId++;
  }

  /** 合并磁盘操作的回执，指定路径接受丢弃，其余未保存缓冲继续保留。 */
  applySavedSnapshot(snapshot: WorkbenchSnapshot, overwrittenPaths: readonly string[]): void {
    this.#assertOpen();
    if (snapshot.projectId !== this.#state.projectId) throw new Error('不能应用其他项目的文件回执');
    this.#generation++;
    this.#runId++;
    this.#savePending = null;
    this.#mergeSavedSnapshot(snapshot, overwrittenPaths, false);
  }

  async run(compile: (snapshot: WorkbenchSnapshot) => Promise<WorkbenchCompilation>): Promise<void> {
    this.#project();
    const generation = this.#generation;
    const runId = ++this.#runId;
    await this.save();
    if (!this.#current(generation) || runId !== this.#runId) return;
    if (this.#state.dirty) throw new Error('保存期间内容发生变化，请重新运行');
    return this.#publishSaved(compile, generation, runId);
  }

  /** 仅运行已保存的文件，不顺带持久化其它编辑缓冲。 */
  runSaved(compile: (snapshot: WorkbenchSnapshot) => Promise<WorkbenchCompilation>): Promise<void> {
    this.#project();
    return this.#publishSaved(compile, this.#generation, ++this.#runId);
  }

  async restore(oid: string): Promise<void> {
    const projectId = this.#project();
    return this.#transition(() => this.backend.restore(projectId, oid));
  }

  async remove(path: string): Promise<void> {
    const projectId = this.#project();
    return this.#transition(async () => {
      await this.backend.remove(projectId, path);
      return this.backend.open(projectId);
    });
  }

  async rename(from: string, to: string): Promise<void> {
    const projectId = this.#project();
    return this.#transition(async () => {
      await this.backend.rename(projectId, from, to);
      return this.backend.open(projectId);
    });
  }

  async move(from: string, to: string): Promise<void> {
    const projectId = this.#project();
    return this.#transition(async () => {
      await this.backend.move(projectId, from, to);
      return this.backend.open(projectId);
    });
  }

  dispose(): void {
    if (this.#closed) return;
    this.#closed = true;
    this.#generation++;
    this.#runId++;
    this.#pendingWork.clear();
    this.#listeners.clear();
    this.backend.dispose();
  }

  #mergeSavedSnapshot(
    snapshot: WorkbenchSnapshot,
    overwrittenPaths: readonly string[],
    busy = this.#state.busy,
    remote?: ReadonlyMap<string, WorkbenchRemoteFile>
  ): void {
    if (snapshot.projectId !== this.#state.projectId) throw new Error('不能应用其他项目的文件回执');
    const overwritten = new Set(overwrittenPaths);
    const files: Record<string, string | Uint8Array> = { ...snapshot.files };
    for (const [path, value] of Object.entries(this.#state.files)) {
      if (!overwritten.has(path) && !equalFile(value, fileAt(this.#saved, path))) files[path] = value;
    }
    for (const path of overwritten) this.#remoteWrites.delete(path);
    this.#setSaved(snapshot.files);
    for (const [path, content] of remote ?? []) this.#remoteWrites.set(path, content);
    const tabs = this.#state.tabs.filter(path => Object.hasOwn(files, path));
    const activePath =
      this.#state.activePath && Object.hasOwn(files, this.#state.activePath) ?
        this.#state.activePath
      : (tabs.at(-1) ?? null);
    this.#update({
      revision: snapshot.revision,
      files,
      tabs,
      activePath,
      dirty: !equalFiles(files, snapshot.files),
      busy,
      error: null
    });
  }

  #setSaved(files: WorkbenchFiles): void {
    for (const [path, content] of this.#remoteWrites) {
      if (!equalFile(fileAt(files, path), content ?? undefined)) this.#remoteWrites.delete(path);
    }
    this.#saved = files;
  }

  async #publishSaved(
    compile: (snapshot: WorkbenchSnapshot) => Promise<WorkbenchCompilation>,
    generation: number,
    runId: number
  ): Promise<void> {
    const projectId = this.#project();
    const revision = this.#state.revision;
    if (!revision) throw new Error('项目尚未保存');
    const release = this.#beginWork(generation);
    this.#update({ error: null });
    try {
      const result = await compile({ projectId, revision, files: { ...this.#saved } });
      if (!this.#current(generation) || runId !== this.#runId) return;
      this.#update({ preview: { ...result, projectId, revision, runId } });
    } catch (cause) {
      if (this.#current(generation) && runId === this.#runId) this.#update({ error: errorMessage(cause) });
      throw cause;
    } finally {
      release();
    }
  }

  async #performSave(paths?: readonly string[]): Promise<void> {
    const projectId = this.#project();
    const revision = this.#state.revision;
    if (!this.#state.dirty || !revision) return;
    if (paths && !paths.some(path => this.isModified(path))) return;
    const files: Record<string, string | Uint8Array> = paths ? { ...this.#saved } : { ...this.#state.files };
    for (const path of paths ?? []) {
      if (!Object.hasOwn(this.#state.files, path)) throw new Error(`文件不存在：${path}`);
      files[path] = this.#state.files[path];
    }
    const generation = this.#generation;
    const release = this.#beginWork(generation);
    this.#update({ error: null });
    try {
      const result = await this.backend.save(projectId, files, revision);
      if (!this.#current(generation)) return;
      this.#setSaved(result.files);
      this.#update({ revision: result.revision, dirty: !equalFiles(this.#state.files, result.files) });
    } catch (cause) {
      if (this.#current(generation)) this.#update({ error: errorMessage(cause) });
      throw cause;
    } finally {
      release();
    }
  }

  #queueExternalSave(work: () => Promise<void>): Promise<void> {
    const pending = (this.#savePending ?? Promise.resolve()).then(work);
    this.#saveTarget = '';
    this.#savePending = pending;
    void pending
      .finally(() => {
        if (this.#savePending === pending) this.#savePending = null;
      })
      .catch(() => undefined);
    return pending;
  }

  async #applyRemoteFiles(
    projectId: string,
    generation: number,
    remote: ReadonlyMap<string, WorkbenchRemoteFile>,
    { sourceId, branch, signal }: Extract<WorkbenchExternalFilesOptions, { mode: 'adjudicate' }>
  ): Promise<void> {
    if (signal?.aborted || !this.#current(generation)) return;
    if (!sourceId.trim()) throw new Error('远程工作树配对身份不能为空');
    if (sourceId !== this.#remoteSourceId) {
      this.#remoteWrites.clear();
      this.#remoteSourceId = sourceId;
      this.#update({ remoteConflicts: new Map() });
    }
    if (!remote.size) return;
    const status = await this.backend.status(projectId);
    if (signal?.aborted || !this.#current(generation) || (branch && status.branch !== branch)) return;
    const localChanges = new Set(
      status.entries.flatMap(({ path, originalPath }) => (originalPath ? [path, originalPath] : [path]))
    );
    const staged = new Set(
      status.entries
        .filter(({ index }) => index !== ' ' && index !== '?')
        .flatMap(({ path, originalPath }) => (originalPath ? [path, originalPath] : [path]))
    );
    const pending = new Map(this.#state.remoteConflicts);
    const writes = new Map<string, WorkbenchRemoteFile>();
    for (const [path, content] of remote) {
      assertGitPath(path);
      const next = content ?? undefined;
      const saved = fileAt(this.#saved, path);
      if (equalFile(next, saved)) {
        pending.delete(path);
        continue;
      }
      const prior = this.#remoteWrites.get(path);
      const locallyChanged =
        staged.has(path) || (localChanges.has(path) && (prior === undefined || !equalFile(saved, prior ?? undefined)));
      const candidate = pending.get(path);
      if (
        !(candidate !== undefined || locallyChanged || this.isModified(path)) ||
        equalFile(next, fileAt(this.#state.files, path))
      ) {
        writes.set(path, content);
        continue;
      }
      if (candidate === undefined || !equalFile(next, candidate ?? undefined)) pending.set(path, content);
    }
    this.#update({ remoteConflicts: pending });
    if (!writes.size) return;
    await this.#persistRemoteFiles(projectId, generation, writes);
    if (!this.#current(generation)) return;
    const settled = new Map(this.#state.remoteConflicts);
    for (const [path, content] of writes) {
      if (this.isModified(path)) settled.set(path, content);
      else settled.delete(path);
    }
    this.#update({ remoteConflicts: settled });
  }

  async #persistRemoteFiles(
    projectId: string,
    generation: number,
    remote: ReadonlyMap<string, WorkbenchRemoteFile>,
    accepted?: AcceptedRemoteFile
  ): Promise<void> {
    const files: [string, WorkbenchFiles[string]][] = [];
    const removed: string[] = [];
    for (const [path, content] of remote) {
      if (content === null) removed.push(path);
      else files.push([path, content]);
    }
    await this.#performExternalSave(projectId, generation, Object.fromEntries(files), removed, {
      writes: remote,
      accepted
    });
  }

  async #performExternalSave(
    projectId: string,
    generation: number,
    changes: WorkbenchFiles,
    removedPaths: readonly string[],
    remote?: { readonly writes: ReadonlyMap<string, WorkbenchRemoteFile>; readonly accepted?: AcceptedRemoteFile }
  ): Promise<void> {
    if (!this.#current(generation) || this.#state.projectId !== projectId) return;
    const revision = this.#state.revision;
    if (!revision) throw new Error('项目尚未保存');
    const release = this.#beginWork(generation);
    this.#update({ error: null });
    try {
      this.#assertExternalPaths(changes, removedPaths, remote ? '远程变更' : '终端文件');
      const snapshot = await this.backend.save(projectId, changes, revision, removedPaths);
      if (!this.#current(generation)) return;
      this.#runId++;
      const accepted = remote?.accepted;
      const overwritten =
        accepted && equalFile(fileAt(this.#state.files, accepted.path), accepted.local) ? [accepted.path] : [];
      this.#mergeSavedSnapshot(snapshot, overwritten, this.#state.busy, remote?.writes);
    } catch (cause) {
      if (this.#current(generation)) this.#update({ error: errorMessage(cause) });
      throw cause;
    } finally {
      release();
    }
  }

  #assertExternalPaths(changes: WorkbenchFiles, removedPaths: readonly string[], source: string): void {
    const paths = new Set(Object.keys(this.#saved));
    for (const path of removedPaths) paths.delete(path);
    for (const path of Object.keys(changes)) paths.add(path);
    for (const path of Object.keys(this.#state.files)) {
      if (this.isModified(path)) paths.add(path);
    }
    try {
      assertNoPathCollisions([...paths]);
    } catch (cause) {
      throw new GitWorkbenchError(
        'path_collision',
        `${source}与未保存草稿存在路径冲突，请先保存或丢弃草稿后重试：${errorMessage(cause)}`,
        { cause }
      );
    }
  }

  async #transition(operation: () => Promise<WorkbenchSnapshot>): Promise<void> {
    this.#assertClean();
    const generation = ++this.#generation;
    this.#opening = generation;
    this.#runId++;
    this.#savePending = null;
    const release = this.#beginWork(generation);
    this.#update({ error: null });
    try {
      const snapshot = await operation();
      if (!this.#current(generation)) return;
      if (this.#state.dirty) throw new Error('操作期间内容发生变化，请先保存或显式丢弃编辑缓冲');
      this.#replace(snapshot);
    } catch (cause) {
      if (this.#current(generation)) this.#update({ error: errorMessage(cause) });
      throw cause;
    } finally {
      if (this.#opening === generation) this.#opening = null;
      release();
    }
  }

  #beginWork(generation: number): () => void {
    const token = Symbol();
    this.#pendingWork.set(token, generation);
    this.#update({ busy: true });
    return () => {
      this.#pendingWork.delete(token);
      if (this.#current(generation)) this.#update({ busy: [...this.#pendingWork.values()].includes(generation) });
    };
  }

  #project(): string {
    this.#assertOpen();
    if (!this.#state.projectId) throw new Error('请先打开项目');
    return this.#state.projectId;
  }

  #assertOpen(): void {
    if (this.#closed) throw new Error('工作台已关闭');
  }

  #assertClean(): void {
    this.#assertOpen();
    if (this.#state.dirty) throw new Error('存在未保存内容，请先保存或显式丢弃');
  }

  #current(generation: number): boolean {
    return !this.#closed && generation === this.#generation;
  }

  #replace(snapshot: WorkbenchSnapshot): void {
    this.#remoteWrites.clear();
    this.#remoteSourceId = null;
    this.#saved = snapshot.files;
    const activePath =
      Object.keys(snapshot.files).find(path => /^(src\/)?(main|App)\./.test(path)) ??
      Object.keys(snapshot.files)[0] ??
      null;
    this.#update({
      ...snapshot,
      activePath,
      tabs: activePath ? [activePath] : [],
      previewTabs: [],
      dirty: false,
      error: null,
      preview: null,
      remoteConflicts: new Map()
    });
  }

  #update(update: Partial<WorkbenchState>): void {
    const next = { ...this.#state, ...update };
    this.#state = {
      ...next,
      previewTabs: next.previewTabs.filter(
        path => next.tabs.includes(path) && equalFile(next.files[path], this.#saved[path])
      )
    };
    this.#listeners.forEach(listener => listener(this.#state));
  }
}
