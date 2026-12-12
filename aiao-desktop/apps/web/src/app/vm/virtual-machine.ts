import { Injector, Service, inject } from '@angular/core';
import { Vivari } from '@vivari/core';
import { Subscription, filter } from 'rxjs';
import { fileKind } from '../disk/disk-kinds';
import {
  DISK_ROOTS,
  HOME,
  finderPathOf,
  fromVmPath,
  isRequiredDiskPath,
  parentOf,
  resolveVmPath,
  toVmPath,
  type DiskPath
} from '../disk/disk-path';
import { FsNode } from '../disk/disk-tree';
import { ApplicationCatalog } from '../services/application-catalog';
import { ApplicationRegistry } from '../services/application-registry';
import { DesktopAppServices } from '../services/desktop-app-services';
import { FileOpener } from '../services/file-opener';
import { FileSystem, describeDiskError } from '../services/file-system';
import { FinderPreferences } from '../services/finder-preferences';
import { Toast } from '../services/toast';
import { WindowManager } from '../services/window-manager';
import { USER_PROFILE } from '../shared/user-profile';
import { cpProgram, mvProgram, openProgram, parseOpenRequest, programSource, touchProgram } from './coreutils';
import { DiskVmSync, type PullFailure } from './disk-vm-sync';
import { patchShell } from './shell-patch';
import {
  TerminalCommandChannel,
  terminalCommandSource,
  type TerminalCommandRequest,
  type TerminalCommandResponse
} from './terminal-command';
import { writeFinderDefaults } from './terminal-defaults';
import { TerminalGit } from './terminal-git';
import { vivariFs } from './vm-fs';

/** 终端输出停下这么久之后扫描一次：命令跑完总会重画提示符，所以几乎所有改动都能马上同步。 */
const SETTLE_DELAY = 300;
/** 不打印任何东西的后台进程写的文件，靠定时扫描发现。 */
const POLL_INTERVAL = 3_000;
/**
 * 关机时最多等进行中的终端命令这么久：远端操作（git push/pull）可能因网络悬挂而永不落定，
 * 等满就照常写回最后的改动、拆机，后续开机不被它卡住。
 */
export const SHUTDOWN_COMMAND_TIMEOUT = 30_000;
/** 与磁盘同步同一口径：任何深度的 `node_modules` 不进磁盘，也不进终端 git 的工作树。 */
const ignoreInSync = (name: string): boolean => name === 'node_modules';

/** 等 `task` 落定（成功或失败都算），最多等 `ms` 毫秒。 */
const settleWithin = (task: Promise<unknown>, ms: number): Promise<void> =>
  new Promise(resolve => {
    const timer = setTimeout(resolve, ms);
    const done = (): void => {
      clearTimeout(timer);
      resolve();
    };
    task.then(done, done);
  });

/** 终端里的用户与主目录：和 Finder 的 Macintosh HD 是同一块磁盘。 */
export const SHELL_HOME = toVmPath(HOME);
export const SHELL_ENV: Readonly<Record<string, string>> = {
  HOME: SHELL_HOME,
  USER: USER_PROFILE.shortName,
  LOGNAME: USER_PROFILE.shortName,
  TERM: 'xterm-256color',
  COLORTERM: 'truecolor'
};

const PROGRAMS = { touch: touchProgram, mv: mvProgram, cp: cpProgram, open: openProgram } as const;

/** 一次扫描里写回磁盘失败的改动合成一条提示：点出第一个文件和还有几个，原因取第一个的。 */
function describeSyncFailures([first, ...others]: readonly PullFailure[]): string {
  const more = others.length ? ` and ${others.length} more` : '';
  return `Terminal sync failed for “${first.path.at(-1)}”${more}: ${describeDiskError(first.error)}`;
}

interface Machine {
  readonly vivari: Vivari;
  readonly git: TerminalGit;
  readonly defaults: TerminalCommandChannel;
  readonly code: TerminalCommandChannel;
  readonly sync: DiskVmSync;
  readonly subscription: Subscription;
  readonly ticker: ReturnType<typeof setInterval>;
}

/**
 * 页面里唯一的一台 Vivari 虚拟机：所有终端窗口与标签共用它（像一台机器开多个终端）。
 * 第一个标签开机，开机时把 Macintosh HD 复制进去；最后一个标签关掉时把终端的改动写回磁盘再拆掉。
 *
 * 每个浏览器标签页各有自己的一台（ADESK-US-105）。Vivari 1.3.0 把虚拟机文件系统的镜像写在 OPFS 的 `vv-vfs`
 * （目录名写死在它的工作线程里，没有按实例分区的选项），所有标签页的虚拟机共用这一份，镜像的索引由它自己用 Web Lock
 * 合并。实测两个标签页同时开机、同时往镜像里写各自的文件、一个先关掉另一个继续用，都没有出现覆盖、损坏或开机失败，
 * 各自的文件在重开的虚拟机里都在，所以不另做分区。共用镜像不影响磁盘：卷里的内容每次开机都由 `DiskVmSync.attach`
 * 先清掉镜像恢复出来的旧内容，再以库为准重新挂载；只有卷之外的路径（例如 `/home/user`）会在各台虚拟机之间共用。
 */
@Service({ autoProvided: false })
export class VirtualMachine {
  private readonly injector = inject(Injector);
  private readonly fs = inject(FileSystem);
  private readonly finderPreferences = inject(FinderPreferences);
  private readonly opener = inject(FileOpener);
  private readonly catalog = inject(ApplicationCatalog);
  private readonly wm = inject(WindowManager);
  private readonly toast = inject(Toast);
  private readonly apps = inject(ApplicationRegistry).apps;
  private machine: Promise<Machine> | null = null;
  private users = 0;
  private stopping: Promise<void> = Promise.resolve();
  private settleTimer: ReturnType<typeof setTimeout> | undefined;
  readonly shellEnv = {
    ...SHELL_ENV,
    AIAO_GIT_CHANNEL: `aiao-git-${crypto.randomUUID()}`,
    AIAO_DEFAULTS_CHANNEL: `aiao-defaults-${crypto.randomUUID()}`,
    AIAO_CODE_CHANNEL: `aiao-code-${crypto.randomUUID()}`
  };

  /** 取得（必要时启动）虚拟机；每次成功或失败的 `acquire` 都要配一次 `release`。 */
  async acquire(): Promise<Vivari> {
    this.users++;
    this.machine ??= this.stopping.then(() => this.boot());
    const machine = this.machine;
    try {
      return (await machine).vivari;
    } catch (error) {
      if (this.machine === machine) this.machine = null;
      throw error;
    }
  }

  release(): void {
    this.users = Math.max(0, this.users - 1);
    if (this.users > 0 || !this.machine) return;
    const machine = this.machine;
    this.machine = null;
    clearTimeout(this.settleTimer);
    this.stopping = this.shutdown(machine);
  }

  /** 终端有输出：等它停下来再扫描一次。 */
  noteActivity(): void {
    clearTimeout(this.settleTimer);
    this.settleTimer = setTimeout(() => void this.pull(), SETTLE_DELAY);
  }

  /** 终端里的 `open`：先把刚写的文件同步回磁盘，再交给桌面打开。 */
  async open(data: string): Promise<void> {
    const request = parseOpenRequest(data);
    if (!request) return;
    await this.pull();
    if (request.app && !request.paths.length) {
      this.opener.openApp(request.app, null);
      return;
    }
    for (const vmPath of request.paths) await this.openPath(vmPath, request.app, request.reveal);
  }

  private async openPath(vmPath: string, app: string | null, reveal: boolean): Promise<void> {
    const path = fromVmPath(vmPath);
    if (!DISK_ROOTS.includes(path[0])) {
      this.toast.show(`“${vmPath}” is not on Macintosh HD`);
      return;
    }
    if (reveal) {
      this.wm.open('finder', { path: finderPathOf(parentOf(path)), select: path.at(-1) });
      return;
    }
    if (app === 'vscode') {
      try {
        await this.openCodeDirectory(path);
      } catch (error) {
        this.toast.show(describeDiskError(error));
      }
      return;
    }
    const kind = await this.fs.run(store => store.kindOf(path));
    const name = path.at(-1) ?? '';
    if (kind === 'directory' && !name.toLowerCase().endsWith('.app')) {
      if (app === 'github') {
        try {
          const record = await (await this.workspace()).openDirectory(path);
          this.wm.open(app, { projectId: record.projectId });
        } catch (error) {
          this.toast.show(describeDiskError(error));
        }
        return;
      }
      this.wm.open('finder', { path: finderPathOf(path) });
      return;
    }
    const { kind: label, icon } = fileKind(name);
    const node: FsNode = { name, path, kind: 'file', icon, k: label, hidden: name.startsWith('.') };
    if (app) this.opener.openApp(app, node);
    else this.opener.open(node);
  }

  private async openCodeDirectory(path: DiskPath): Promise<void> {
    const { folderProjectId } = await import('../services/desktop-folder-workspace');
    const folderId = await folderProjectId(path);
    const hasGit = await this.fs.run(async store => {
      if ((await store.kindOf(path)) !== 'directory') throw new Error(`Not a directory: ${toVmPath(path)}`);
      return !isRequiredDiskPath(path) && (await store.kindOf([...path, '.git'])) !== null;
    });
    const workspaceName = path.at(-1)!;
    const options =
      hasGit ?
        { projectId: (await (await this.workspace()).openDirectory(path)).projectId, workspaceName }
      : { projectId: folderId, workspacePath: path, workspaceName };
    if (!this.wm.open('vscode', options)) throw new Error('Aiao Code is unavailable');
  }

  private async runCode({ args, cwd }: TerminalCommandRequest, sync: DiskVmSync): Promise<TerminalCommandResponse> {
    const [directory] = args;
    if (args.length !== 1 || !directory || directory.startsWith('-'))
      return { exitCode: 64, stdout: '', stderr: 'usage: code <directory> (for example, code .)' };
    try {
      await sync.pull();
      await this.openCodeDirectory(resolveVmPath(fromVmPath(cwd), directory));
      return { exitCode: 0, stdout: '', stderr: '' };
    } catch (error) {
      return { exitCode: 1, stdout: '', stderr: `code: ${describeDiskError(error)}` };
    }
  }

  private async workspace() {
    return this.injector.get(DesktopAppServices).get((await import('../services/github-workspace')).GithubWorkspace);
  }

  private async pull(): Promise<void> {
    const machine = await this.machine?.catch(() => null);
    if (!machine) return;
    await machine.sync
      .pull()
      .catch((error: unknown) => this.toast.show(`Terminal sync failed: ${describeDiskError(error)}`));
  }

  private async boot(): Promise<Machine> {
    await this.fs.whenReady();
    if (this.fs.state() !== 'ready') throw new Error(`Macintosh HD is unavailable: ${this.fs.error()}`);
    const vivari = await Vivari.boot({ serviceWorkerUrl: false });
    try {
      const sync = new DiskVmSync({ run: task => this.fs.run(task) }, vivariFs(vivari), {
        roots: DISK_ROOTS,
        ignore: ignoreInSync,
        onPulled: paths => this.fs.notifyChanges(paths, 'terminal'),
        veto: (path, change) =>
          this.catalog.violation(change === 'remove' ? { kind: 'remove', path } : { kind: 'write', path }),
        onVetoed: reasons => this.toast.show(`${reasons[0]} The change made in Terminal was reverted.`),
        onFailed: failures => this.toast.show(describeSyncFailures(failures))
      });
      await this.install(vivari);
      const subscription = this.fs.changes
        .pipe(filter(change => change.source === 'desktop'))
        .subscribe(({ paths }) =>
          sync
            .push(paths)
            .catch((error: unknown) => this.toast.show(`Terminal sync failed: ${describeDiskError(error)}`))
        );
      await sync.attach();
      const git = new TerminalGit(
        this.shellEnv.AIAO_GIT_CHANNEL,
        vivariFs(vivari),
        () => sync.pull(),
        async (request, root) => {
          await sync.pull();
          const workspace = await this.workspace();
          if (root) await workspace.openDirectory(fromVmPath(root));
          const result = await workspace.runTerminal(request);
          await sync.push([]);
          return { exitCode: result.code, stdout: result.stdout.trimEnd(), stderr: result.stderr.trimEnd() };
        },
        ignoreInSync
      );
      const defaults = new TerminalCommandChannel(this.shellEnv.AIAO_DEFAULTS_CHANNEL, ({ args }) =>
        writeFinderDefaults(args, shown => this.finderPreferences.setShowHiddenFiles(shown))
      );
      const code = new TerminalCommandChannel(this.shellEnv.AIAO_CODE_CHANNEL, request => this.runCode(request, sync));
      const ticker = setInterval(() => void this.pull(), POLL_INTERVAL);
      return { vivari, git, defaults, code, sync, subscription, ticker };
    } catch (error) {
      vivari.teardown();
      throw error;
    }
  }

  /** 给自带的 shell 打补丁（~、$NAME、cd、提示符），装上补充命令。 */
  private async install(vivari: Vivari): Promise<void> {
    const apps = Object.values(this.apps()).flatMap(app =>
      app.kind === 'system' ? [] : [{ id: app.id, bundleId: app.bundleId, name: app.name }]
    );
    await vivari.fs.writeFile('/bin/sh.js', patchShell(await vivari.fs.readFile('/bin/sh.js', 'utf-8')));
    for (const [name, program] of Object.entries(PROGRAMS))
      await vivari.fs.writeFile(`/bin/${name}.js`, programSource(program, apps));
    for (const name of ['git', 'defaults', 'code'])
      await vivari.fs.writeFile(`/bin/${name}.js`, terminalCommandSource(name));
  }

  private async shutdown(pending: Promise<Machine>): Promise<void> {
    const machine = await pending.catch(() => null);
    if (!machine) return;
    clearInterval(machine.ticker);
    machine.subscription.unsubscribe();
    await settleWithin(
      Promise.all([machine.git.close(), machine.defaults.close(), machine.code.close()]),
      SHUTDOWN_COMMAND_TIMEOUT
    );
    await machine.sync
      .pull()
      .catch((error: unknown) => this.toast.show(`Terminal sync failed: ${describeDiskError(error)}`));
    machine.vivari.teardown();
  }
}
