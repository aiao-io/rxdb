import { DiskPath, fromVmPath, toVmPath } from '../disk/disk-path';
import { DiskStore } from '../disk/disk-store';
import { VmFs, VmStat } from './vm-fs';

/** 虚拟机里卷目录的一次扫描：路径 → 类型、大小与修改时间。 */
export type VmSnapshot = ReadonlyMap<string, VmStat>;

/** 两次扫描之间终端做的改动：删掉的（只列最上层）、新建的目录（由浅到深）、新建或改过的文件。 */
export interface VmDiff {
  readonly removed: readonly string[];
  readonly folders: readonly string[];
  readonly files: readonly string[];
}

/** 磁盘这一侧：在 FileSystem 的串行队列里读写。 */
export interface DiskAccess {
  run<T>(task: (store: DiskStore) => Promise<T>): Promise<T>;
}

/** 终端对磁盘的一种改动：删除，或写入（新建、改过的文件）。 */
export type PulledChange = 'remove' | 'write';

/** 终端里的一处改动没能写回磁盘：卷内路径与失败的原因。 */
export interface PullFailure {
  readonly path: DiskPath;
  readonly error: unknown;
}

export interface SyncOptions {
  /** 卷的顶层目录，在虚拟机里挂在根目录下。 */
  readonly roots: readonly string[];
  /** 不同步的名字（例如 `node_modules`），在任何深度都跳过。 */
  readonly ignore: (name: string) => boolean;
  /** 回写后通知桌面已成功写入或删除的路径。 */
  readonly onPulled?: (paths: readonly DiskPath[]) => void;
  /**
   * 终端这一侧的改动能不能写回磁盘（ADESK-US-205 阶段 B）：返回拒绝原因就不写，回写后再用磁盘的现状
   * 把虚拟机里的这些路径恢复回去；返回 `null` 放行。预装应用包在虚拟机的文件系统里没法设成只读，
   * 所以终端里 `rm`、`mv` 会先成功，等下一次扫描（输出停 0.3 秒后，或每 3 秒轮询，最长约 3.3 秒）发现并撤销。
   */
  readonly veto?: (path: DiskPath, change: PulledChange) => string | null;
  /** 有改动被撤销时通知用户，参数是各条拒绝原因（已去重）。 */
  readonly onVetoed?: (reasons: readonly string[]) => void;
  /**
   * 终端里的改动没能写回磁盘（配额耗尽、同级只差大小写的重名……）时通知用户；同一次扫描里的失败合成一次，参数至少有一项。
   * 失败的改动不重试：扫描基线照常推进，同一个文件的同一份内容只失败、通知这一次，要等它在终端里再次变化才会重新写回；
   * 同一次扫描里的其它改动照常落盘。
   */
  readonly onFailed: (failures: readonly PullFailure[]) => void;
}

const DIRECTORY: VmStat = { kind: 'directory', size: 0, mtimeMs: 0 };

const within = (path: string, dir: string): boolean => path === dir || path.startsWith(`${dir}/`);

const depth = (path: string): number => path.split('/').length;

/** `/a/b/c` → `['/a', '/a/b']`。 */
const ancestorsOf = (path: string): string[] => {
  const parts = path.split('/').filter(Boolean);
  return parts.slice(0, -1).map((_, i) => `/${parts.slice(0, i + 1).join('/')}`);
};

const changed = (before: VmStat | undefined, after: VmStat): boolean =>
  !before || before.kind !== 'file' || before.size !== after.size || before.mtimeMs !== after.mtimeMs;

export function diffSnapshots(before: VmSnapshot, after: VmSnapshot): VmDiff {
  const gone = [...before].filter(([path, stat]) => after.get(path)?.kind !== stat.kind).map(([path]) => path);
  return {
    removed: gone.filter(path => !gone.some(other => other !== path && within(path, other))),
    folders: [...after]
      .filter(([path, stat]) => stat.kind === 'directory' && before.get(path)?.kind !== 'directory')
      .map(([path]) => path)
      .sort((a, b) => depth(a) - depth(b)),
    files: [...after]
      .filter(([path, stat]) => stat.kind === 'file' && changed(before.get(path), stat))
      .map(([path]) => path)
  };
}

/** 挂载时攒够这么多字节的文件体就先挂进虚拟机一批：内存峰值约为一批，不随磁盘总量增长。 */
export const MOUNT_BATCH_BYTES = 16 * 1024 * 1024;

type MountNode = { readonly file: { readonly contents: Uint8Array } } | { readonly directory: MountTree };
type MountTree = Record<string, MountNode>;

/**
 * 一批待挂载的目录树，路径从虚拟机根目录起算。Vivari 的挂载是逐项建目录、写文件（合并进已有目录），
 * 所以同一棵树可以分成多批挂进去。
 */
class MountBatch {
  private tree: MountTree = {};
  private bytes = 0;

  constructor(private readonly vm: VmFs) {}

  directory(path: DiskPath): MountTree {
    let tree = this.tree;
    for (const name of path) {
      const node = (tree[name] ??= { directory: {} });
      if ('file' in node) throw new Error(`Not a directory: ${toVmPath(path)}`);
      tree = node.directory;
    }
    return tree;
  }

  async file(dir: DiskPath, name: string, contents: Uint8Array): Promise<void> {
    this.directory(dir)[name] = { file: { contents } };
    this.bytes += contents.byteLength;
    if (this.bytes >= MOUNT_BATCH_BYTES) await this.flush();
  }

  async flush(): Promise<void> {
    const tree = this.tree;
    this.tree = {};
    this.bytes = 0;
    if (Object.keys(tree).length) await this.vm.mount(tree, '/');
  }
}

/** 把磁盘上的一个目录（连同它自己）按批挂进虚拟机。 */
async function mountTree(
  store: DiskStore,
  dir: DiskPath,
  ignore: (name: string) => boolean,
  batch: MountBatch
): Promise<void> {
  batch.directory(dir);
  for (const entry of await store.list(dir)) {
    if (ignore(entry.name)) continue;
    const path = [...dir, entry.name];
    if (entry.kind === 'directory') await mountTree(store, path, ignore, batch);
    else await batch.file(dir, entry.name, await store.read(path));
  }
}

/**
 * 磁盘与终端虚拟机之间的同步。打开终端时把整块磁盘复制进虚拟机；之后
 * 终端里的改动靠扫描发现（Vivari 的 fs 事件不报虚拟机里进程自己的写入），写回磁盘；
 * 桌面这边的改动按路径推进去，并刷新扫描基线，所以不会被当成终端的改动再写回来。
 * 两个方向都以「当时的状态」为准，所有操作串行执行。
 *
 * 写回按项进行：一项写不进磁盘（配额耗尽、同级只差大小写的重名——终端的文件系统区分大小写，磁盘不区分）只算这一项失败，
 * 经 {@link SyncOptions.onFailed} 通知一次，基线照常推进，所以同一份内容不会每轮扫描重试、重复提示；
 * 其它改动照常落盘，虚拟机里失败的文件原样留着，等它再次变化才会重新写回。
 */
export class DiskVmSync {
  private snapshot: VmSnapshot = new Map();
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly disk: DiskAccess,
    private readonly vm: VmFs,
    private readonly options: SyncOptions
  ) {}

  /** 清掉虚拟机里上一轮残留的卷目录（Vivari 会从它自己的 OPFS 镜像恢复旧内容），再分批挂上整块磁盘。 */
  attach(): Promise<void> {
    return this.serial(async () => {
      for (const root of this.options.roots) await this.vm.remove(`/${root}`);
      await this.disk.run(store => this.mountRoots(store));
      this.snapshot = await this.scan(this.rootPaths());
    });
  }

  /** 把终端自上次以来的改动写回磁盘；有改动时返回 `true`（其中写不进去的项不抛错，经 `onFailed` 通知）。 */
  pull(): Promise<boolean> {
    return this.serial(() => this.pullChanges());
  }

  /** 让虚拟机里的这些路径与磁盘一致（新建、写入、移动、删除都按磁盘当前的状态处理）。 */
  push(paths: readonly DiskPath[]): Promise<void> {
    return this.serial(async () => {
      for (const path of paths) await this.pushPath(path);
    });
  }

  private rootPaths(): string[] {
    return this.options.roots.map(root => `/${root}`);
  }

  private async mountRoots(store: DiskStore): Promise<void> {
    const batch = new MountBatch(this.vm);
    for (const root of this.options.roots)
      if ((await store.kindOf([root])) === 'directory') await mountTree(store, [root], this.options.ignore, batch);
    await batch.flush();
  }

  private async mountDirectory(store: DiskStore, dir: DiskPath): Promise<void> {
    const batch = new MountBatch(this.vm);
    await mountTree(store, dir, this.options.ignore, batch);
    await batch.flush();
  }

  private async pullChanges(): Promise<boolean> {
    const current = await this.scan(this.rootPaths());
    const diff = diffSnapshots(this.snapshot, current);
    if (!diff.removed.length && !diff.folders.length && !diff.files.length) {
      this.snapshot = current;
      return false;
    }
    const vetoed = new Map<string, string>();
    const failed = new Map<string, unknown>();
    const permitted = (paths: readonly string[], change: PulledChange): string[] =>
      paths.filter(path => {
        const reason = this.options.veto?.(fromVmPath(path), change) ?? null;
        if (reason) vetoed.set(path, reason);
        return reason === null;
      });
    const removed = permitted(diff.removed, 'remove');
    const files = permitted(diff.files, 'write');
    const contents = await this.readFiles(files, failed);
    await this.writeChanges(removed, diff.folders, contents, failed);
    /* 失败的改动也算看过了：基线推进到这次扫描，下一轮只有终端里再次变化的文件才会再写回。 */
    this.snapshot = current;
    if (failed.size) this.options.onFailed([...failed].map(([path, error]) => ({ path: fromVmPath(path), error })));
    for (const path of vetoed.keys()) await this.pushPath(fromVmPath(path));
    if (vetoed.size) this.options.onVetoed?.([...new Set(vetoed.values())]);
    return true;
  }

  /** 逐项写回：一项失败记进 `failed` 就继续下一项，不挡住同一批里的其它改动。 */
  private async writeChanges(
    removed: readonly string[],
    folders: readonly string[],
    contents: ReadonlyMap<string, Uint8Array>,
    failed: Map<string, unknown>
  ): Promise<void> {
    const applied = new Set<string>();
    const attempt = async (path: string, write: () => Promise<void>): Promise<void> => {
      try {
        await write();
        applied.add(path);
      } catch (error) {
        failed.set(path, error);
      }
    };
    try {
      await this.disk.run(async store => {
        for (const path of removed) await attempt(path, () => store.remove(fromVmPath(path)));
        for (const path of folders) await attempt(path, () => store.mkdir(fromVmPath(path)));
        for (const [path, data] of contents) await attempt(path, () => store.write(fromVmPath(path), data));
      });
    } finally {
      if (applied.size) this.options.onPulled?.([...applied].map(fromVmPath));
    }
  }

  /** 扫描之后才消失的文件跳过，下一轮扫描会把它当作删除；读不出来的记进 `failed`，不连累别的文件。 */
  private async readFiles(paths: readonly string[], failed: Map<string, unknown>): Promise<Map<string, Uint8Array>> {
    const contents = new Map<string, Uint8Array>();
    for (const path of paths) {
      try {
        const data = await this.readFile(path);
        if (data) contents.set(path, data);
      } catch (error) {
        failed.set(path, error);
      }
    }
    return contents;
  }

  private async readFile(path: string): Promise<Uint8Array | null> {
    try {
      return await this.vm.read(path);
    } catch (error) {
      if ((await this.vm.stat(path)) === null) return null;
      throw error;
    }
  }

  private async pushPath(path: DiskPath): Promise<void> {
    if (!path.length || !this.options.roots.includes(path[0])) return;
    const vmPath = toVmPath(path);
    const kind = await this.disk.run(store => store.kindOf(path));
    await this.vm.remove(vmPath);
    if (kind === 'file') await this.vm.write(vmPath, await this.disk.run(store => store.read(path)));
    if (kind === 'directory') await this.disk.run(store => this.mountDirectory(store, path));
    const next = new Map([...this.snapshot].filter(([key]) => !within(key, vmPath)));
    if (kind !== null) for (const [key, stat] of await this.scan([vmPath])) next.set(key, stat);
    /* 写文件会顺带建出父目录（例如第一次移进废纸篓时的 .Trash），基线里也要有它们。 */
    for (const ancestor of ancestorsOf(vmPath))
      if (!next.has(ancestor) && (await this.vm.stat(ancestor))?.kind === 'directory') next.set(ancestor, DIRECTORY);
    this.snapshot = next;
  }

  private async scan(starts: readonly string[]): Promise<Map<string, VmStat>> {
    const out = new Map<string, VmStat>();
    for (const start of starts) {
      const stat = await this.vm.stat(start);
      if (!stat) continue;
      out.set(start, stat);
      if (stat.kind === 'directory') await this.walk(start, out);
    }
    return out;
  }

  private async walk(dir: string, out: Map<string, VmStat>): Promise<void> {
    for (const entry of await this.vm.list(dir)) {
      if (entry.kind === 'other' || this.options.ignore(entry.name)) continue;
      const path = `${dir}/${entry.name}`;
      const stat = entry.kind === 'directory' ? DIRECTORY : await this.vm.stat(path);
      if (!stat) continue;
      out.set(path, stat);
      if (stat.kind === 'directory') await this.walk(path, out);
    }
  }

  private serial<T>(task: () => Promise<T>): Promise<T> {
    const run = this.queue.then(task);
    this.queue = run.catch(() => undefined);
    return run;
  }
}
