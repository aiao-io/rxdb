import { DiskPath, foldName, isWithin, movedOrigin, parentOf, sameName } from './disk-path';
import { DiskEntry, DiskEntryKind, DiskError, DiskFileInfo, DiskFileWrite, DiskStore, nameTaken } from './disk-store';
import { DiskMarker, DiskVolume } from './disk-volume';

interface MemoryFile {
  readonly originalPath?: DiskPath;
  readonly kind: 'file';
  readonly data: Uint8Array;
  readonly modified: number;
}

interface MemoryDirectory {
  readonly originalPath?: DiskPath;
  readonly kind: 'directory';
  readonly children: Map<string, MemoryNode>;
}

type MemoryNode = MemoryFile | MemoryDirectory;

const directory = (): MemoryDirectory => ({ kind: 'directory', children: new Map() });

/**
 * 内存里的磁盘，单测用；行为与生产的 `AiaoRxDiskStore` 一致：路径查找精确，创建与改名按库的唯一索引判重
 * （同级只差大小写的名字抛 `EEXIST`）。列目录按名字排序，便于断言。
 */
export class MemoryDiskStore implements DiskStore {
  private readonly root = directory();

  constructor(private readonly clock: () => number = () => Date.now()) {}

  async list(dir: DiskPath): Promise<DiskEntry[]> {
    const node = this.directoryAt(dir);
    return [...node.children]
      .map(([name, child]) => ({
        name,
        kind: child.kind,
        ...(child.originalPath ? { originalPath: child.originalPath } : {})
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  async kindOf(path: DiskPath): Promise<DiskEntryKind | null> {
    return this.find(path)?.kind ?? null;
  }

  async info(file: DiskPath): Promise<DiskFileInfo> {
    const node = this.fileAt(file);
    return { size: node.data.length, modified: node.modified };
  }

  async read(file: DiskPath): Promise<Uint8Array> {
    return this.fileAt(file).data.slice();
  }

  async write(file: DiskPath, data: Uint8Array): Promise<void> {
    const parent = this.directoryAt(parentOf(file), true);
    const name = this.nameOf(file);
    const existing = parent.children.get(name);
    if (existing?.kind === 'directory') throw new DiskError('EISDIR', file);
    if (!existing) this.requireFreeName(parent, name, file);
    parent.children.set(name, {
      kind: 'file',
      data: data.slice(),
      modified: this.clock(),
      originalPath: existing?.originalPath
    });
  }

  async createFiles(files: readonly DiskFileWrite[]): Promise<void> {
    const reserved = new Map<MemoryDirectory, Map<string, string>>();
    const pending = files.map(({ path, data }) => {
      const parent = this.directoryAt(parentOf(path));
      const name = this.nameOf(path);
      const siblings = reserved.get(parent) ?? new Map<string, string>();
      const key = foldName(name);
      const taken = siblings.get(key) ?? (parent.children.has(name) ? name : undefined);
      if (taken !== undefined) throw nameTaken(path, taken);
      this.requireFreeName(parent, name, path);
      siblings.set(key, name);
      reserved.set(parent, siblings);
      return { parent, name, node: { kind: 'file' as const, data: data.slice(), modified: this.clock() } };
    });
    for (const { parent, name, node } of pending) parent.children.set(name, node);
  }

  async replace(file: DiskPath, data: Uint8Array): Promise<void> {
    this.nameOf(file);
    const node = this.find(file);
    if (!node) throw new DiskError('ENOENT', file);
    if (node.kind === 'directory') throw new DiskError('EISDIR', file);
    this.directoryAt(parentOf(file)).children.set(this.nameOf(file), {
      kind: 'file',
      data: data.slice(),
      modified: this.clock(),
      originalPath: node.originalPath
    });
  }

  async mkdir(dir: DiskPath): Promise<void> {
    this.directoryAt(dir, true);
  }

  async mkdirAll(dirs: readonly DiskPath[]): Promise<void> {
    for (const dir of dirs) await this.mkdir(dir);
  }

  async remove(path: DiskPath): Promise<void> {
    const parent = this.find(parentOf(path));
    if (parent?.kind === 'directory') parent.children.delete(this.nameOf(path));
  }

  async move(from: DiskPath, to: DiskPath): Promise<void> {
    const node = this.find(from);
    if (!node) throw new DiskError('ENOENT', from);
    const target = this.directoryAt(parentOf(to), true);
    if (target.children.has(this.nameOf(to))) throw new DiskError('EEXIST', to);
    this.requireFreeName(target, this.nameOf(to), to, node);
    if (isWithin(to, from)) throw new DiskError('EACCES', to);
    const originalPath = movedOrigin(from, to, node.originalPath) ?? undefined;
    target.children.set(this.nameOf(to), { ...node, originalPath });
    (this.find(parentOf(from)) as MemoryDirectory).children.delete(this.nameOf(from));
  }

  /** 同级已有只在大小写上不同的另一个名字就抛 `EEXIST`；`self` 是正在改名的节点，它自己的旧名字不算。 */
  private requireFreeName(dir: MemoryDirectory, name: string, path: DiskPath, self?: MemoryNode): void {
    for (const [other, node] of dir.children)
      if (other !== name && node !== self && sameName(other, name)) throw nameTaken(path, other);
  }

  private nameOf(path: DiskPath): string {
    const name = path.at(-1);
    if (name === undefined) throw new DiskError('EACCES', path, 'The volume root cannot be replaced');
    return name;
  }

  private find(path: DiskPath): MemoryNode | null {
    let node: MemoryNode = this.root;
    for (const name of path) {
      const next: MemoryNode | undefined = node.kind === 'directory' ? node.children.get(name) : undefined;
      if (!next) return null;
      node = next;
    }
    return node;
  }

  private directoryAt(path: DiskPath, create = false): MemoryDirectory {
    let node: MemoryDirectory = this.root;
    for (const [depth, name] of path.entries()) {
      const existing = node.children.get(name);
      if (!existing && create) this.requireFreeName(node, name, path.slice(0, depth + 1));
      const next = existing ?? (create ? directory() : undefined);
      if (!next) throw new DiskError('ENOENT', path.slice(0, depth + 1));
      if (next.kind !== 'directory') throw new DiskError('ENOTDIR', path.slice(0, depth + 1));
      node.children.set(name, next);
      node = next;
    }
    return node;
  }

  private fileAt(path: DiskPath): MemoryFile {
    const node = this.find(path);
    if (!node) throw new DiskError('ENOENT', path);
    if (node.kind !== 'file') throw new DiskError('EISDIR', path);
    return node;
  }
}

/** 内存卷：完成标记与独占都在内存里，单测用。 */
export function memoryVolume(store = new MemoryDiskStore()): DiskVolume {
  let marker: DiskMarker | null = null;
  let queue: Promise<unknown> = Promise.resolve();
  return {
    store,
    readMarker: async () => marker,
    writeMarker: async next => {
      marker = next;
    },
    clearMarker: async () => {
      marker = null;
    },
    wipe: async () => {
      for (const entry of await store.list([])) await store.remove([entry.name]);
    },
    exclusive: task => {
      const run = queue.then(task);
      queue = run.catch(() => undefined);
      return run;
    }
  };
}
