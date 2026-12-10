import { HOME, fromVmPath, isRequiredDiskPath, isWithin } from '../disk/disk-path';
import { assertGitFileLimits } from '../services/git/git-archive';
import { GIT_WORKBENCH_LIMITS, GitWorkbenchError, type GitFile } from '../services/git/git-protocol';
import {
  GIT_TERMINAL_VERSION,
  GitWorkbenchRuntime,
  isGitVersionRequest,
  type GitTerminalTree
} from '../services/git/git-runtime';

import { TerminalCommandChannel, type TerminalCommandRequest, type TerminalCommandResponse } from './terminal-command';
import type { VmEntryKind, VmFs } from './vm-fs';
import { resolveTerminalRequest } from './workspace-git';

const sameBytes = (left: Uint8Array | undefined, right: Uint8Array): boolean => {
  if (!left || left.length !== right.length) return false;
  return left.every((byte, index) => byte === right[index]);
};

const parentVmPath = (path: string): string => {
  const slash = path.lastIndexOf('/');
  return slash <= 0 ? '/' : path.slice(0, slash);
};

const childPath = (directory: string, name: string): string =>
  directory === '/' ? `/${name}` : `${directory}/${name}`;

const relativeVmPath = (root: string, path: string): string => path.slice(root === '/' ? 1 : root.length + 1);

/**
 * 边收集边执行 {@link GIT_WORKBENCH_LIMITS}：读内容之前先按 stat 的大小记账，超限立刻抛错，
 * 不把整棵树（几万个文件、几百 MB）读进内存后才报错。
 */
function gitFileBudget(): (path: string, size: number) => void {
  let count = 0;
  let total = 0;
  return (path, size) => {
    if (++count > GIT_WORKBENCH_LIMITS.files)
      throw new GitWorkbenchError('resource_limit', 'Project file count exceeds limit');
    if (size > GIT_WORKBENCH_LIMITS.fileBytes)
      throw new GitWorkbenchError('resource_limit', `File exceeds limit: ${path}`);
    total += size;
    if (total > GIT_WORKBENCH_LIMITS.totalBytes)
      throw new GitWorkbenchError('resource_limit', 'Project byte count exceeds limit');
  };
}

/** 先按 stat 记账再读内容：超限的文件一个字节也不读（列出之后才消失的文件由 read 报错）。 */
async function readWithinBudget(
  fs: VmFs,
  absolute: string,
  path: string,
  admit: (path: string, size: number) => void
): Promise<GitFile> {
  const stat = await fs.stat(absolute);
  if (stat) admit(path, stat.size);
  return { path, bytes: new Uint8Array(await fs.read(absolute)) };
}

/** 收集 Git 工作区（含 .git）；`ignore` 与磁盘同步同一口径（`node_modules`），任何深度都跳过。 */
async function collectVmTree(fs: VmFs, root: string, ignore: (name: string) => boolean): Promise<GitTerminalTree> {
  const files: GitFile[] = [];
  const directories: string[] = [];
  const admit = gitFileBudget();
  const pending = [{ absolute: root, relative: '' }];
  while (pending.length) {
    const current = pending.pop() as { absolute: string; relative: string };
    for (const entry of await fs.list(current.absolute)) {
      if (ignore(entry.name)) continue;
      const relative = current.relative ? `${current.relative}/${entry.name}` : entry.name;
      const absolute = childPath(current.absolute, entry.name);
      if (entry.kind === 'directory') {
        directories.push(relative);
        pending.push({ absolute, relative });
      } else if (entry.kind === 'file') {
        files.push(await readWithinBudget(fs, absolute, relative, admit));
      }
    }
  }
  assertGitFileLimits(files);
  return {
    files: files.sort((left, right) => left.path.localeCompare(right.path, 'en')),
    directories: directories.sort()
  };
}

/** 在桌面层执行 Git 命令并写回虚拟机，避免在 Vivari 里再打包一份 Git WASM。 */
export class TerminalGit {
  private readonly channel: TerminalCommandChannel;
  private gitRuntime: Promise<GitWorkbenchRuntime> | null = null;

  constructor(
    name: string,
    private readonly fs: VmFs,
    private readonly sync: () => Promise<boolean>,
    private readonly shared: (request: TerminalCommandRequest, root?: string) => Promise<TerminalCommandResponse>,
    /** 不进 Git 工作树的名字，与磁盘同步的 `ignore` 同一口径。 */
    private readonly ignore: (name: string) => boolean
  ) {
    this.channel = new TerminalCommandChannel(name, request => this.execute(request));
  }

  close(): Promise<void> {
    return this.channel.close();
  }

  private async execute(request: TerminalCommandRequest): Promise<TerminalCommandResponse> {
    try {
      const { cwd, args } = resolveTerminalRequest(request);
      if (isGitVersionRequest(args)) return { exitCode: 0, stdout: GIT_TERMINAL_VERSION, stderr: '' };
      if (cwd !== request.cwd && (await this.fs.stat(cwd))?.kind !== 'directory')
        throw new Error(`cannot change to '${cwd}'`);

      const [command, ...parameters] = args;
      const { root, metadata } = await this.worktreeRoot(cwd, command);
      const path = fromVmPath(root);
      if (isWithin(path, HOME) && !isRequiredDiskPath(path)) {
        const resolved = { pid: request.pid, cwd, args };
        const initialize = command === 'init' && !metadata && parameters.every(arg => !arg.startsWith('-'));
        if (metadata === 'file' || initialize) return await this.shared(resolved);
        if (metadata === 'directory' && ['remote', 'fetch', 'pull', 'push'].includes(command))
          return await this.shared(resolved, root);
      }
      const runtime = await this.getGitRuntime();
      const tree = await collectVmTree(this.fs, root, this.ignore);
      const result = await runtime.runTerminal({
        worktree: root,
        cwd: relativeVmPath(root, cwd),
        args,
        ...tree
      });
      await this.applyGitTree(root, tree, result);
      await this.sync();
      return { exitCode: result.exitCode, stdout: result.stdout, stderr: result.stderr };
    } catch (error) {
      return { exitCode: 1, stdout: '', stderr: `git: ${error instanceof Error ? error.message : String(error)}` };
    }
  }

  private async getGitRuntime(): Promise<GitWorkbenchRuntime> {
    this.gitRuntime ??= GitWorkbenchRuntime.create(new URL('/github-git/', globalThis.location.origin).href).catch(
      error => {
        this.gitRuntime = null;
        throw error;
      }
    );
    return this.gitRuntime;
  }

  private async worktreeRoot(
    cwd: string,
    command: string | undefined
  ): Promise<{ root: string; metadata?: VmEntryKind }> {
    for (let candidate = cwd; ; candidate = parentVmPath(candidate)) {
      const metadata = await this.fs.stat(childPath(candidate, '.git'));
      if (metadata) return { root: candidate, metadata: metadata.kind };
      if (candidate === '/' || command === 'init' || command === 'clone') return { root: cwd };
    }
  }

  private async applyGitTree(root: string, before: GitTerminalTree, after: GitTerminalTree): Promise<void> {
    const beforeFiles = new Map(before.files.map(file => [file.path, file.bytes]));
    const afterFiles = new Map(after.files.map(file => [file.path, file.bytes]));
    for (const path of [...beforeFiles.keys()].filter(path => !afterFiles.has(path)))
      await this.fs.remove(childPath(root, path));
    const beforeDirectories = new Set(before.directories);
    const afterDirectories = new Set(after.directories);
    for (const path of [...beforeDirectories]
      .filter(path => !afterDirectories.has(path))
      .sort((left, right) => right.length - left.length))
      await this.fs.remove(childPath(root, path));
    for (const path of [...afterDirectories]
      .filter(path => !beforeDirectories.has(path))
      .sort((left, right) => left.length - right.length))
      await this.fs.mkdir(childPath(root, path));
    for (const [path, bytes] of afterFiles) {
      if (sameBytes(beforeFiles.get(path), bytes)) continue;
      await this.fs.write(childPath(root, path), bytes);
    }
  }
}
