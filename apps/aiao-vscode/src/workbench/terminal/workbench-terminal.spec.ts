// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WorkbenchBackend, WorkbenchSnapshot } from '../session.js';
import { WorkbenchSession } from '../session.js';
import type { TerminalRuntimeAdapter } from './runtime-adapter.js';
import type { TerminalRuntimeOptions } from './terminal-runtime.js';
import { createWorkbenchTerminal } from './workbench-terminal.js';

const disposers: (() => void)[] = [];
afterEach(() => disposers.splice(0).forEach(dispose => dispose()));

async function fixture() {
  let snapshot: WorkbenchSnapshot = { projectId: 'one', revision: '1', files: { 'main.js': 'saved' } };
  const backend = {
    open: vi.fn(async (projectId: string) => {
      snapshot = { ...snapshot, projectId };
      return snapshot;
    }),
    save: vi.fn(
      async (_id: string, files: WorkbenchSnapshot['files'], _revision: string, removed: readonly string[] = []) => {
        const next = { ...snapshot.files, ...files };
        removed.forEach(path => delete next[path]);
        snapshot = { ...snapshot, revision: String(Number(snapshot.revision) + 1), files: next };
        return snapshot;
      }
    ),
    dispose: vi.fn()
  } as unknown as WorkbenchBackend;
  const session = new WorkbenchSession(backend);
  await session.open('one');
  const host = document.createElement('section');
  const runtime = {
    start: vi.fn(async (): Promise<void> => undefined),
    write: vi.fn(async (): Promise<void> => undefined),
    resize: vi.fn(),
    runProject: vi.fn(async (): Promise<void> => undefined),
    writeProject: vi.fn(async (): Promise<void> => undefined),
    resizeProject: vi.fn(),
    sync: vi.fn(async (): Promise<void> => undefined),
    flush: vi.fn(async (): Promise<void> => undefined),
    stop: vi.fn<() => Promise<void>>(),
    dispose: vi.fn()
  };
  runtime.stop.mockImplementation(async () => {
    await runtime.flush();
    runtime.dispose();
  });
  const makeView = () => ({
    write: vi.fn(),
    getOutput: vi.fn(() => ''),
    focus: vi.fn(),
    fit: vi.fn(),
    clear: vi.fn(),
    dispose: vi.fn(),
    cols: 80,
    rows: 24
  });
  const view = makeView();
  const views: (typeof view)[] = [];
  let runtimeOptions: TerminalRuntimeOptions;
  let viewOptions: { onData(data: string): void; onResize(size: { cols: number; rows: number }): void };
  const createRuntime = vi.fn((options: TerminalRuntimeOptions) => {
    runtimeOptions = options;
    return runtime;
  });
  const viewCallbacks: (typeof viewOptions)[] = [];
  const createView = vi.fn(async (_host: HTMLElement, options: typeof viewOptions) => {
    viewOptions = options;
    viewCallbacks.push(options);
    const next = _host.dataset['terminalSessionView'] === 'project' ? makeView() : view;
    views.push(next);
    return next;
  });
  const adapterFor = (id: TerminalRuntimeAdapter['id']): TerminalRuntimeAdapter => ({
    id,
    capabilities: {
      shell: { command: 'jsh', args: [] },
      markedShell: { command: 'jsh', args: ['--osc'] },
      pty: true
    },
    boot: vi.fn()
  });
  let adapter = adapterFor('webcontainer');
  const onPreview = vi.fn();
  const onStop = vi.fn();
  const onError = vi.fn();
  const terminal = createWorkbenchTerminal(host, {
    session,
    adapter: () => adapter,
    createRuntime,
    createView,
    onPreview,
    onStop,
    onError
  });
  disposers.push(() => {
    terminal.dispose();
    session.dispose();
    host.remove();
  });
  return {
    session,
    host,
    terminal,
    runtime,
    view,
    views,
    viewCallbacks,
    createRuntime,
    createView,
    onPreview,
    onStop,
    onError,
    adapterFor,
    useAdapter(next: TerminalRuntimeAdapter) {
      adapter = next;
    },
    get runtimeOptions() {
      return runtimeOptions!;
    },
    get viewOptions() {
      return viewOptions!;
    }
  };
}

async function projectFixture() {
  const f = await fixture();
  await f.session.applyExternalFiles(
    { 'package.json': JSON.stringify({ scripts: { dev: 'vite' }, packageManager: 'pnpm@10.0.0' }) },
    []
  );
  return f;
}

describe('工作台交互终端', () => {
  it('从点击事件直接复制当前终端页签的完整输出', async () => {
    const f = await projectFixture();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
    disposers.push(() => writeText.mockRestore());
    await f.terminal.runProject();
    f.view.getOutput.mockReturnValue('Shell output');
    f.views[1]!.getOutput.mockReturnValue('安装失败\nCommand failed with exit code 1');
    const copy = f.host.querySelector<HTMLButtonElement>('[data-terminal-action="copy"]')!;

    copy.click();
    expect(writeText).toHaveBeenCalledExactlyOnceWith('安装失败\nCommand failed with exit code 1');
    await vi.waitFor(() => expect(copy.textContent).toBe('已复制'));
    f.host.querySelector<HTMLButtonElement>('[data-terminal-session="shell"]')!.click();
    expect(copy.textContent).toBe('复制');
    copy.click();
    expect(writeText).toHaveBeenLastCalledWith('Shell output');
  });

  it('无输出时提示，剪贴板拒绝时报告原始错误', async () => {
    const f = await fixture();
    await f.terminal.show();
    const denied = new DOMException('Write not allowed', 'NotAllowedError');
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(denied);
    disposers.push(() => writeText.mockRestore());
    const copy = f.host.querySelector<HTMLButtonElement>('[data-terminal-action="copy"]')!;

    copy.click();
    expect(copy.textContent).toBe('无输出');
    expect(writeText).not.toHaveBeenCalled();
    f.view.getOutput.mockReturnValue('Error details');
    copy.click();
    await vi.waitFor(() => expect(copy.textContent).toBe('复制失败'));
    expect(f.onError).toHaveBeenCalledExactlyOnceWith(denied);
  });

  it('仅在打开时启动，并只挂载已保存文件；输入输出与尺寸连接真实进程接口', async () => {
    const f = await fixture();
    f.session.edit('main.js', 'draft');
    expect(f.createRuntime).not.toHaveBeenCalled();
    await Promise.all([f.terminal.show(), f.terminal.show()]);
    expect(f.createRuntime).toHaveBeenCalledTimes(1);
    expect(f.runtime.start).toHaveBeenCalledWith(
      { projectId: 'one', revision: '1', files: { 'main.js': 'saved' } },
      { cols: 80, rows: 24 }
    );
    f.viewOptions.onData('node --version\r');
    f.runtimeOptions.onOutput('v22.0.0\r\n');
    f.viewOptions.onResize({ cols: 100, rows: 30 });
    expect(f.runtime.write).toHaveBeenCalledWith('node --version\r');
    expect(f.view.write).toHaveBeenCalledWith('v22.0.0\r\n');
    expect(f.runtime.resize).toHaveBeenCalledWith({ cols: 100, rows: 30 });
  });

  it('每次启动运行时都取当前选中的适配器，切换后停止再启动即生效', async () => {
    const f = await fixture();
    await f.terminal.show();
    expect(f.runtimeOptions.adapter.id).toBe('webcontainer');
    const vivari = f.adapterFor('vivari');
    f.useAdapter(vivari);
    await f.terminal.stop();
    await f.terminal.show();
    expect(f.createRuntime).toHaveBeenCalledTimes(2);
    expect(f.runtimeOptions.adapter).toBe(vivari);
  });

  it('终端写回不覆盖未保存缓冲，编辑器保存后再同步到终端', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.session.edit('main.js', 'draft');
    expect(f.runtime.sync).not.toHaveBeenCalled();
    await f.runtimeOptions.onFiles({ 'main.js': 'from terminal', 'new.js': 'new' }, []);
    expect(f.session.state.files['main.js']).toBe('draft');
    expect(f.session.state.files['new.js']).toBe('new');
    expect(f.session.state.dirty).toBe(true);
    const notice = f.host.querySelector<HTMLElement>('.wb-terminal-message')!;
    expect(notice.hidden).toBe(false);
    expect(notice.textContent).toContain('终端更新了 main.js；编辑器未保存内容已保留');
    await vi.waitFor(() => expect(f.runtime.sync).toHaveBeenCalled());
    expect(notice.hidden).toBe(false);
    await f.session.save();
    await vi.waitFor(() =>
      expect(f.runtime.sync).toHaveBeenLastCalledWith(
        expect.objectContaining({ files: { 'main.js': 'draft', 'new.js': 'new' } })
      )
    );
    expect(notice.hidden).toBe(true);
  });

  it('其他路径变更与相同内容不产生编辑冲突提示', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.session.edit('main.js', 'draft');
    await f.runtimeOptions.onFiles({ 'new.js': 'new' }, []);
    const notice = f.host.querySelector<HTMLElement>('.wb-terminal-message')!;
    expect(notice.hidden).toBe(true);
    await f.runtimeOptions.onFiles({ 'main.js': 'draft' }, []);
    expect(f.session.state.dirty).toBe(false);
    expect(notice.hidden).toBe(true);
  });

  it('服务器地址可预览；切换项目释放旧进程并拦截迟到回调', async () => {
    const f = await fixture();
    await f.terminal.show();
    const old = f.runtimeOptions;
    old.onServerReady(5173, 'https://project.webcontainer.io');
    expect(f.onPreview).toHaveBeenCalledWith(5173, 'https://project.webcontainer.io/');
    expect(f.host.textContent).toContain('5173');
    await f.session.open('two');
    expect(f.runtime.dispose).toHaveBeenCalledTimes(1);
    expect(f.view.dispose).toHaveBeenCalledTimes(1);
    old.onOutput('late output');
    old.onServerReady(3000, 'https://old.webcontainer.io');
    await old.onFiles({ 'leak.js': 'no' }, []);
    expect(f.view.write).not.toHaveBeenCalledWith('late output');
    expect(f.session.state.files).not.toHaveProperty('leak.js');
    expect(f.onPreview).toHaveBeenCalledTimes(1);
    expect(f.onStop).toHaveBeenCalled();
  });

  it('拒绝宿主同源和非 HTTP 服务预览，并把启动失败留在面板供重试', async () => {
    const f = await fixture();
    f.runtime.start.mockRejectedValueOnce(new Error('network blocked'));
    await f.terminal.show();
    expect(f.host.textContent).toContain('network blocked');
    expect(f.runtime.dispose).toHaveBeenCalled();
    await f.terminal.show();
    f.runtimeOptions.onServerReady(80, location.origin);
    f.runtimeOptions.onServerReady(80, 'javascript:alert(1)');
    expect(f.onPreview).not.toHaveBeenCalled();
    expect(f.onError).toHaveBeenCalled();
  });

  it('退出后可重启；停止前等待终端更改落盘', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.runtimeOptions.onExit(0);
    expect(f.host.textContent).toContain('已退出');
    await f.terminal.show();
    expect(f.createRuntime).toHaveBeenCalledTimes(2);
    await f.terminal.stop();
    expect(f.runtime.flush).toHaveBeenCalled();
    expect(f.runtime.dispose).toHaveBeenCalled();
  });

  it('旧输入失败不能污染新项目的状态', async () => {
    const f = await fixture();
    await f.terminal.show();
    let rejectInput: (cause: Error) => void = () => undefined;
    f.runtime.write.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectInput = reject;
        })
    );
    f.viewOptions.onData('pending');
    await f.session.open('two');
    rejectInput(new Error('old process closed'));
    await Promise.resolve();
    expect(f.onError).not.toHaveBeenCalled();
    expect(f.host.textContent).not.toContain('old process closed');
  });

  it('保存同步失败可在重新连接时重试，同一revision不会并发重复同步', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.runtime.sync.mockRejectedValueOnce(new Error('sync failed'));
    f.session.edit('main.js', 'next saved');
    await f.session.save();
    await vi.waitFor(() => expect(f.onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'sync failed' })));
    await Promise.all([f.terminal.show(), f.terminal.show()]);
    expect(f.runtime.sync).toHaveBeenCalledTimes(2);
    expect(f.runtime.sync).toHaveBeenLastCalledWith(
      expect.objectContaining({ revision: '2', files: { 'main.js': 'next saved' } })
    );
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('运行中');
  });

  it('停止等待写回完成，写回失败时保留运行环境供重试', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.runtime.flush.mockRejectedValueOnce(new Error('disk full'));
    await expect(f.terminal.stop()).rejects.toThrow('disk full');
    expect(f.runtime.dispose).not.toHaveBeenCalled();
    let finish: () => void = () => undefined;
    f.runtime.flush.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    const stopped = f.terminal.stop();
    await Promise.resolve();
    expect(f.runtime.dispose).not.toHaveBeenCalled();
    finish();
    await stopped;
    expect(f.runtime.dispose).toHaveBeenCalledOnce();
    f.host.querySelector<HTMLButtonElement>('[data-terminal-action="start"]')?.click();
    await vi.waitFor(() => expect(f.createRuntime).toHaveBeenCalledTimes(2));
    f.host.querySelector<HTMLButtonElement>('[data-terminal-action="clear"]')?.click();
    expect(f.view.clear).toHaveBeenCalledOnce();
  });

  it('停止取消尚未完成的视图加载，迟到释放不会清掉新终端DOM', async () => {
    const f = await fixture();
    let finish: () => void = () => undefined;
    const gate = new Promise<void>(resolve => {
      finish = resolve;
    });
    f.createView.mockImplementationOnce(async screen => {
      await gate;
      return {
        ...f.view,
        dispose: vi.fn(() => {
          screen.replaceChildren();
        })
      };
    });
    const first = f.terminal.show();
    await Promise.resolve();
    await f.terminal.stop();
    f.createView.mockImplementationOnce(async screen => {
      screen.textContent = 'new terminal';
      return f.view;
    });
    await f.terminal.show();
    finish();
    await first;
    expect(f.host.textContent).toContain('new terminal');
    expect(f.createRuntime).toHaveBeenCalledOnce();
  });

  it('切换项目时尚未完成的runtime启动不会重新显示运行状态', async () => {
    const f = await fixture();
    let finish: () => void = () => undefined;
    f.runtime.start.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    const first = f.terminal.show();
    await vi.waitFor(() => expect(f.runtime.start).toHaveBeenCalledOnce());
    await f.session.open('two');
    finish();
    await first;
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('尚未启动');
    expect(f.view.focus).not.toHaveBeenCalled();
    expect(f.runtime.dispose).toHaveBeenCalledOnce();
  });

  it('运行项目自动选中独立项目终端，安装输出、交互与 Shell 分离', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledExactlyOnceWith({
      manager: 'pnpm',
      script: 'dev',
      vite: true,
      args: ['--clearScreen', 'false']
    });
    expect(f.views).toHaveLength(2);
    const project = f.views[1]!;
    f.runtimeOptions.onProjectState?.('installing');
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('安装依赖');
    f.runtimeOptions.onProjectOutput?.('Packages: +42\r\n');
    expect(project.write).toHaveBeenCalledWith('Packages: +42\r\n');
    expect(f.view.write).not.toHaveBeenCalledWith('Packages: +42\r\n');
    f.viewCallbacks[1]!.onData('\u0003');
    f.viewCallbacks[1]!.onResize({ cols: 110, rows: 32 });
    expect(f.runtime.writeProject).toHaveBeenCalledWith('\u0003');
    expect(f.runtime.resizeProject).toHaveBeenCalledWith({ cols: 110, rows: 32 });
    expect(f.runtime.write).not.toHaveBeenCalled();
    f.runtimeOptions.onProjectState?.('running');
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('项目运行中');
    await f.terminal.show();
    expect(project.focus).toHaveBeenCalled();
    f.host.querySelector<HTMLButtonElement>('[data-terminal-session="shell"]')?.click();
    expect(f.view.focus).toHaveBeenCalled();
    f.viewCallbacks[0]!.onData('pwd\r');
    expect(f.runtime.write).toHaveBeenCalledWith('pwd\r');
  });

  it('重复运行只聚焦现有项目，退出后可再次运行并保留 Shell', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledOnce();
    expect(f.views[1]!.clear).not.toHaveBeenCalled();
    f.runtimeOptions.onProjectState?.('stopped', 130);
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('项目已停止 (130)');
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledTimes(2);
    expect(f.runtime.start).toHaveBeenCalledOnce();
    expect(f.view.dispose).not.toHaveBeenCalled();
    await f.terminal.stop();
    expect(f.views[1]!.dispose).toHaveBeenCalledOnce();
  });

  it('项目停止后输入仍交给项目终端，终端退出后不再转发，重新运行后恢复', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    f.runtimeOptions.onProjectState?.('stopped', 130);
    f.viewCallbacks[1]!.onData('ls\r');
    expect(f.runtime.writeProject).toHaveBeenLastCalledWith('ls\r');
    f.runtimeOptions.onProjectState?.('exited', 0);
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('项目终端已退出 (0)');
    f.viewCallbacks[1]!.onData('pwd\r');
    expect(f.runtime.writeProject).not.toHaveBeenCalledWith('pwd\r');
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledTimes(2);
    f.viewCallbacks[1]!.onData('pwd\r');
    expect(f.runtime.writeProject).toHaveBeenLastCalledWith('pwd\r');
  });

  it('项目终端仍在时运行被拒绝也照常转发输入，等待同步时 Ctrl+C 取消启动并交给项目终端', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    f.runtimeOptions.onProjectState?.('stopped', 0);
    f.runtime.runProject.mockRejectedValueOnce(new Error('项目终端正在执行命令'));
    await expect(f.terminal.runProject()).rejects.toThrow('正在执行命令');
    f.viewCallbacks[1]!.onData('\u0003');
    expect(f.runtime.writeProject).toHaveBeenLastCalledWith('\u0003');
    let finish: () => void = () => undefined;
    f.runtime.sync.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    f.session.edit('main.js', 'pending sync');
    await f.session.save();
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('正在准备项目…'));
    f.viewCallbacks[1]!.onData('\u0003');
    expect(f.runtime.writeProject).toHaveBeenCalledTimes(2);
    finish();
    await running;
    expect(f.runtime.runProject).toHaveBeenCalledTimes(2);
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('项目已停止');
    expect(f.views[1]!.write).not.toHaveBeenCalledWith('^C\r\n');
  });

  it('项目启动等待已经在同步的已保存文件，并追上启动过程中保存的新版本', async () => {
    const f = await projectFixture();
    await f.terminal.show();
    let finish: () => void = () => undefined;
    f.runtime.sync.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    f.session.edit('main.js', 'new saved');
    await f.session.save();
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.createView).toHaveBeenCalledTimes(2));
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    f.session.edit('main.js', 'newest saved');
    await f.session.save();
    finish();
    await running;
    expect(f.runtime.sync).toHaveBeenLastCalledWith(
      expect.objectContaining({ files: expect.objectContaining({ 'main.js': 'newest saved' }) })
    );
    expect(f.runtime.runProject).toHaveBeenCalledOnce();
  });

  it('容器启动期间的新保存必须同步后才能运行项目', async () => {
    const f = await projectFixture();
    let finish: () => void = () => undefined;
    f.runtime.start.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.runtime.start).toHaveBeenCalledOnce());
    f.session.edit('main.js', 'saved during boot');
    await f.session.save();
    finish();
    await running;
    expect(f.runtime.sync).toHaveBeenCalledWith(
      expect.objectContaining({ files: expect.objectContaining({ 'main.js': 'saved during boot' }) })
    );
    expect(f.runtime.runProject).toHaveBeenCalledOnce();
  });

  it('同步失败拒绝启动并把错误留在项目终端', async () => {
    const f = await projectFixture();
    await f.terminal.show();
    let rejectSync: (cause: Error) => void = () => undefined;
    f.runtime.sync.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectSync = reject;
        })
    );
    f.session.edit('main.js', 'new saved');
    await f.session.save();
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.createView).toHaveBeenCalledTimes(2));
    rejectSync(new Error('sync refused'));
    await expect(running).rejects.toThrow('sync refused');
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    expect(f.views[1]!.write).toHaveBeenCalledWith(expect.stringContaining('sync refused'));
    expect(f.onError).toHaveBeenCalledWith(expect.objectContaining({ message: 'sync refused' }));
  });

  it('项目终端 Ctrl+C 取消等待启动，迟到的容器就绪不会再运行项目', async () => {
    const f = await projectFixture();
    let finish: () => void = () => undefined;
    f.runtime.start.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.views).toHaveLength(2));
    f.viewCallbacks[1]!.onData('\u0003');
    finish();
    await running;
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toContain('项目已停止');
    expect(f.runtime.dispose).not.toHaveBeenCalled();
  });

  it('切换项目拦截等待启动与旧项目输出，并释放两个终端视图', async () => {
    const f = await projectFixture();
    let finish: () => void = () => undefined;
    f.runtime.start.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    const running = f.terminal.runProject();
    await vi.waitFor(() => expect(f.runtime.start).toHaveBeenCalledOnce());
    const old = f.runtimeOptions;
    await f.session.open('two');
    finish();
    await running;
    old.onProjectOutput?.('old output');
    old.onProjectState?.('running');
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    expect(f.views[1]!.write).not.toHaveBeenCalledWith('old output');
    expect(f.views[1]!.dispose).toHaveBeenCalledOnce();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('尚未启动');
  });

  it('无启动脚本与进程启动失败直接写入项目终端，后续允许重试', async () => {
    const f = await fixture();
    await expect(f.terminal.runProject()).rejects.toThrow();
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    expect(f.views[1]!.write).toHaveBeenCalled();
    await f.session.applyExternalFiles({ 'package.json': JSON.stringify({ scripts: { start: 'node main.js' } }) }, []);
    f.runtime.runProject.mockRejectedValueOnce(new Error('spawn failed'));
    await expect(f.terminal.runProject()).rejects.toThrow('spawn failed');
    expect(f.views[1]!.write).toHaveBeenCalledWith(expect.stringContaining('spawn failed'));
    f.host.querySelector<HTMLButtonElement>('[data-terminal-session="shell"]')?.click();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('运行中');
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledTimes(2);
  });

  it('停止立即取消等待同步的项目启动，不等容器停止完毕', async () => {
    const f = await projectFixture();
    await f.terminal.show();
    let finishSync: () => void = () => undefined;
    let finishStop: () => void = () => undefined;
    f.runtime.sync.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finishSync = resolve;
        })
    );
    f.runtime.stop.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finishStop = resolve;
        })
    );
    f.session.edit('main.js', 'pending sync');
    await f.session.save();
    const running = f.terminal.runProject();
    const stopped = f.terminal.stop();
    finishSync();
    await running;
    expect(f.runtime.runProject).not.toHaveBeenCalled();
    finishStop();
    await stopped;
  });

  it('项目运行中的通用写回错误保留任务状态和 Ctrl+C 输入', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    f.runtimeOptions.onProjectState?.('running');
    f.runtimeOptions.onError(new Error('writeback failed'));
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('项目运行中');
    expect(f.views[1]!.write).toHaveBeenCalledWith(expect.stringContaining('writeback failed'));
    await f.terminal.runProject();
    expect(f.runtime.runProject).toHaveBeenCalledOnce();
    f.viewCallbacks[1]!.onData('\u0003');
    expect(f.runtime.writeProject).toHaveBeenCalledWith('\u0003');
  });

  it('旧 show 等待退出写回时切换项目，不会启动新项目的终端', async () => {
    const f = await fixture();
    await f.terminal.show();
    let finish: () => void = () => undefined;
    f.runtime.flush.mockImplementationOnce(
      () =>
        new Promise<void>(resolve => {
          finish = resolve;
        })
    );
    f.runtimeOptions.onExit(0);
    const showing = f.terminal.show();
    await f.session.open('two');
    finish();
    await showing;
    expect(f.createRuntime).toHaveBeenCalledOnce();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('尚未启动');
  });

  it('同项目重启后旧 Shell 与项目输入失败不能污染新运行状态', async () => {
    const f = await projectFixture();
    await f.terminal.runProject();
    let rejectShell: (cause: Error) => void = () => undefined;
    let rejectProject: (cause: Error) => void = () => undefined;
    f.runtime.write.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectShell = reject;
        })
    );
    f.runtime.writeProject.mockImplementationOnce(
      () =>
        new Promise<void>((_resolve, reject) => {
          rejectProject = reject;
        })
    );
    f.viewCallbacks[0]!.onData('pending');
    f.viewCallbacks[1]!.onData('pending');
    f.runtimeOptions.onExit(0);
    await f.terminal.show();
    rejectShell(new Error('old shell input'));
    rejectProject(new Error('old project input'));
    await Promise.resolve();
    expect(f.onError).not.toHaveBeenCalled();
    f.host.querySelector<HTMLButtonElement>('[data-terminal-session="shell"]')?.click();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('运行中');
  });

  it('Shell 退出写回失败后重试写回并新建 Shell，不复用已退出进程', async () => {
    const f = await fixture();
    await f.terminal.show();
    f.runtime.flush.mockRejectedValueOnce(new Error('disk full'));
    f.runtimeOptions.onExit(0);
    await vi.waitFor(() => expect(f.onError).toHaveBeenCalled());
    await f.terminal.show();
    expect(f.runtime.flush).toHaveBeenCalledTimes(2);
    expect(f.createRuntime).toHaveBeenCalledTimes(2);
    expect(f.runtime.dispose).toHaveBeenCalledOnce();
    expect(f.host.querySelector('[data-terminal-status]')?.textContent).toBe('运行中');
  });
});
