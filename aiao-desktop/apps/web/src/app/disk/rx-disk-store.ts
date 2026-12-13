import type { IRepository } from '@aiao/rx';
import type { AiaoRxFileStorage } from '@aiao/rx-plugin-storage';

import { DesktopFile } from './desktop-file.entity';
import { mimeTypeOf } from './disk-kinds';
import { DiskPath, foldName, isWithin, movedOrigin, parentOf } from './disk-path';
import { DiskEntry, DiskEntryKind, DiskError, DiskFileInfo, DiskFileWrite, DiskStore, nameTaken } from './disk-store';

/** storage 插件里存放文件体的目录：文件体按随机名平铺，改名与移动只改目录树，不动 OPFS。 */
export const BLOB_DIR = 'blobs';

const ALL = { combinator: 'and' as const, rules: [] };

/** 行的 id；卷根下的条目的父 id 为 `null`。 */
type FileId = DesktopFile['id'];
type ParentId = FileId | null;
type CreateEntry = (entry: DesktopFile) => Promise<DesktopFile>;

export interface AiaoRxDiskDependencies {
  repository(): Promise<IRepository<typeof DesktopFile>>;
  writeEntries(task: (create: CreateEntry) => Promise<void>): Promise<void>;
  instantiate(data: Partial<DesktopFile>): DesktopFile;
  storage(): AiaoRxFileStorage;
  contentReleased(id: string): Promise<void>;
  now(): number;
  /**
   * 库的 `data_version`（SQLite 的 `PRAGMA data_version`）：别的连接（别的标签页）提交过写入，它就和上次读到的不一样；
   * 本连接自己的提交不会改它。{@link AiaoRxDiskStore.refresh} 凭它判断内存索引是不是还对得上库。
   */
  dataVersion(): Promise<number>;
}

/** 目录树的内存索引：按 id，以及按「父 id → 折叠后的名字 → 原样的名字」。卷根的父 id 为 `null`。 */
class FileIndex {
  private readonly byId = new Map<FileId, DesktopFile>();
  /**
   * 同级先按 {@link foldName} 归拢、再按原样的名字：路径查找走原样的名字（精确），重名判断走折叠后的名字，与库的唯一索引同口径。
   * 一个折叠名下通常只有一行；库里本来就并存的名字（折叠规则比库宽，例如 `É` 与 `é`）才会有多行，它们互不混淆。
   */
  private readonly byParent = new Map<ParentId, Map<string, Map<string, DesktopFile>>>();

  constructor(rows: Iterable<DesktopFile>) {
    for (const row of rows) this.add(row);
  }

  copy(): FileIndex {
    return new FileIndex(this.byId.values());
  }

  add(row: DesktopFile): void {
    this.byId.set(row.id, row);
    const parentId = row.parentId ?? null;
    const siblings = this.byParent.get(parentId) ?? new Map<string, Map<string, DesktopFile>>();
    const sameFold = siblings.get(foldName(row.name)) ?? new Map<string, DesktopFile>();
    sameFold.set(row.name, row);
    siblings.set(foldName(row.name), sameFold);
    this.byParent.set(parentId, siblings);
  }

  drop(id: FileId, parentId: ParentId, name: string): void {
    this.byId.delete(id);
    this.byParent.get(parentId)?.get(foldName(name))?.delete(name);
  }

  /** 按原样的名字精确查找。 */
  child(parentId: ParentId, name: string): DesktopFile | undefined {
    return this.byParent.get(parentId)?.get(foldName(name))?.get(name);
  }

  /** 同级里和 `name` 只差大小写的另一行；`except` 是正在改名的那一行，它自己不算。没有为 `undefined`。 */
  variant(parentId: ParentId, name: string, except?: FileId): DesktopFile | undefined {
    const sameFold = this.byParent.get(parentId)?.get(foldName(name));
    return [...(sameFold?.values() ?? [])].find(row => row.name !== name && row.id !== except);
  }

  children(parentId: ParentId): DesktopFile[] {
    return [...(this.byParent.get(parentId)?.values() ?? [])].flatMap(sameFold => [...sameFold.values()]);
  }

  /** 深度优先、子项在前：删除时先删叶子。 */
  subtree(row: DesktopFile): DesktopFile[] {
    return [...this.children(row.id).flatMap(child => this.subtree(child)), row];
  }
}

const leaf = (path: DiskPath): string => {
  const name = path.at(-1);
  if (name === undefined) throw new DiskError('EACCES', path, 'Macintosh HD itself cannot be changed');
  return name;
};

/**
 * Macintosh HD 的存储后端：目录树与元数据是 `DesktopFile` 行，文件体交给 storage 插件（OPFS）。
 *
 * 路径查找是精确的；创建与改名按库的唯一索引（`desktop_file_parent_name`，不区分大小写）判重：同级已有只差大小写的另一个名字，
 * 就在写库之前抛 `EEXIST`（{@link nameTaken}），所以唯一索引的约束错误不会冒到界面；把节点改成只差大小写的自己的名字是允许的。
 *
 * 内存索引对本标签页的写入是写穿的；别的标签页也写同一个库（ADESK-US-105），所以调用方要在跨标签页的独占锁里、
 * 每次操作之前先 {@link refresh}：库被别的标签页改过就丢掉索引、重读。不这样做，索引里没有别的标签页新建的文件，
 * 或者还留着已经被它删掉、改名的文件。
 */
export class AiaoRxDiskStore implements DiskStore {
  private index: Promise<FileIndex> | null = null;
  /** 最近一次 {@link refresh} 看到的库的 data_version。 */
  private seenVersion: number | undefined;
  /** 收到过别的标签页的写入通知，下一次 {@link refresh} 要重读索引。 */
  private stale = false;
  private mutations = 0;

  /** 本存储写过库的次数（新建、覆盖、建目录、删除、移动）。调用方比较一次操作前后的值，就知道它有没有改过磁盘。 */
  get revision(): number {
    return this.mutations;
  }

  constructor(private readonly deps: AiaoRxDiskDependencies) {}

  /** 库被整体改写（抹掉）之后丢掉索引，下次用时重读。 */
  invalidate(): void {
    this.index = null;
  }

  /**
   * 别的标签页写了磁盘（收到它的广播）：下一次 {@link refresh} 重读索引。不立刻丢索引——广播随时可能到，
   * 而正在进行的操作还拿着当前的索引：中途换成一份新读的，这次操作写进旧索引的行就留不到新索引里。
   */
  markStale(): void {
    this.stale = true;
  }

  /** 别的标签页提交过写入（库的 data_version 变了，或收到过它的广播）就丢掉索引，下次用时重读；否则什么也不做。 */
  async refresh(): Promise<void> {
    const version = await this.deps.dataVersion();
    if (version === this.seenVersion && !this.stale) return;
    this.seenVersion = version;
    this.stale = false;
    this.index = null;
  }

  async list(dir: DiskPath): Promise<(DiskEntry & { readonly id: FileId })[]> {
    const index = await this.loaded();
    const parentId = await this.directoryId(dir);
    return index.children(parentId).map(row => ({
      id: row.id,
      name: row.name,
      kind: row.type === 'folder' ? 'directory' : 'file',
      ...(row.originalPath ? { originalPath: row.originalPath } : {})
    }));
  }

  async idAt(path: DiskPath): Promise<FileId | undefined> {
    return (await this.find(path))?.id;
  }

  async kindOf(path: DiskPath): Promise<DiskEntryKind | null> {
    if (!path.length) return 'directory';
    const row = await this.find(path);
    if (!row) return null;
    return row.type === 'folder' ? 'directory' : 'file';
  }

  async info(file: DiskPath): Promise<DiskFileInfo> {
    const row = await this.fileRow(file);
    return { size: row.size, modified: row.modifiedAt.getTime() };
  }

  async read(file: DiskPath): Promise<Uint8Array> {
    const row = await this.fileRow(file);
    if (!row.contentId) return new Uint8Array(0);
    return new Uint8Array(await (await this.deps.storage().read(row.contentId)).arrayBuffer());
  }

  async write(file: DiskPath, data: Uint8Array): Promise<void> {
    const index = await this.loaded();
    const parentId = await this.ensureDirectory(parentOf(file));
    const name = leaf(file);
    const existing = index.child(parentId, name);
    if (existing?.type === 'folder') throw new DiskError('EISDIR', file);
    if (!existing) this.requireFreeName(index, parentId, file);
    await this.putContent(index, { name, parentId, existing }, data);
  }

  async createFiles(files: readonly DiskFileWrite[]): Promise<void> {
    if (!files.length) return;
    const index = await this.loaded();
    const targets = await this.newFiles(index, files);
    const results = await Promise.allSettled(
      targets.map(async ({ name, parentId, data }) => {
        const mimeType = mimeTypeOf(name);
        const blob = await this.upload(data, mimeType);
        return { name, type: 'file' as const, parentId, mimeType, contentId: blob.id, size: data.length };
      })
    );
    const uploaded = results.flatMap(result => (result.status === 'fulfilled' ? [result.value] : []));
    const created: DesktopFile[] = [];
    try {
      const failure = results.find(result => result.status === 'rejected');
      if (failure) throw failure.reason;
      const modifiedAt = new Date(this.deps.now());
      await this.deps.writeEntries(async create => {
        for (const row of uploaded) created.push(await create(this.deps.instantiate({ ...row, modifiedAt })));
      });
    } catch (error) {
      return this.retractFiles(uploaded, error);
    }
    for (const row of created) index.add(row);
    this.mutations += created.length;
  }

  async replace(file: DiskPath, data: Uint8Array): Promise<void> {
    const name = leaf(file);
    const existing = await this.fileRow(file);
    await this.putContent(await this.loaded(), { name, parentId: existing.parentId ?? null, existing }, data);
  }

  async mkdir(dir: DiskPath): Promise<void> {
    await this.ensureDirectory(dir);
  }

  async mkdirAll(dirs: readonly DiskPath[]): Promise<void> {
    if (!dirs.length) return;
    const index = await this.loaded();
    const staged = index.copy();
    const created: DesktopFile[] = [];
    await this.deps.writeEntries(async create => {
      const stage: CreateEntry = async folder => {
        const row = await create(folder);
        created.push(row);
        return row;
      };
      for (const dir of dirs) await this.fillDirectory(staged, dir, stage);
    });
    for (const row of created) index.add(row);
    this.mutations += created.length;
  }

  async remove(path: DiskPath): Promise<void> {
    const index = await this.loaded();
    const row = await this.find(path);
    if (!row) return;
    const repository = await this.deps.repository();
    const rows = index.subtree(row);
    for (const doomed of rows) {
      const parentId = doomed.parentId ?? null;
      await repository.remove(doomed);
      index.drop(doomed.id, parentId, doomed.name);
      this.mutations++;
    }
    for (const doomed of rows) if (doomed.contentId) await this.releaseContent(doomed.contentId);
  }

  async move(from: DiskPath, to: DiskPath): Promise<void> {
    const index = await this.loaded();
    const row = await this.find(from);
    if (!row) throw new DiskError('ENOENT', from);
    if (await this.find(to)) throw new DiskError('EEXIST', to);
    if (isWithin(to, from)) throw new DiskError('EACCES', to, `“${leaf(from)}” can’t be moved into itself.`);
    const parentId = await this.ensureDirectory(parentOf(to));
    this.requireFreeName(index, parentId, to, row);
    const previous = { parentId: row.parentId ?? null, name: row.name };
    const moved = await (
      await this.deps.repository()
    ).update(row, { parentId, name: leaf(to), originalPath: movedOrigin(from, to, row.originalPath) });
    index.drop(row.id, previous.parentId, previous.name);
    index.add(moved);
    this.mutations++;
  }

  private async newFiles(index: FileIndex, files: readonly DiskFileWrite[]) {
    const targets: { name: string; parentId: ParentId; data: Uint8Array }[] = [];
    const reserved = new Map<ParentId, Map<string, string>>();
    for (const { path, data } of files) {
      const name = leaf(path);
      const parentId = await this.directoryId(parentOf(path));
      const siblingNames = reserved.get(parentId) ?? new Map<string, string>();
      const key = foldName(name);
      const taken = index.child(parentId, name)?.name ?? index.variant(parentId, name)?.name ?? siblingNames.get(key);
      if (taken !== undefined) throw nameTaken(path, taken);
      siblingNames.set(key, name);
      reserved.set(parentId, siblingNames);
      targets.push({ name, parentId, data });
    }
    return targets;
  }

  private async retractFiles(uploaded: readonly { contentId: string }[], error: unknown): Promise<never> {
    const cleanup = await Promise.allSettled(uploaded.map(row => this.deps.storage().delete(row.contentId)));
    const failures = cleanup.flatMap(result => (result.status === 'rejected' ? [result.reason] : []));
    if (failures.length) throw new AggregateError([error, ...failures], 'Failed to remove uncommitted files');
    throw error;
  }

  private upload(data: Uint8Array, mimeType: string) {
    return this.deps
      .storage()
      .upload(new File([data.slice()], crypto.randomUUID(), { type: mimeType }), { path: BLOB_DIR });
  }

  /** 把 `data` 作为文件体写给 `target`：上传新文件体，更新（或新建）文件行，再释放旧文件体；失败时撤回新文件体。 */
  private async putContent(
    index: FileIndex,
    target: { readonly name: string; readonly parentId: ParentId; readonly existing: DesktopFile | undefined },
    data: Uint8Array
  ): Promise<void> {
    const { name, parentId, existing } = target;
    const mimeType = mimeTypeOf(name);
    const blob = await this.upload(data, mimeType);
    const modified = Math.max(this.deps.now(), (existing?.modifiedAt.getTime() ?? -1) + 1);
    const fields = { size: data.length, mimeType, contentId: blob.id, modifiedAt: new Date(modified) };
    /* AiaoRx 的 update 就地改实体：先记下旧文件体，更新之后 existing.contentId 已经是新的了。 */
    const previousContent = existing?.contentId;
    const repository = await this.deps.repository();
    try {
      const row =
        existing ?
          await repository.update(existing, fields)
        : await repository.create(this.deps.instantiate({ name, type: 'file', parentId, ...fields }));
      index.add(row);
      this.mutations++;
    } catch (error) {
      await this.deps.storage().delete(blob.id);
      throw error;
    }
    if (previousContent) await this.releaseContent(previousContent);
  }

  /**
   * 要在 `parentId` 下新建（或改成）`path` 的名字：同级已有只差大小写的另一个名字就抛 `EEXIST`，免得撞上库的唯一索引。
   * `self` 是正在改名的那一行，纯大小写改名不和它自己冲突。
   */
  private requireFreeName(index: FileIndex, parentId: ParentId, path: DiskPath, self?: DesktopFile): void {
    const variant = index.variant(parentId, leaf(path), self?.id);
    if (variant) throw nameTaken(path, variant.name);
  }

  private async releaseContent(id: string): Promise<void> {
    await this.deps.storage().delete(id);
    await this.deps.contentReleased(id);
  }

  private loaded(): Promise<FileIndex> {
    this.index ??= this.deps
      .repository()
      .then(repository => repository.find({ where: ALL }))
      .then(rows => new FileIndex(rows));
    return this.index;
  }

  private async find(path: DiskPath): Promise<DesktopFile | undefined> {
    const index = await this.loaded();
    let parentId: ParentId = null;
    let row: DesktopFile | undefined;
    for (const name of path) {
      row = index.child(parentId, name);
      if (!row) return undefined;
      parentId = row.id;
    }
    return row;
  }

  private async fileRow(path: DiskPath): Promise<DesktopFile> {
    const row = await this.find(path);
    if (!row) throw new DiskError('ENOENT', path);
    if (row.type !== 'file') throw new DiskError('EISDIR', path);
    return row;
  }

  /** 已存在的目录的 id（卷根为 `null`）；不存在时抛 `ENOENT`。 */
  private async directoryId(dir: DiskPath): Promise<ParentId> {
    if (!dir.length) return null;
    const row = await this.find(dir);
    if (!row) throw new DiskError('ENOENT', dir);
    if (row.type !== 'folder') throw new DiskError('ENOTDIR', dir);
    return row.id;
  }

  private async ensureDirectory(dir: DiskPath): Promise<ParentId> {
    return this.fillDirectory(await this.loaded(), dir, async folder => {
      const row = await (await this.deps.repository()).create(folder);
      this.mutations++;
      return row;
    });
  }

  /** 逐级补建目录（`mkdir -p`），返回最深一级的 id。 */
  private async fillDirectory(index: FileIndex, dir: DiskPath, create: CreateEntry): Promise<ParentId> {
    let parentId: ParentId = null;
    for (const [depth, name] of dir.entries()) {
      const existing: DesktopFile | undefined = index.child(parentId, name);
      if (existing && existing.type !== 'folder') throw new DiskError('ENOTDIR', dir.slice(0, depth + 1));
      if (!existing) this.requireFreeName(index, parentId, dir.slice(0, depth + 1));
      const row: DesktopFile = existing ?? (await create(this.folderRow(parentId, name)));
      if (!existing) index.add(row);
      parentId = row.id;
    }
    return parentId;
  }

  private folderRow(parentId: ParentId, name: string): DesktopFile {
    return this.deps.instantiate({
      name,
      type: 'folder',
      parentId,
      size: 0,
      mimeType: null,
      contentId: null,
      modifiedAt: new Date(this.deps.now())
    });
  }
}
