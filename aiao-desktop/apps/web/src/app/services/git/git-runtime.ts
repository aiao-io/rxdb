import { assertGitFileLimits, decodeGitArchive, encodeGitArchive, type GitArchive } from './git-archive.js';
import { gitFileVersion } from './git-diff.js';
import { parseGitIndex } from './git-index.js';
import { gitTreeFromListing, parseGitTree, readLooseObject, type GitObject } from './git-object.js';
import { originUrl, withOrigin } from './git-origin.js';
import {
  assertGitPath,
  assertNoPathCollisions,
  assertProjectId,
  GIT_WORKBENCH_ROOT,
  literalGitPathspec
} from './git-paths.js';
import {
  GIT_WORKBENCH_LIMITS,
  GitWorkbenchError,
  type GitBranch,
  type GitCommit,
  type GitCommitFileChange,
  type GitFile,
  type GitFileDiff,
  type GitHistoryComparison,
  type GitInspection,
  type GitSnapshot,
  type GitStatus
} from './git-protocol.js';
import { parseGitStatus } from './git-status.js';

interface WasmFilesystem {
  chdir(path: string): void;
  mkdir(path: string): void;
  readdir(path: string): string[];
  readFile(path: string): Uint8Array<ArrayBuffer>;
  writeFile(path: string, bytes: Uint8Array<ArrayBuffer>): void;
  unlink(path: string): void;
  rmdir(path: string): void;
  stat(path: string): { mode: number };
  lstat(path: string): { mode: number };
  isDir(mode: number): boolean;
  isFile(mode: number): boolean;
  analyzePath(path: string): { exists: boolean };
}

interface WasmGit {
  readonly module: {
    readonly FS: WasmFilesystem;
    readonly HEAPU8: Uint8Array;
    opfsLoadTree(path: string): Promise<boolean>;
    opfsWriteFile(path: string, bytes: Uint8Array<ArrayBuffer> | string): Promise<void>;
  };
  run(args: string[]): Promise<number>;
}

interface GitLoader {
  loadOpfsGit(options: {
    variant: 'jspi';
    baseUrl: string;
    user: string;
    email: string;
    moduleOverrides: {
      print(value: unknown): void;
      printErr(value: unknown): void;
      /** /dev/stdout 设备的逐字节输出（glue 在提供了该回调时把 fd 1 接到设备而不是 TTY）。 */
      stdout?: (byte: number) => void;
    };
  }): Promise<WasmGit>;
}

interface ProjectContext {
  readonly projectId: string;
  readonly root: string;
  readonly directory: FileSystemDirectoryHandle;
  revision: number;
}

export interface GitTerminalTree {
  readonly files: readonly GitFile[];
  readonly directories: readonly string[];
}

export interface GitTerminalCommand extends GitTerminalTree {
  /** 终端实际显示的工作区绝对路径。 */
  readonly worktree: string;
  readonly args: readonly string[];
  /** 相对工作区根目录的当前目录，空字符串表示根目录。 */
  readonly cwd: string;
}

export interface GitTerminalResult extends GitTerminalTree {
  readonly exitCode: number;
  readonly stdout: string;
  readonly stderr: string;
}

/** 随桌面分发的 wasm-git 包版本。 */
export const GIT_TERMINAL_VERSION = 'git version 0.0.17 (wasm-git)';

export const isGitVersionRequest = (args: readonly string[]): boolean =>
  args.length === 1 && (args[0] === '--version' || args[0] === '-v' || args[0] === 'version');

const INIT_VALUE_OPTIONS = new Set([
  '-b',
  '--initial-branch',
  '--template',
  '--separate-git-dir',
  '--object-format',
  '--ref-format'
]);

function parseCommit(oid: string, raw: string): GitCommit {
  const separator = raw.indexOf('\n\n');
  const header = separator < 0 ? raw : raw.slice(0, separator);
  const body = separator < 0 ? '' : raw.slice(separator + 2).trimEnd();
  const line = body.indexOf('\n');
  const author = /^author (.*) <[^>]*> (-?\d+) [+-]\d{4}$/m.exec(header);
  const timestamp = Number(author?.[2]) * 1000;
  return {
    oid,
    message: line < 0 ? body : body.slice(0, line),
    description: line < 0 ? '' : body.slice(line + 1).trimStart(),
    author: author?.[1] ?? '',
    authoredAt: Math.abs(timestamp) <= 8_640_000_000_000_000 ? timestamp : null
  };
}

function sameFileBytes(previous: Uint8Array<ArrayBuffer> | undefined, next: Uint8Array<ArrayBuffer>): boolean {
  if (!previous || previous.length !== next.length) return false;
  for (let index = 0; index < next.length; index++) if (previous[index] !== next[index]) return false;
  return true;
}

export class GitWorkbenchRuntime {
  #queue: Promise<unknown>;
  #stdout: string[] = [];
  #stderr: string[] = [];
  /** vendored glue 的 /dev/stdout 设备逐字节写入的原始输出；二进制命令（cat-file blob）的内容只有这条通道保真。 */
  #stdoutBytes: number[] = [];
  #git: WasmGit | undefined;
  #scratch = 0;
  readonly #commitMetadata = new Map<string, GitCommit>();

  private get git(): WasmGit {
    if (!this.#git) throw new GitWorkbenchError('unsupported_environment', 'Git runtime is not initialized');
    return this.#git;
  }

  private get fs(): WasmFilesystem {
    return this.git.module.FS;
  }

  get memoryBytes(): number {
    return this.git.module.HEAPU8.buffer.byteLength;
  }

  private constructor() {
    this.#queue = Promise.resolve();
  }

  static async create(
    vendorBaseUrl: string,
    loadModule: (url: string) => Promise<GitLoader> = async url => import(/* @vite-ignore */ url) as Promise<GitLoader>
  ): Promise<GitWorkbenchRuntime> {
    const runtime = new GitWorkbenchRuntime();
    const wasm = WebAssembly as unknown as { Suspending?: unknown };
    if (
      !globalThis.isSecureContext ||
      !navigator.storage?.getDirectory ||
      !navigator.locks?.request ||
      typeof wasm.Suspending !== 'function'
    )
      throw new GitWorkbenchError(
        'unsupported_environment',
        'Secure context, OPFS, Web Locks and WebAssembly JSPI are required'
      );
    const loaderUrl = new URL('lg2_opfs_auto.js', vendorBaseUrl).href;
    const loader = await loadModule(loaderUrl);
    runtime.#git = await loader.loadOpfsGit({
      variant: 'jspi',
      baseUrl: vendorBaseUrl,
      user: 'Browser Workbench',
      email: 'workbench@example.invalid',
      moduleOverrides: {
        print: value => runtime.#stdout.push(String(value)),
        printErr: value => runtime.#stderr.push(String(value)),
        stdout: runtime.stdoutCollector()
      }
    });
    return runtime;
  }

  async runTerminal(command: GitTerminalCommand): Promise<GitTerminalResult> {
    if (isGitVersionRequest(command.args))
      return {
        files: command.files,
        directories: command.directories,
        exitCode: 0,
        stdout: GIT_TERMINAL_VERSION,
        stderr: ''
      };
    return this.enqueue(() => this.runInCommandDirectory(command));
  }

  async localCommand(projectId: string, cwd: string, args: readonly string[]) {
    if (cwd) assertGitPath(cwd);
    return this.lock(projectId, true, async context => {
      const before = this.collect(context.root, true);
      const result = await this.runInCommandDirectory({ ...before, cwd, args, worktree: context.root });
      const output = { exitCode: result.exitCode, stdout: result.stdout, stderr: result.stderr };
      if (result.exitCode) return output;
      const old = new Map(before.files.map(file => [file.path, file.bytes]));
      const changes = result.files.filter(file => {
        const bytes = old.get(file.path);
        old.delete(file.path);
        return !sameFileBytes(bytes, file.bytes);
      });
      const paths = [...old.keys(), ...changes.map(file => file.path)];
      if (!paths.length) return output;
      const tree = decodeGitArchive(encodeGitArchive(result));
      return this.mutate(
        context,
        async () => {
          await this.restoreArchive(context, tree);
          return () => output;
        },
        paths.some(path => !path.startsWith('.git/'))
      );
    });
  }

  async initialize(projectId: string, files: readonly GitFile[]): Promise<GitSnapshot> {
    this.validateFiles(files);
    return this.lock(projectId, false, async context => {
      if (await this.exists(context.directory, 'state.json'))
        throw new GitWorkbenchError('project_exists', `Project already exists: ${projectId}`);
      if (await this.exists(context.directory, 'repository'))
        throw new GitWorkbenchError(
          'project_exists',
          'Incomplete project already exists; import under a new identifier'
        );
      try {
        /* 同一路径删掉又重建时，内存里可能还留着上一个仓库的工作树与 .git。 */
        this.clearMemory(context.root);
        await this.run(['init', context.root]);
        this.fs.chdir(context.root);
        await this.git.module.opfsWriteFile(`${context.root}/.git/HEAD`, 'ref: refs/heads/main\n');
        await this.run(['config', 'core.filemode', 'false']);
        await this.run(['config', 'user.name', 'Browser Workbench']);
        await this.run(['config', 'user.email', 'workbench@example.invalid']);
        for (const file of files) await this.write(context.root, file);
        await this.writeState(context, 1);
        return this.snapshotContext(context);
      } catch (cause) {
        await this.removeDisk(context.directory, 'repository');
        this.clearMemory(context.root);
        throw cause;
      }
    });
  }

  async open(projectId: string): Promise<GitSnapshot> {
    return this.snapshot(projectId);
  }

  /**
   * 删除整个项目目录，连同内存里装入过的工作树（否则同一路径重建的项目会读到旧文件）；项目本来就不存在时静默成功。
   * 和其他操作排在同一条队列里：清内存会切换当前目录。
   */
  async deleteProject(projectId: string): Promise<void> {
    assertProjectId(projectId);
    await this.enqueue(() =>
      navigator.locks.request(`aiao-browser-workbench:${projectId}`, async () => {
        this.clearMemory(`/opfs/${GIT_WORKBENCH_ROOT}/${projectId}/repository`);
        await this.removeProjectDirectory(projectId);
      })
    );
  }

  async snapshot(projectId: string): Promise<GitSnapshot> {
    return this.lock(projectId, true, context => this.snapshotContext(context));
  }

  async inspect(projectId: string): Promise<GitInspection> {
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      return {
        snapshot: this.snapshotContext(context),
        status,
        branches: this.branchesAt(context.root, status.branch),
        history: await this.historyAtHead(status.head)
      };
    });
  }

  nearestAncestor(projectId: string, candidates: readonly string[]): Promise<string | null> {
    const possible = new Set(candidates);
    return this.lock(projectId, true, async () => {
      const history = await this.commitIds('HEAD', '--topo-order');
      return history.find(oid => possible.has(oid)) ?? null;
    });
  }

  async pathsAtAncestor(projectId: string, oid: string, paths: readonly string[]): Promise<string[]> {
    return this.lock(projectId, true, async context => {
      if (!(await this.commitIds('HEAD')).includes(oid)) return [];
      const tracked = await this.readCommitEntries(context, oid);
      return paths.filter(path => tracked.has(path));
    });
  }

  async committed(projectId: string): Promise<GitSnapshot> {
    return this.lock(projectId, true, async context => {
      const { head } = await this.statusContext(context);
      if (!head) throw new GitWorkbenchError('git_failed', '请先创建本地提交');
      return { projectId, revision: context.revision, files: await this.readCommitFiles(context, head) };
    });
  }

  async save(
    projectId: string,
    files: readonly GitFile[],
    expectedRevision?: number,
    removedPaths: readonly string[] = []
  ): Promise<GitSnapshot> {
    this.validateFiles(files);
    removedPaths.forEach(path => assertGitPath(path));
    const removed = new Set(removedPaths);
    if (files.some(file => removed.has(file.path)))
      throw new GitWorkbenchError('path_collision', 'A file cannot be written and removed together');
    return this.lock(projectId, true, async context => {
      if (expectedRevision !== undefined && expectedRevision !== context.revision)
        throw new GitWorkbenchError(
          'revision_conflict',
          `Expected revision ${expectedRevision}, current revision is ${context.revision}`
        );
      const current = this.snapshotContext(context).files;
      const previous = new Map(current.map(file => [file.path, file.bytes]));
      for (const path of removed) this.requireFile(`${context.root}/${path}`);
      const changed = files.filter(file => !sameFileBytes(previous.get(file.path), file.bytes));
      const next = new Map(current.map(file => [file.path, file]));
      for (const path of removed) next.delete(path);
      for (const file of files) next.set(file.path, file);
      this.validateFiles([...next.values()]);
      return this.mutate(context, async () => {
        for (const path of removed) await this.removePersistent(context.root, path);
        for (const file of changed) await this.write(context.root, file);
        return () => this.snapshotContext(context);
      });
    });
  }

  async remove(projectId: string, path: string): Promise<GitSnapshot> {
    assertGitPath(path);
    return this.lock(projectId, true, context =>
      this.mutate(context, async () => {
        this.requireFile(`${context.root}/${path}`);
        await this.removePersistent(context.root, path);
        return () => this.snapshotContext(context);
      })
    );
  }

  async rename(projectId: string, path: string, destination: string): Promise<GitSnapshot> {
    assertGitPath(path);
    assertGitPath(destination);
    return this.lock(projectId, true, async context => {
      this.requireFile(`${context.root}/${path}`);
      const existing = this.snapshotContext(context).files;
      if (existing.some(file => file.path === destination))
        throw new GitWorkbenchError('path_collision', `Destination exists: ${destination}`);
      this.validateFiles(existing.map(file => (file.path === path ? { ...file, path: destination } : file)));
      return this.mutate(context, async () => {
        const bytes = new Uint8Array(this.fs.readFile(`${context.root}/${path}`));
        await this.write(context.root, { path: destination, bytes });
        await this.removePersistent(context.root, path);
        return () => this.snapshotContext(context);
      });
    });
  }

  async move(projectId: string, path: string, destination: string): Promise<GitSnapshot> {
    assertGitPath(path);
    assertGitPath(destination);
    return this.lock(projectId, true, async context => {
      if (destination === path)
        throw new GitWorkbenchError('path_collision', `Destination is the source: ${destination}`);
      const existing = this.snapshotContext(context).files;
      const moved = existing.filter(file => file.path === path || file.path.startsWith(`${path}/`));
      if (!moved.length) throw new GitWorkbenchError('invalid_path', `File does not exist: ${path}`);
      const relocated = moved.map(file => ({ ...file, path: `${destination}${file.path.slice(path.length)}` }));
      this.validateFiles([...existing.filter(file => !moved.includes(file)), ...relocated]);
      return this.mutate(context, async () => {
        for (const file of moved) await this.removePersistent(context.root, file.path);
        for (const file of relocated) await this.write(context.root, file);
        return () => this.snapshotContext(context);
      });
    });
  }

  async status(projectId: string): Promise<GitStatus> {
    return this.lock(projectId, true, context => this.statusContext(context));
  }

  async diffText(projectId: string, staged: boolean): Promise<string> {
    return this.lock(projectId, true, () => this.run(staged ? ['diff', '--cached'] : ['diff']));
  }

  async stage(projectId: string, paths: readonly string[]): Promise<GitStatus> {
    paths.forEach(path => assertGitPath(path));
    if (!paths.length) throw new GitWorkbenchError('invalid_path', 'Stage requires file paths');
    return this.lock(projectId, true, context =>
      this.mutate(
        context,
        async () => {
          await this.run(['add', ...paths.map(literalGitPathspec)]);
          const result = await this.statusContext(context);
          return () => result;
        },
        false
      )
    );
  }

  async unstage(projectId: string, paths: readonly string[]): Promise<GitStatus> {
    paths.forEach(path => assertGitPath(path));
    if (!paths.length) throw new GitWorkbenchError('invalid_path', 'Unstage requires file paths');
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      const selected = new Set<string>();
      for (const path of paths) {
        const entry = status.entries.find(entry => entry.path === path && /^[MADRCT]$/.test(entry.index));
        if (!entry) throw new GitWorkbenchError('nothing_staged', `No staged change for ${path}`);
        selected.add(path);
        if (entry.index === 'R' && entry.originalPath) selected.add(entry.originalPath);
      }
      const head = status.head ? await this.readCommitEntries(context, status.head) : new Map<string, string>();
      const restored = new Map<string, Uint8Array<ArrayBuffer>>();
      for (const path of selected) {
        const oid = head.get(path);
        if (oid) restored.set(path, await this.readBlob(context, oid));
      }
      const index = await this.inScratch(context, async scratch => {
        for (const [path, bytes] of restored) {
          this.ensureMemoryDirectory(`${scratch}/${path}`);
          this.fs.writeFile(`${scratch}/${path}`, bytes);
        }
        await this.run(['add', ...[...selected].map(literalGitPathspec)]);
        return new Uint8Array(this.fs.readFile(`${scratch}/.git/index`));
      });
      return this.mutate(
        context,
        async () => {
          await this.git.module.opfsWriteFile(`${context.root}/.git/index`, index);
          const result = await this.statusContext(context);
          return () => result;
        },
        false
      );
    });
  }

  async readDiff(projectId: string, path: string, kind: 'working' | 'staged'): Promise<GitFileDiff> {
    assertGitPath(path);
    if (kind !== 'working' && kind !== 'staged') throw new GitWorkbenchError('invalid_path', 'Unknown diff kind');
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      const staged = await this.readIndexBlob(context, path);
      if (kind === 'working') {
        const current = this.snapshotContext(context).files.find(file => file.path === path)?.bytes;
        return { projectId, path, kind, base: gitFileVersion(staged), modified: gitFileVersion(current) };
      }
      const entry = status.entries.find(entry => entry.path === path);
      const head = status.head ? await this.readCommitEntries(context, status.head) : new Map<string, string>();
      const baseOid = head.get(entry?.originalPath ?? path);
      return {
        projectId,
        path,
        kind,
        base: gitFileVersion(await this.readOptionalBlob(context, baseOid)),
        modified: gitFileVersion(staged)
      };
    });
  }

  async discardWorking(projectId: string, path: string): Promise<GitSnapshot> {
    assertGitPath(path);
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      const entry = status.entries.find(
        entry => entry.path === path && entry.worktree !== ' ' && entry.worktree !== '!'
      );
      if (!entry) throw new GitWorkbenchError('invalid_path', `No working change for ${path}`);
      const bytes = await this.readIndexBlob(context, path);
      const current = this.snapshotContext(context).files;
      const next = current.filter(file => file.path !== path);
      if (bytes) next.push({ path, bytes });
      this.validateFiles(next);
      return this.mutate(context, async () => {
        if (bytes) await this.write(context.root, { path, bytes });
        else await this.removePersistent(context.root, path);
        return () => this.snapshotContext(context);
      });
    });
  }

  async branches(projectId: string): Promise<readonly GitBranch[]> {
    return this.lock(projectId, true, async context => this.branchesContext(context));
  }

  async createBranch(projectId: string, name: string): Promise<readonly GitBranch[]> {
    return this.lock(projectId, true, async context => {
      this.assertBranchName(name);
      const status = await this.statusContext(context);
      if (!status.head) throw new GitWorkbenchError('git_failed', 'Cannot create a branch before the first commit');
      if (this.readBranchRefs(context.root).has(name))
        throw new GitWorkbenchError('git_failed', 'Branch already exists');
      return this.mutate(
        context,
        async () => {
          await this.writeRepositoryFile(
            context,
            `.git/refs/heads/${name}`,
            new TextEncoder().encode(`${status.head}\n`)
          );
          const result = await this.branchesContext(context);
          return () => result;
        },
        false
      );
    });
  }

  async deleteBranch(projectId: string, name: string): Promise<readonly GitBranch[]> {
    return this.lock(projectId, true, async context => {
      this.assertBranchName(name);
      const current = await this.statusContext(context);
      if (current.branch === name) throw new GitWorkbenchError('git_failed', 'Cannot delete the current branch');
      if (!this.readBranchRefs(context.root).has(name))
        throw new GitWorkbenchError('git_failed', `Branch does not exist: ${name}`);
      return this.mutate(
        context,
        async () => {
          const looseRef = `${context.root}/.git/refs/heads/${name}`;
          if (this.fs.analyzePath(looseRef).exists) {
            await this.removePersistent(context.root, `.git/refs/heads/${name}`);
          } else {
            const packedPath = `${context.root}/.git/packed-refs`;
            const packed =
              this.fs.analyzePath(packedPath).exists ? new TextDecoder().decode(this.fs.readFile(packedPath)) : '';
            const lines = packed.split('\n');
            const ref = `refs/heads/${name}`;
            const nextLines: string[] = [];
            let removed = false;
            for (const line of lines) {
              if (line.endsWith(` ${ref}`)) {
                removed = true;
                continue;
              }
              if (removed && line.startsWith('^')) {
                removed = false;
                continue;
              }
              nextLines.push(line);
              removed = false;
            }
            if (!packed || nextLines.join('\n') === packed)
              throw new GitWorkbenchError('git_failed', `Cannot delete branch: ${name}`);
            await this.writeRepositoryFile(
              context,
              '.git/packed-refs',
              new TextEncoder().encode(nextLines.join('\n')) as Uint8Array<ArrayBuffer>
            );
          }
          const result = await this.branchesContext(context);
          return () => result;
        },
        false
      );
    });
  }

  async checkout(projectId: string, name: string, force = false): Promise<GitStatus> {
    return this.lock(projectId, true, async context => {
      this.assertBranchName(name);
      const current = await this.statusContext(context);
      if (current.branch === name) return current;
      if (!force && current.entries.some(entry => entry.index !== ' ' || entry.worktree !== ' '))
        throw new GitWorkbenchError('dirty_workspace', 'Cannot switch branches with uncommitted changes');
      return this.mutate(context, async () => {
        await this.run(['checkout', ...(force ? ['--force'] : []), name]);
        const result = await this.statusContext(context);
        return () => result;
      });
    });
  }

  async commit(projectId: string, message: string): Promise<string> {
    if (!message.trim() || message.length > 10_000)
      throw new GitWorkbenchError('git_failed', 'Commit message is empty or too long');
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      if (!status.entries.some(entry => /^[MADRCT]$/.test(entry.index)))
        throw new GitWorkbenchError('nothing_staged', 'No staged changes; stage files before committing');
      return this.mutate(
        context,
        async () => {
          await this.run(['commit', '-m', message]);
          const oid = (await this.run(['rev-parse', 'HEAD'])).trim();
          return () => oid;
        },
        false
      );
    });
  }

  async history(projectId: string): Promise<readonly GitCommit[]> {
    return this.lock(projectId, true, async context => this.historyAtHead((await this.statusContext(context)).head));
  }

  async compareHistory(projectId: string, branch: string): Promise<GitHistoryComparison> {
    return this.lock(projectId, true, async context => {
      const branchHead = this.readBranchRefs(context.root).get(branch);
      if (!branchHead || !(await this.statusContext(context)).head)
        throw new GitWorkbenchError('unreachable_commit', 'Select a local branch with commits');
      const currentIds = await this.commitIds('HEAD');
      const targetIds = await this.commitIds(branchHead);
      const currentSet = new Set(currentIds);
      const targetSet = new Set(targetIds);
      const aheadIds = currentIds.filter(oid => !targetSet.has(oid));
      const behindIds = targetIds.filter(oid => !currentSet.has(oid));
      return {
        ahead: aheadIds.length,
        behind: behindIds.length,
        aheadCommits: await this.readCommitMetadata(aheadIds),
        behindCommits: await this.readCommitMetadata(behindIds)
      };
    });
  }

  async commitChanges(projectId: string, oid: string, branch?: string): Promise<readonly GitCommitFileChange[]> {
    if (!/^[0-9a-f]{4,40}$/.test(oid))
      throw new GitWorkbenchError('unreachable_commit', 'Commit changes requires a valid commit OID');
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      if (!status.head) return [];
      const resolvedOid = (await this.run(['rev-parse', oid])).trim();
      const ref = branch === undefined ? 'HEAD' : this.readBranchRefs(context.root).get(branch);
      if (!ref || !(await this.commitIds(ref)).includes(resolvedOid))
        throw new GitWorkbenchError('unreachable_commit', 'Commit is not reachable from the selected branch');
      const commit = await this.run(['cat-file', '-p', resolvedOid]);
      const parents = commit
        .split('\n\n', 1)[0]
        .split('\n')
        .filter(line => line.startsWith('parent '))
        .map(line => line.slice('parent '.length).trim());
      /* 先比树条目的 blob id：id 相同内容就相同，只读真正变了的文件。 */
      const current = await this.readCommitEntries(context, resolvedOid);
      const previous = parents[0] ? await this.readCommitEntries(context, parents[0]) : new Map<string, string>();
      const paths = [...new Set([...current.keys(), ...previous.keys()])]
        .filter(path => current.get(path) !== previous.get(path))
        .sort();
      const changes: GitCommitFileChange[] = [];
      for (const path of paths) {
        const base = await this.readOptionalBlob(context, previous.get(path));
        const modified = await this.readOptionalBlob(context, current.get(path));
        changes.push({
          projectId,
          oid: resolvedOid,
          path,
          status:
            base === undefined ? 'added'
            : modified === undefined ? 'deleted'
            : 'modified',
          base: gitFileVersion(base),
          modified: gitFileVersion(modified)
        });
      }
      return changes;
    });
  }

  async restore(projectId: string, oid: string): Promise<GitSnapshot> {
    if (!/^[0-9a-f]{4,40}$/.test(oid))
      throw new GitWorkbenchError('unreachable_commit', 'Restore requires a valid commit OID');
    return this.lock(projectId, true, async context => {
      const status = await this.statusContext(context);
      if (status.entries.some(entry => entry.index !== '?' || entry.worktree !== '?'))
        throw new GitWorkbenchError('dirty_workspace', 'Cannot restore a dirty workspace');
      let resolvedOid: string;
      try {
        resolvedOid = (await this.run(['rev-parse', oid])).trim();
      } catch {
        throw new GitWorkbenchError('unreachable_commit', 'Commit is not reachable from HEAD');
      }
      if (
        !/^[0-9a-f]{40}$/.test(resolvedOid) ||
        !status.head ||
        !(await this.run(['rev-list', 'HEAD'])).split(/\s+/).includes(resolvedOid)
      )
        throw new GitWorkbenchError('unreachable_commit', 'Commit is not reachable from HEAD');
      const target = await this.readCommitFiles(context, resolvedOid);
      this.validateFiles(target);
      const current = this.snapshotContext(context).files;
      const tracked = new Set((await this.run(['ls-files'])).split('\n').filter(Boolean));
      const ignored = current.filter(file => !tracked.has(file.path));
      for (const file of ignored) {
        if (
          target.some(
            entry =>
              entry.path === file.path ||
              entry.path.startsWith(`${file.path}/`) ||
              file.path.startsWith(`${entry.path}/`)
          )
        )
          throw new GitWorkbenchError('path_collision', `Restore conflicts with ignored file: ${file.path}`);
      }
      assertNoPathCollisions([...target, ...ignored].map(file => file.path));
      return this.mutate(context, async () => {
        const retained = new Set(target.map(file => file.path));
        for (const file of current)
          if (tracked.has(file.path) && !retained.has(file.path)) await this.removePersistent(context.root, file.path);
        for (const file of target) await this.write(context.root, file);
        return () => this.snapshotContext(context);
      });
    });
  }

  checkoutRevision(projectId: string) {
    return this.lock(projectId, true, async context => ({
      origin: originUrl(new TextDecoder().decode(this.fs.readFile(`${context.root}/.git/config`))),
      revision: context.revision,
      ...(await this.headContext(context))
    }));
  }

  async origin(projectId: string): Promise<string | null> {
    return this.lock(projectId, true, context =>
      originUrl(new TextDecoder().decode(this.fs.readFile(`${context.root}/.git/config`)))
    );
  }

  async setOrigin(projectId: string, url: string | null): Promise<void> {
    return this.lock(projectId, true, context =>
      this.mutate(
        context,
        async () => {
          const config = new TextDecoder().decode(this.fs.readFile(`${context.root}/.git/config`));
          await this.git.module.opfsWriteFile(`${context.root}/.git/config`, withOrigin(config, url));
          return () => undefined;
        },
        false
      )
    );
  }

  async exportArchive(projectId: string): Promise<Uint8Array<ArrayBuffer>> {
    return this.lock(projectId, true, context => encodeGitArchive(this.collect(context.root, true)));
  }

  async importArchive(projectId: string, bytes: Uint8Array<ArrayBuffer>): Promise<GitSnapshot> {
    const archive = decodeGitArchive(bytes);
    return this.lock(projectId, false, async context => {
      if ((await this.exists(context.directory, 'state.json')) || (await this.exists(context.directory, 'repository')))
        throw new GitWorkbenchError('project_exists', `Import destination exists: ${projectId}`);
      try {
        await this.restoreArchive(context, archive);
        await this.statusContext(context);
        await this.writeState(context, 1);
        return this.snapshotContext(context);
      } catch (cause) {
        await this.removeDisk(context.directory, 'repository');
        this.clearMemory(context.root);
        throw cause;
      }
    });
  }

  private async historyAtHead(head: string | null): Promise<readonly GitCommit[]> {
    return head ? this.readCommitMetadata(await this.commitIds('HEAD')) : [];
  }

  private async commitIds(ref: string, ...options: string[]): Promise<readonly string[]> {
    const output = (await this.run(['rev-list', ...options, ref])).trim();
    const ids = output ? output.split(/\s+/) : [];
    if (ids.some(oid => !/^[0-9a-f]{40}$/.test(oid)))
      throw new GitWorkbenchError('git_failed', 'Git history returned an invalid commit OID');
    return ids;
  }

  private async readCommitMetadata(ids: readonly string[]): Promise<readonly GitCommit[]> {
    const commits: GitCommit[] = [];
    for (const oid of ids.slice(0, 100)) {
      const cached = this.#commitMetadata.get(oid);
      if (cached) {
        commits.push(cached);
        continue;
      }
      const commit = parseCommit(oid, await this.run(['cat-file', '-p', oid]));
      if (this.#commitMetadata.size >= 500) this.#commitMetadata.clear();
      this.#commitMetadata.set(oid, commit);
      commits.push(commit);
    }
    return commits;
  }

  private lock<T>(
    projectId: string,
    required: boolean,
    action: (context: ProjectContext) => T | Promise<T>
  ): Promise<T> {
    assertProjectId(projectId);
    const run = this.#queue
      .catch(() => undefined)
      .then(() =>
        navigator.locks.request(`aiao-browser-workbench:${projectId}`, async () => {
          const directory = await this.projectDirectory(projectId, !required);
          const context: ProjectContext = {
            projectId,
            root: `/opfs/${GIT_WORKBENCH_ROOT}/${projectId}/repository`,
            directory,
            revision: 0
          };
          await this.recover(context);
          if (required) await this.loadContext(context);
          try {
            return await action(context);
          } catch (cause) {
            if (cause instanceof GitWorkbenchError) throw cause;
            throw new GitWorkbenchError('storage_failed', cause instanceof Error ? cause.message : String(cause), {
              cause
            });
          }
        })
      );
    this.#queue = run;
    return run;
  }

  private async projectDirectory(projectId: string, create: boolean): Promise<FileSystemDirectoryHandle> {
    try {
      let handle = await navigator.storage.getDirectory();
      for (const part of [...GIT_WORKBENCH_ROOT.split('/'), projectId])
        handle = await handle.getDirectoryHandle(part, { create });
      return handle;
    } catch (cause) {
      const name = typeof cause === 'object' && cause !== null && 'name' in cause ? String(cause.name) : '';
      if (name === 'NotFoundError')
        throw new GitWorkbenchError('project_missing', `Project does not exist: ${projectId}`, { cause });
      throw new GitWorkbenchError('storage_failed', `Cannot access OPFS project: ${projectId}`, { cause });
    }
  }

  private async loadContext(context: ProjectContext): Promise<void> {
    const file = await (await context.directory.getFileHandle('state.json')).getFile();
    const state = JSON.parse(await file.text()) as { revision?: unknown };
    if (!Number.isSafeInteger(state.revision))
      throw new GitWorkbenchError('storage_failed', 'Project revision is invalid');
    context.revision = state.revision as number;
    this.clearMemory(context.root);
    if (!(await this.git.module.opfsLoadTree(context.root)))
      throw new GitWorkbenchError('project_missing', 'Project repository is missing');
    this.fs.chdir(context.root);
  }

  private async headContext(context: ProjectContext) {
    const headFile = new TextDecoder().decode(this.fs.readFile(`${context.root}/.git/HEAD`)).trim();
    const branch = headFile.startsWith('ref: refs/heads/') ? headFile.slice(16) : 'detached';
    let head: string | null = null;
    try {
      head = (await this.run(['rev-parse', 'HEAD'])).trim();
    } catch (cause) {
      if (!headFile.startsWith('ref: ')) throw cause;
    }
    return { head, branch };
  }

  private async statusContext(context: ProjectContext): Promise<GitStatus> {
    this.fs.chdir(context.root);
    const raw = (await this.run(['status', '--short', '--untracked-files=all'])).trimEnd();
    const { head, branch } = await this.headContext(context);
    const hasRenames = /^[RC][ MADRCTU?!] /m.test(raw);
    const indexPaths = hasRenames ? (await this.run(['ls-files'])).split('\n').filter(Boolean) : [];
    const entries = parseGitStatus(raw, indexPaths);
    return { head, branch, raw, entries };
  }

  private async branchesContext(context: ProjectContext): Promise<readonly GitBranch[]> {
    return this.branchesAt(context.root, (await this.statusContext(context)).branch);
  }

  private branchesAt(root: string, current: string): readonly GitBranch[] {
    const refs = this.readBranchRefs(root);
    if (current !== 'detached' && !refs.has(current)) refs.set(current, null);
    return [...refs]
      .sort(([left], [right]) =>
        left < right ? -1
        : left > right ? 1
        : 0
      )
      .map(([name, oid]) => ({ name, oid, current: name === current }));
  }

  private readBranchRefs(root: string): Map<string, string | null> {
    const refs = new Map<string, string | null>();
    const packedPath = `${root}/.git/packed-refs`;
    if (this.fs.analyzePath(packedPath).exists && this.fs.isFile(this.fs.lstat(packedPath).mode)) {
      const packed = new TextDecoder().decode(this.fs.readFile(packedPath));
      for (const line of packed.split('\n')) {
        if (!line || line.startsWith('#') || line.startsWith('^')) continue;
        const separator = line.indexOf(' ');
        if (separator < 1) continue;
        const ref = line.slice(separator + 1);
        if (ref.startsWith('refs/heads/')) refs.set(ref.slice('refs/heads/'.length), line.slice(0, separator));
      }
    }

    const heads = `${root}/.git/refs/heads`;
    if (!this.fs.analyzePath(heads).exists || !this.fs.isDir(this.fs.lstat(heads).mode)) return refs;
    const visit = (directory: string, prefix: string): void => {
      for (const name of this.fs.readdir(directory).filter(entry => entry !== '.' && entry !== '..')) {
        const path = `${directory}/${name}`;
        const mode = this.fs.lstat(path).mode;
        const branch = prefix ? `${prefix}/${name}` : name;
        if (this.fs.isDir(mode)) visit(path, branch);
        else if (this.fs.isFile(mode))
          refs.set(branch, new TextDecoder().decode(this.fs.readFile(path)).trim() || null);
      }
    };
    visit(heads, '');
    return refs;
  }

  private assertBranchName(name: string): void {
    const segments = name.split('/');
    const hasControlCharacter = [...name].some(character => {
      const code = character.charCodeAt(0);
      return code <= 0x20 || code === 0x7f;
    });
    if (
      !name ||
      name.trim() !== name ||
      name.length > 255 ||
      name === '@' ||
      name.startsWith('-') ||
      name.startsWith('/') ||
      name.endsWith('/') ||
      name.endsWith('.') ||
      name.includes('//') ||
      name.includes('..') ||
      name.includes('@{') ||
      hasControlCharacter ||
      /[~^:?*\\[\]]/.test(name) ||
      segments.some(segment => !segment || segment === '.' || segment === '..' || segment.endsWith('.lock'))
    )
      throw new GitWorkbenchError('invalid_path', 'Invalid branch name');
  }

  private snapshotContext(context: ProjectContext): GitSnapshot {
    return { projectId: context.projectId, revision: context.revision, files: this.collect(context.root, false).files };
  }

  private collect(root: string, includeGit: boolean): GitArchive {
    const files: GitFile[] = [];
    const directories: string[] = [];
    const pending = [''];
    while (pending.length) {
      const parent = pending.pop() as string;
      for (const name of this.fs.readdir(parent ? `${root}/${parent}` : root)) {
        if (name === '.' || name === '..' || (!includeGit && !parent && name === '.git')) continue;
        const path = parent ? `${parent}/${name}` : name;
        const mode = this.fs.lstat(`${root}/${path}`).mode;
        if (this.fs.isDir(mode)) {
          directories.push(path);
          pending.push(path);
          continue;
        }
        if (!this.fs.isFile(mode) || mode & 0o111)
          throw new GitWorkbenchError('invalid_archive', `Unsupported file semantics: ${path}`);
        files.push({ path, bytes: new Uint8Array(this.fs.readFile(`${root}/${path}`)) });
      }
    }
    files.sort((left, right) => left.path.localeCompare(right.path, 'en'));
    directories.sort();
    assertGitFileLimits(files);
    return { files, directories };
  }

  private validateFiles(files: readonly GitFile[]): void {
    files.forEach(file => assertGitPath(file.path));
    assertNoPathCollisions(files.map(file => file.path));
    if (new Set(files.map(file => file.path)).size !== files.length)
      throw new GitWorkbenchError('path_collision', 'Duplicate file path');
    assertGitFileLimits(files);
  }

  private async run(args: string[]): Promise<string> {
    const command = args[0];
    const result = await this.runRaw(args);
    if (result.exitCode !== 0)
      throw new GitWorkbenchError('git_failed', `git ${command} failed (${result.exitCode}): ${result.stderr}`);
    return result.stdout;
  }

  /** 与 {@link run} 相同，但 stdout 按原始字节返回（二进制内容如 cat-file blob 只有设备通道保真）。 */
  private async runBytes(args: string[]): Promise<Uint8Array<ArrayBuffer>> {
    const command = args[0];
    const result = await this.runRaw(args);
    if (result.exitCode !== 0)
      throw new GitWorkbenchError('git_failed', `git ${command} failed (${result.exitCode}): ${result.stderr}`);
    return this.#stdoutBytes.length ? new Uint8Array(this.#stdoutBytes) : new TextEncoder().encode(result.stdout);
  }

  private async runInCommandDirectory(command: GitTerminalCommand): Promise<GitTerminalResult> {
    const root = `/tmp/aiao-terminal-${this.#scratch++}`;
    try {
      this.ensureMemoryDirectory(`${root}/.placeholder`);
      for (const directory of command.directories) this.ensureMemoryDirectory(`${root}/${directory}/.placeholder`);
      for (const file of command.files) {
        this.ensureMemoryDirectory(`${root}/${file.path}`);
        this.fs.writeFile(`${root}/${file.path}`, file.bytes);
      }
      const cwd = command.cwd ? `${root}/${command.cwd}` : root;
      this.fs.chdir(cwd);
      const result = await this.runRaw(this.normalizeTerminalArgs(command.args, cwd));
      if (command.args[0] === 'init')
        result.stdout = result.stdout.replace(`${root}/`, () => `${command.worktree.replace(/\/$/, '')}/`);
      // lg2 在首次提交前会把 HEAD 指向的待创建分支报到 stderr，即使 status 成功。
      if (command.args[0] === 'status' && result.exitCode === 0 && result.stderr) {
        const head = command.files.find(file => file.path === '.git/HEAD');
        const ref = /^ref: (refs\/heads\/.+)$/.exec(new TextDecoder().decode(head?.bytes).trim())?.[1];
        if (ref && result.stderr === `error: reference '${ref}' not found`) result.stderr = '';
      }
      return { ...result, ...this.collectTerminalTree(root) };
    } finally {
      this.clearMemory(root);
    }
  }

  private normalizeTerminalArgs(args: readonly string[], root: string): string[] {
    if (args[0] !== 'init') return [...args];
    let expectsValue = false;
    for (let index = 1; index < args.length; index++) {
      const arg = args[index];
      if (expectsValue) {
        expectsValue = false;
        continue;
      }
      if (arg === '--') return index + 1 < args.length ? [...args] : [...args, root];
      if (INIT_VALUE_OPTIONS.has(arg)) {
        expectsValue = true;
        continue;
      }
      if ([...INIT_VALUE_OPTIONS].some(option => arg.startsWith(`${option}=`))) continue;
      if (!arg.startsWith('-')) return [...args];
    }
    return [...args, root];
  }

  private async runRaw(args: readonly string[]): Promise<{ exitCode: number; stdout: string; stderr: string }> {
    this.#stdout.length = 0;
    this.#stderr.length = 0;
    this.#stdoutBytes.length = 0;
    try {
      const exitCode = await this.git.run([...args]);
      /* wasm-git 的 C stdio 在进程退出时才 flush，且比 callMain 的 resolve 晚约半毫秒：至少等 4ms 且输出连续两个 tick 不再增长再读（否则会串进下一条命令）。 */
      const quietDeadline = performance.now() + 4;
      let settled = 0;
      let lastText = this.#stdout.length;
      let lastBytes = this.#stdoutBytes.length;
      do {
        await new Promise(resolve => setTimeout(resolve, 0));
        const text = this.#stdout.length;
        const bytes = this.#stdoutBytes.length;
        settled = text === lastText && bytes === lastBytes ? settled + 1 : 0;
        lastText = text;
        lastBytes = bytes;
      } while (settled < 2 || performance.now() < quietDeadline);
      return { exitCode, stdout: this.collectedStdout(), stderr: this.#stderr.join('\n') };
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      return { exitCode: 1, stdout: this.collectedStdout(), stderr: this.#stderr.concat(message).join('\n') };
    }
  }

  /** 字节级 stdout 收集器：glue 逐字节调用，`.buffer` 属性供其关闭时的换行检查（引用保持稳定，runRaw 只清空内容）。 */
  private stdoutCollector(): ((byte: number) => void) & { readonly buffer: number[] } {
    const collect = (byte: number): void => {
      this.#stdoutBytes.push(byte);
    };
    return Object.assign(collect, { buffer: this.#stdoutBytes });
  }

  /** 字节通道有输出时以字节为准（文本命令同样走设备通道）；否则回退到 print 的文本拼接（测试夹具）。 */
  private collectedStdout(): string {
    if (this.#stdoutBytes.length) return new TextDecoder().decode(Uint8Array.from(this.#stdoutBytes));
    return this.#stdout.join('\n');
  }

  private async write(root: string, file: GitFile): Promise<void> {
    await this.git.module.opfsWriteFile(`${root}/${file.path}`, file.bytes);
  }

  private async removePersistent(root: string, path: string): Promise<void> {
    let directory = await navigator.storage.getDirectory();
    const parts = `${root.slice('/opfs/'.length)}/${path}`.split('/');
    const name = parts.pop() as string;
    const parents: { directory: FileSystemDirectoryHandle; name: string; path: string }[] = [];
    let parentPath = '/opfs';
    for (const part of parts) {
      parentPath += `/${part}`;
      parents.push({ directory, name: part, path: parentPath });
      directory = await directory.getDirectoryHandle(part);
    }
    await directory.removeEntry(name);
    this.fs.unlink(`${root}/${path}`);
    for (const parent of parents.reverse()) {
      if (parent.path === root || this.fs.readdir(parent.path).length > 2) break;
      await parent.directory.removeEntry(parent.name);
      this.fs.rmdir(parent.path);
    }
  }

  private requireFile(path: string): void {
    if (!this.fs.analyzePath(path).exists || !this.fs.isFile(this.fs.lstat(path).mode))
      throw new GitWorkbenchError('invalid_path', `File does not exist: ${path}`);
  }

  private clearMemory(path: string): void {
    if (!this.fs.analyzePath(path).exists) return;
    const pending: { path: string; visited: boolean }[] = [{ path, visited: false }];
    this.fs.chdir('/opfs');
    while (pending.length) {
      const item = pending.pop() as { path: string; visited: boolean };
      if (!this.fs.isDir(this.fs.lstat(item.path).mode)) {
        this.fs.unlink(item.path);
        continue;
      }
      if (item.visited) {
        this.fs.rmdir(item.path);
        continue;
      }
      pending.push({ ...item, visited: true });
      for (const name of this.fs.readdir(item.path).filter(name => name !== '.' && name !== '..'))
        pending.push({ path: `${item.path}/${name}`, visited: false });
    }
  }

  private async writeRepositoryFile(
    context: ProjectContext,
    path: string,
    bytes: Uint8Array<ArrayBuffer>
  ): Promise<void> {
    const parts = path.split('/');
    const name = parts.pop() as string;
    let directory = await context.directory.getDirectoryHandle('repository');
    for (const part of parts) directory = await directory.getDirectoryHandle(part, { create: true });
    const file = await directory.getFileHandle(name, { create: true });
    const writable = await file.createWritable();
    try {
      await writable.write(bytes);
      await writable.close();
    } catch (cause) {
      await writable.abort().catch(() => undefined);
      throw cause;
    }
    this.ensureMemoryDirectory(`${context.root}/${path}`);
    this.fs.writeFile(`${context.root}/${path}`, bytes);
  }

  private async writeMetadata(
    directory: FileSystemDirectoryHandle,
    path: string,
    bytes: Uint8Array<ArrayBuffer>
  ): Promise<void> {
    const file = await directory.getFileHandle(path, { create: true });
    const writable = await file.createWritable();
    try {
      await writable.write(bytes);
      await writable.close();
    } catch (cause) {
      await writable.abort().catch(() => undefined);
      throw cause;
    }
  }

  private async writeState(context: ProjectContext, revision: number): Promise<void> {
    await this.writeMetadata(context.directory, 'state.json', new TextEncoder().encode(JSON.stringify({ revision })));
    context.revision = revision;
  }

  private async exists(directory: FileSystemDirectoryHandle, name: string): Promise<boolean> {
    for await (const [entry] of directory.entries()) if (entry === name) return true;
    return false;
  }

  private async removeProjectDirectory(projectId: string): Promise<void> {
    let parent = await navigator.storage.getDirectory();
    try {
      /* 真实 OPFS 的 getDirectoryHandle 只收单段名，含 / 的整路径会抛 Name is not allowed；逐段走。 */
      for (const part of GIT_WORKBENCH_ROOT.split('/')) parent = await parent.getDirectoryHandle(part);
    } catch (cause) {
      if (cause instanceof DOMException && cause.name === 'NotFoundError') return;
      throw cause;
    }
    try {
      await parent.removeEntry(projectId, { recursive: true });
    } catch (cause) {
      if (!(cause instanceof DOMException && cause.name === 'NotFoundError')) throw cause;
    }
  }

  private async removeDisk(directory: FileSystemDirectoryHandle, name: string): Promise<void> {
    if (await this.exists(directory, name)) await directory.removeEntry(name, { recursive: true });
  }

  private async mutate<T>(context: ProjectContext, action: () => Promise<() => T>, changesFiles = true): Promise<T> {
    const revision = context.revision;
    const archive = this.collect(context.root, true);
    const zip = encodeGitArchive(archive);
    const journal = new Uint8Array(zip.length + 8);
    new DataView(journal.buffer).setFloat64(0, revision, true);
    journal.set(zip, 8);
    try {
      await this.writeMetadata(context.directory, 'recovery.bin', journal);
    } catch (cause) {
      await this.removeDisk(context.directory, 'recovery.bin');
      throw cause;
    }
    try {
      const result = await action();
      await this.writeState(context, revision + (changesFiles ? 1 : 0));
      await context.directory.removeEntry('recovery.bin');
      return result();
    } catch (cause) {
      await this.restoreArchive(context, archive);
      await this.writeState(context, revision);
      await context.directory.removeEntry('recovery.bin');
      throw cause;
    }
  }

  private async recover(context: ProjectContext): Promise<void> {
    if (!(await this.exists(context.directory, 'recovery.bin'))) return;
    const journal = new Uint8Array(
      await (await (await context.directory.getFileHandle('recovery.bin')).getFile()).arrayBuffer()
    );
    if (journal.length === 0) {
      await context.directory.removeEntry('recovery.bin');
      return;
    }
    if (journal.length < 30) throw new GitWorkbenchError('storage_failed', 'Recovery journal is corrupt');
    const revision = new DataView(journal.buffer).getFloat64(0, true);
    if (!Number.isSafeInteger(revision)) throw new GitWorkbenchError('storage_failed', 'Recovery revision is invalid');
    await this.restoreArchive(context, decodeGitArchive(journal.slice(8)));
    await this.writeState(context, revision);
    await context.directory.removeEntry('recovery.bin');
  }

  private async restoreArchive(context: ProjectContext, archive: GitArchive): Promise<void> {
    this.clearMemory(context.root);
    await this.removeDisk(context.directory, 'repository');
    const root = await context.directory.getDirectoryHandle('repository', { create: true });
    for (const path of archive.directories) {
      let directory = root;
      for (const part of path.split('/')) directory = await directory.getDirectoryHandle(part, { create: true });
    }
    for (const file of archive.files) await this.write(context.root, file);
    await this.git.module.opfsLoadTree(context.root);
    this.fs.chdir(context.root);
  }

  private collectTerminalTree(root: string): GitTerminalTree {
    const files: GitFile[] = [];
    const directories: string[] = [];
    const pending = [''];
    while (pending.length) {
      const parent = pending.pop() as string;
      const absolute = parent ? `${root}/${parent}` : root;
      for (const name of this.fs.readdir(absolute).filter(entry => entry !== '.' && entry !== '..')) {
        const path = parent ? `${parent}/${name}` : name;
        const absolutePath = `${root}/${path}`;
        const mode = this.fs.lstat(absolutePath).mode;
        if (this.fs.isDir(mode)) {
          directories.push(path);
          pending.push(path);
        } else if (this.fs.isFile(mode)) {
          files.push({ path, bytes: new Uint8Array(this.fs.readFile(absolutePath)) });
        }
      }
    }
    return {
      files: files.sort((left, right) => left.path.localeCompare(right.path, 'en')),
      directories: directories.sort()
    };
  }

  private enqueue<T>(action: () => Promise<T>): Promise<T> {
    const run = this.#queue.catch(() => undefined).then(action);
    this.#queue = run;
    return run;
  }

  private ensureMemoryDirectory(path: string): void {
    const parts = path.slice(0, path.lastIndexOf('/')).split('/').filter(Boolean);
    let parent = '';
    for (const part of parts) {
      parent += `/${part}`;
      if (!this.fs.analyzePath(parent).exists) this.fs.mkdir(parent);
    }
  }

  /** 只读读取一个路径的暂存内容：解析 .git/index 找到它的 blob id，只取这一个对象（不 commit、不 checkout）。 */
  private async readIndexBlob(context: ProjectContext, path: string): Promise<Uint8Array<ArrayBuffer> | undefined> {
    const entries = parseGitIndex(new Uint8Array(this.fs.readFile(`${context.root}/.git/index`)));
    return this.readOptionalBlob(context, entries.find(entry => entry.path === path)?.oid);
  }

  /** 只读读取一个提交的完整文件树：从对象库逐层展开（提交→树→blob），不在工作区做任何 checkout；边读边执行字节上限。 */
  private async readCommitFiles(context: ProjectContext, oid: string): Promise<readonly GitFile[]> {
    const files: GitFile[] = [];
    let total = 0;
    for (const [path, blob] of await this.readCommitEntries(context, oid)) {
      const bytes = await this.readBlob(context, blob);
      total += bytes.length;
      if (total > GIT_WORKBENCH_LIMITS.totalBytes)
        throw new GitWorkbenchError('resource_limit', 'Project byte count exceeds limit');
      files.push({ path, bytes });
    }
    files.sort((left, right) => left.path.localeCompare(right.path, 'en'));
    assertGitFileLimits(files);
    return files;
  }

  /** 展开提交的文件树到「路径 → blob id」：只读提交与树对象，不读 blob；文件数超限立刻停下。 */
  private async readCommitEntries(context: ProjectContext, oid: string): Promise<Map<string, string>> {
    const commit = await this.readObject(context, oid);
    const treeLine = new TextDecoder()
      .decode(commit.bytes)
      .split('\n')
      .find(line => line.startsWith('tree '));
    if (!treeLine) throw new GitWorkbenchError('git_failed', `Commit ${oid} does not expose a tree`);
    const entries = new Map<string, string>();
    await this.collectObjectTree(context, treeLine.slice('tree '.length).trim(), '', entries);
    return entries;
  }

  /** 递归展开树对象（二进制条目 `mode name\0sha`），子树递归，blob 只记 id。 */
  private async collectObjectTree(
    context: ProjectContext,
    treeOid: string,
    prefix: string,
    entries: Map<string, string>
  ): Promise<void> {
    const tree = await this.readObject(context, treeOid);
    if (tree.kind !== 'tree') throw new GitWorkbenchError('git_failed', `Object ${treeOid} is not a tree`);
    for (const entry of parseGitTree(tree.bytes)) {
      const path = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.kind === 'tree') await this.collectObjectTree(context, entry.oid, path, entries);
      else if (entries.size >= GIT_WORKBENCH_LIMITS.files)
        throw new GitWorkbenchError('resource_limit', 'Project file count exceeds limit');
      else entries.set(path, entry.oid);
    }
  }

  /**
   * 只读读取一个 git 对象：优先 loose 对象（zlib 直读，不经 stdout、不受 wasm-git 退出 flush 延迟影响）；
   * 对象被打包（clone、fetch 产生 pack）时回退 cat-file：`-t` 取真实类型，`-p` 取内容，树的文本清单转回二进制条目。
   */
  private async readObject(context: ProjectContext, oid: string): Promise<GitObject> {
    try {
      return await readLooseObject(this.fs, context.root, oid);
    } catch (error) {
      if (!(error instanceof GitWorkbenchError)) throw error;
      const kind = (await this.run(['cat-file', '-t', oid])).trim();
      const bytes = await this.runBytes(['cat-file', '-p', oid]);
      return { kind, bytes: kind === 'tree' ? gitTreeFromListing(bytes) : bytes };
    }
  }

  /** 读 blob：类型由引用它的树或 index 给出，打包时直接 cat-file -p，不再多问一次类型。 */
  private async readBlob(context: ProjectContext, oid: string): Promise<Uint8Array<ArrayBuffer>> {
    try {
      return (await readLooseObject(this.fs, context.root, oid)).bytes;
    } catch (error) {
      if (!(error instanceof GitWorkbenchError)) throw error;
      return this.runBytes(['cat-file', '-p', oid]);
    }
  }

  private async readOptionalBlob(
    context: ProjectContext,
    oid: string | undefined
  ): Promise<Uint8Array<ArrayBuffer> | undefined> {
    return oid === undefined ? undefined : this.readBlob(context, oid);
  }

  private async inScratch<T>(context: ProjectContext, action: (scratch: string) => Promise<T>): Promise<T> {
    const scratch = `/tmp/aiao-workbench-restore-${this.#scratch++}`;
    const archive = this.collect(context.root, true);
    this.fs.mkdir(scratch);
    try {
      for (const path of [...archive.directories].sort(
        (left, right) => left.split('/').length - right.split('/').length
      ))
        this.fs.mkdir(`${scratch}/${path}`);
      for (const file of archive.files)
        if (file.path.startsWith('.git/')) this.fs.writeFile(`${scratch}/${file.path}`, file.bytes);
      this.fs.chdir(scratch);
      return await action(scratch);
    } finally {
      this.clearMemory(scratch);
      this.fs.chdir(context.root);
    }
  }
}
