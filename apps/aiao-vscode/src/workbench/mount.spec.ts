// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  githubProjectInfo,
  type WorkbenchCatalog,
  type WorkbenchPreferences,
  type WorkbenchProjectInfo
} from './catalog.js';
import type { WorkbenchCompiler } from './compiler-client.js';
import { CompilationError } from './compiler/compiler-types.js';
import type { WorkbenchDesktopFiles } from './desktop-files.js';
import type { WorkbenchEditorMount } from './editor.js';
import { encodeGitArchive } from './git/git-archive.js';
import type { GitHubApi } from './git/github/github-api.js';
import type { GitHubAuth } from './git/github/github-auth.js';
import { loadMonacoDiff } from './monaco-loader.js';
import { mountWorkbench, type BrowserWorkbenchOptions, type WorkbenchHandle } from './mount.js';
import type { WorkbenchRemoteSource } from './remote-worktree.js';
import type { WorkbenchBackend, WorkbenchDiff, WorkbenchFiles, WorkbenchSnapshot } from './session.js';
import type { WorkbenchDiffMount } from './workbench-diff.js';
import { createWorkbenchRecoveryJournal } from './workbench-recovery.js';

vi.mock('./monaco-loader.js', () => ({ loadMonacoDiff: vi.fn() }));

const instances: WorkbenchHandle[] = [];
afterEach(() => {
  instances.splice(0).forEach(handle => handle.dispose());
  vi.restoreAllMocks();
  vi.mocked(loadMonacoDiff).mockReset();
  Reflect.deleteProperty(window, 'showDirectoryPicker');
  window.sessionStorage.clear();
  localStorage.removeItem('aiao-workbench:extensions:shd101wyy.markdown-preview-enhanced:enabled');
  localStorage.removeItem('aiao-workbench:extensions:shd101wyy.markdown-preview-enhanced:installation');
  document.body.replaceChildren();
});

const files = { 'src/main.ts': 'console.log(1)', 'src/label.ts': 'export const label = 1;' };
const testArchive = (source?: string) =>
  encodeGitArchive({
    directories: ['.git', 'src'],
    files: Object.entries({
      '.git/HEAD': 'ref: refs/heads/main\n',
      '.git/config': '[core]\n bare = false\n',
      ...files,
      ...(source === undefined ? {} : { 'workbench.project.json': source })
    }).map(([path, text]) => ({ path, bytes: new TextEncoder().encode(text) }))
  });

function fixture(
  withProject = true,
  assetBaseURL = '/browser-workbench-assets/',
  bootstrapGate?: Promise<void>,
  extraProjects: readonly WorkbenchProjectInfo[] = [],
  initialFiles: WorkbenchFiles = files,
  github?: { auth: GitHubAuth; api?: GitHubApi },
  preferences: WorkbenchPreferences | null = null,
  markdownRuntime?: BrowserWorkbenchOptions['markdownRuntime'],
  extraOptions: Partial<BrowserWorkbenchOptions> = {}
) {
  let currentFiles: WorkbenchFiles = { ...initialFiles };
  let revision = 1;
  const backend: WorkbenchBackend = {
    open: vi.fn(async projectId => ({ projectId, revision: String(revision), files: { ...currentFiles } })),
    create: vi.fn(async (projectId, value) => {
      currentFiles = value;
      revision = 1;
      return { projectId, revision: '1', files: value };
    }),
    save: vi.fn(async (projectId, value, expectedRevision) => {
      if (expectedRevision !== String(revision)) throw new Error('文件 revision 冲突');
      currentFiles = { ...currentFiles, ...value };
      revision++;
      return { projectId, revision: String(revision), files: { ...currentFiles } };
    }),
    remove: vi.fn<WorkbenchBackend['remove']>(async (_id, path) => {
      const next = { ...currentFiles };
      delete next[path];
      currentFiles = next;
      revision++;
    }),
    rename: vi.fn<WorkbenchBackend['rename']>(async (_id, from, to) => {
      const next: Record<string, string | Uint8Array> = { ...currentFiles, [to]: currentFiles[from] };
      delete next[from];
      currentFiles = next;
      revision++;
    }),
    move: vi.fn<WorkbenchBackend['move']>(async (_id, from, to) => {
      const next: Record<string, string | Uint8Array> = { ...currentFiles };
      for (const path of Object.keys(currentFiles)) {
        if (path === from || path.startsWith(`${from}/`)) {
          next[`${to}${path.slice(from.length)}`] = currentFiles[path];
          delete next[path];
        }
      }
      currentFiles = next;
      revision++;
    }),
    status: vi.fn(async () => ({ branch: 'main', head: null, entries: [] })),
    stage: vi.fn(async () => undefined),
    unstage: vi.fn(async () => undefined),
    readDiff: vi.fn<WorkbenchBackend['readDiff']>(async (projectId, path, kind) => ({
      projectId,
      path,
      kind,
      base: { exists: true, binary: false, text: '', byteLength: 0 },
      modified: { exists: true, binary: false, text: '', byteLength: 0 }
    })),
    discardWorking: vi.fn(async projectId => ({ projectId, revision: '2', files: {} })),
    commit: vi.fn(async () => 'oid'),
    history: vi.fn(async () => []),
    restore: vi.fn(async projectId => ({ projectId, revision: '3', files })),
    exportArchive: vi.fn(async () => new Uint8Array()),
    importArchive: vi.fn(async () => undefined),
    dispose: vi.fn()
  };
  const disposeEditor = vi.fn();
  const editorHandle = {
    update: vi.fn(),
    replace: vi.fn(),
    dispose: disposeEditor,
    focus: vi.fn(),
    runCommand: vi.fn(() => true),
    setIndentUnit: vi.fn(),
    setEngine: vi.fn(),
    setDiagnostics: vi.fn()
  };
  const mountEditor = vi.fn<WorkbenchEditorMount>(() => editorHandle);
  const compiler = {
    compile: vi.fn<WorkbenchCompiler['compile']>(async () => ({ js: '', css: '' })),
    dispose: vi.fn()
  };
  const catalog = {
    list: vi.fn(async () => {
      if (bootstrapGate) await bootstrapGate;
      return withProject ?
          [
            { id: 'one', name: '本地项目', template: 'vanilla' as const, entry: 'src/main.ts', updatedAt: 1 },
            ...extraProjects
          ]
        : extraProjects;
    }),
    put: vi.fn(async () => undefined),
    getState: vi.fn<WorkbenchCatalog['getState']>(async () => null),
    getPreferences: vi.fn<WorkbenchCatalog['getPreferences']>(async () => preferences),
    putPreferences: vi.fn<WorkbenchCatalog['putPreferences']>(async () => undefined),
    putState: vi.fn<WorkbenchCatalog['putState']>(async () => undefined),
    getLayout: vi.fn<WorkbenchCatalog['getLayout']>(async () => null),
    putLayout: vi.fn<WorkbenchCatalog['putLayout']>(async () => undefined)
  };
  const host = document.createElement('div');
  document.body.append(host);
  const handle = mountWorkbench(
    host,
    {
      backend,
      compiler,
      catalog,
      assetBaseURL,
      markdownRuntime,
      ...extraOptions,
      ...(withProject ? { initialProjectId: 'one' } : {}),
      ...(github?.auth ? { githubAuth: github.auth } : {}),
      ...(github?.api ? { githubApi: github.api } : {})
    },
    mountEditor
  );
  instances.push(handle);
  return { host, handle, backend, compiler, catalog, mountEditor, disposeEditor, editorHandle };
}

const click = async (host: HTMLElement, selector: string): Promise<void> => {
  const element = await vi.waitFor(() => {
    const control = host.querySelector<HTMLButtonElement>(selector);
    if (!control) throw new Error(`Missing test control: ${selector}`);
    expect(control instanceof HTMLButtonElement ? control.disabled : false).toBe(false);
    return control;
  });
  element.click();
};

/** 打开顶栏汉堡菜单；文件类动作（新建/导入/导出/保存）都在菜单里。 */
const openTitleMenu = async (host: HTMLElement): Promise<HTMLElement> => {
  await click(host, '[data-action="title-menu"]');
  await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
  const menu = host.querySelector<HTMLElement>('.wb-context-menu');
  if (!menu) throw new Error('应用程序菜单未打开');
  return menu;
};

const menuItem = (menu: HTMLElement, id: string): HTMLButtonElement => {
  const item = menu.querySelector<HTMLButtonElement>(`[data-menu-id="${id}"]`);
  if (!item) throw new Error(`菜单项缺失：${id}`);
  return item;
};

/** 打开顶栏汉堡菜单并点击指定文件类动作。 */
const clickTitleMenu = async (host: HTMLElement, id: string): Promise<void> => {
  const item = menuItem(await openTitleMenu(host), id);
  await vi.waitFor(() => expect(item.disabled).toBe(false));
  item.click();
};

/** 打开顶栏「工作区」菜单；项目切换与工作区动作都在这里。 */
const openWorkspaceMenu = async (host: HTMLElement): Promise<HTMLElement> => {
  await click(host, '[data-action="workspace"]');
  await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
  const menu = host.querySelector<HTMLElement>('.wb-context-menu');
  if (!menu) throw new Error('工作区菜单未打开');
  return menu;
};

/** 经工作区菜单切换项目。 */
const switchProject = async (host: HTMLElement, id: string): Promise<void> => {
  const menu = await openWorkspaceMenu(host);
  const item = menuItem(menu, `project:${id}`);
  await vi.waitFor(() => expect(item.disabled).toBe(false));
  item.click();
};

function remoteFixture() {
  const listeners = new Map<string, Parameters<WorkbenchRemoteSource['watch']>[2]>();
  const snapshot = vi.fn<WorkbenchRemoteSource['snapshot']>(async id => ({
    sourceId: `paired-${id}`,
    cursor: `snapshot-${id}`,
    files: { [`${id}.ts`]: `initial-${id}` },
    removedPaths: []
  }));
  const watch = vi.fn<WorkbenchRemoteSource['watch']>((id, _cursor, deliver) => {
    listeners.set(id, deliver);
  });
  return { source: { snapshot, watch }, listeners };
}

it('先写入远程快照再订阅，在已打开编辑器保留双方并允许采纳远程候选', async () => {
  const { source, listeners } = remoteFixture();
  const { host, handle, backend, editorHandle } = fixture(
    true,
    undefined,
    undefined,
    [],
    files,
    undefined,
    null,
    undefined,
    { remoteWorktree: source }
  );
  await handle.ready;
  await vi.waitFor(() =>
    expect(source.watch).toHaveBeenCalledExactlyOnceWith(
      'one',
      'snapshot-one',
      expect.any(Function),
      expect.any(AbortSignal)
    )
  );
  expect(host.querySelector('[data-tree-path="one.ts"]')).not.toBeNull();
  expect(backend.save).toHaveBeenCalledExactlyOnceWith('one', { 'one.ts': 'initial-one' }, '1', []);
  const deliver = listeners.get('one')!;
  await deliver({ cursor: 'live-1', files: { 'src/main.ts': 'remote edit' }, removedPaths: [] });
  expect(editorHandle.update).toHaveBeenLastCalledWith('remote edit', 'typescript');

  handle.session.edit('src/main.ts', 'local draft');
  await deliver({ cursor: 'live-2', files: { 'src/main.ts': 'remote latest' }, removedPaths: [] });
  expect(backend.save).toHaveBeenCalledTimes(2);
  expect(editorHandle.update).toHaveBeenLastCalledWith('local draft', 'typescript');
  const choose = async (label: string) => {
    await click(host, '[data-action="remote-conflicts"]');
    const dialog = await vi.waitFor(() => {
      const result = host.querySelector('dialog[aria-label="裁决远程文件冲突"]');
      if (!result) throw new Error('缺少远程冲突对话框');
      return result;
    });
    expect(dialog.textContent).toContain('local draft');
    expect(dialog.textContent).toContain('remote latest');
    const button = [...dialog.querySelectorAll('button')].find(item => item.textContent === label);
    if (!button) throw new Error(`缺少对话框按钮 ${label}`);
    button.click();
    await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
  };
  await choose('保留双方');
  expect(handle.session.state.files['src/main.ts']).toBe('local draft');
  expect(handle.session.state.remoteConflicts.get('src/main.ts')).toBe('remote latest');
  await choose('采用远程版本');
  await vi.waitFor(() => expect(editorHandle.update).toHaveBeenLastCalledWith('remote latest', 'typescript'));
  expect(host.querySelector<HTMLButtonElement>('[data-action="remote-conflicts"]')?.hidden).toBe(true);
});

it('远程回显只在 HEAD 改变时重读提交历史，但每次刷新工作树状态', async () => {
  const { source, listeners } = remoteFixture();
  const { host, handle, backend, editorHandle } = fixture(
    true,
    undefined,
    undefined,
    [],
    files,
    undefined,
    null,
    undefined,
    { remoteWorktree: source }
  );
  let head = 'a'.repeat(40);
  let changedPath = 'src/main.ts';
  vi.mocked(backend.status).mockImplementation(async () => ({
    branch: 'main',
    head,
    entries: [{ path: changedPath, index: ' ', worktree: 'M' }]
  }));
  vi.mocked(backend.history).mockImplementation(async () => [{ oid: head, message: `history for ${head[0]}` }]);
  await handle.ready;
  await vi.waitFor(() => expect(listeners.has('one')).toBe(true));
  await click(host, '[data-action="git"]');
  const history = host.querySelector('[data-slot="history"]');
  await vi.waitFor(() => expect(history?.textContent).toContain('history for a'));
  const reads = vi.mocked(backend.history).mock.calls.length;
  const deliver = listeners.get('one')!;
  changedPath = 'src/label.ts';
  await deliver({ cursor: 'same-head', files: { 'src/main.ts': 'remote draft' }, removedPaths: [] });
  await vi.waitFor(() => expect(host.querySelector('[data-scm-path="src/label.ts"]')).not.toBeNull());
  expect(editorHandle.update).toHaveBeenLastCalledWith('remote draft', 'typescript');
  expect(backend.history).toHaveBeenCalledTimes(reads);
  expect(history?.textContent).toContain('history for a');

  vi.mocked(backend.history).mockResolvedValueOnce([{ oid: head, message: 'explicitly refreshed history' }]);
  await click(host, '[data-action="refresh-tree"]');
  await vi.waitFor(() => expect(history?.textContent).toContain('explicitly refreshed history'));
  expect(backend.history).toHaveBeenCalledTimes(reads + 1);

  head = 'b'.repeat(40);
  await deliver({ cursor: 'new-head', files: { 'src/main.ts': 'remote follow-up' }, removedPaths: [] });
  await vi.waitFor(() => expect(history?.textContent).toContain('history for b'));
  expect(backend.history).toHaveBeenCalledTimes(reads + 2);
});

it.each(['a'.repeat(7), 'b'.repeat(40)])('回显不复用不能确认属于当前 HEAD 的历史：%s', async uncertainOid => {
  const { source, listeners } = remoteFixture();
  const { host, handle, backend } = fixture(true, undefined, undefined, [], files, undefined, null, undefined, {
    remoteWorktree: source
  });
  const head = 'a'.repeat(40);
  vi.mocked(backend.status).mockResolvedValue({ branch: 'main', head, entries: [] });
  vi.mocked(backend.history).mockResolvedValue([{ oid: uncertainOid, message: 'unverified history' }]);
  await handle.ready;
  await vi.waitFor(() => expect(listeners.has('one')).toBe(true));
  await click(host, '[data-action="git"]');
  const history = host.querySelector('[data-slot="history"]');
  await vi.waitFor(() => expect(history?.textContent).toContain('unverified history'));
  const reads = vi.mocked(backend.history).mock.calls.length;

  vi.mocked(backend.history).mockResolvedValue([{ oid: head, message: 'confirmed history' }]);
  await listeners.get('one')!({
    cursor: 'confirm-current-head',
    files: { 'src/main.ts': 'remote draft' },
    removedPaths: []
  });
  await vi.waitFor(() => expect(history?.textContent).toContain('confirmed history'));
  expect(backend.history).toHaveBeenCalledTimes(reads + 1);
});

it('切换项目重新取快照，旧订阅和 GitHub 虚拟会话不向工作区写入', async () => {
  const { source, listeners } = remoteFixture();
  const github = githubProjectInfo('org', 'repo', 'main', 1);
  const { host, handle, backend } = fixture(
    true,
    undefined,
    undefined,
    [{ id: 'two', name: '第二个项目', template: 'vanilla', entry: 'src/main.ts', updatedAt: 2 }, github],
    files,
    undefined,
    null,
    undefined,
    { remoteWorktree: source }
  );
  await handle.ready;
  await vi.waitFor(() => expect(source.watch).toHaveBeenCalledTimes(1));
  const old = listeners.get('one')!;
  const oldSignal = source.watch.mock.calls[0]?.[3];

  await switchProject(host, 'two');
  await vi.waitFor(() => expect(source.watch).toHaveBeenCalledTimes(2));
  expect(source.watch).toHaveBeenLastCalledWith('two', 'snapshot-two', expect.any(Function), expect.any(AbortSignal));
  expect(oldSignal?.aborted).toBe(true);
  await old({ cursor: 'late', files: { 'stale.ts': 'stale' }, removedPaths: [] });
  expect(handle.session.state.files['stale.ts']).toBeUndefined();
  expect(backend.save).toHaveBeenCalledTimes(2);

  await switchProject(host, github.id);
  await vi.waitFor(() => expect(handle.session.state.projectId).toBe(github.id));
  expect(source.snapshot.mock.calls.map(([id]) => id)).toEqual(['one', 'two']);
  expect(source.watch.mock.calls[1]?.[3].aborted).toBe(true);
});

it('setRemoteWorktree 晚绑定：挂载后注入源开始回显，撤下后旧订阅停止', async () => {
  const { source, listeners } = remoteFixture();
  const { handle, backend } = fixture();
  await handle.ready;
  expect(source.snapshot).not.toHaveBeenCalled();
  handle.setRemoteWorktree(source);
  await vi.waitFor(() =>
    expect(source.watch).toHaveBeenCalledExactlyOnceWith(
      'one',
      'snapshot-one',
      expect.any(Function),
      expect.any(AbortSignal)
    )
  );
  expect(backend.save).toHaveBeenCalledExactlyOnceWith('one', { 'one.ts': 'initial-one' }, '1', []);
  const signal = source.watch.mock.calls[0]?.[3];
  handle.setRemoteWorktree(undefined);
  expect(signal?.aborted).toBe(true);
  await listeners.get('one')!({ cursor: 'late', files: { 'stale.ts': 'stale' }, removedPaths: [] });
  expect(backend.save).toHaveBeenCalledTimes(1);
});

it('setRemoteWorktree 换源：旧源订阅中止，新源按当前项目取快照', async () => {
  const first = remoteFixture();
  const second = remoteFixture();
  const { handle } = fixture(true, undefined, undefined, [], files, undefined, null, undefined, {
    remoteWorktree: first.source
  });
  await handle.ready;
  await vi.waitFor(() => expect(first.source.watch).toHaveBeenCalledTimes(1));
  const oldSignal = first.source.watch.mock.calls[0]?.[3];
  handle.setRemoteWorktree(second.source);
  await vi.waitFor(() =>
    expect(second.source.watch).toHaveBeenCalledExactlyOnceWith(
      'one',
      'snapshot-one',
      expect.any(Function),
      expect.any(AbortSignal)
    )
  );
  expect(oldSignal?.aborted).toBe(true);
});

it('绑定的桌面文件夹不读取远程工作树', async () => {
  const { source } = remoteFixture();
  const desktopProject = { id: 'one', name: '桌面文件夹', template: 'vanilla' as const, entry: '', updatedAt: 1 };
  const { handle } = fixture(true, undefined, undefined, [], files, undefined, null, undefined, {
    remoteWorktree: source,
    desktopProject,
    desktopFolder: true
  });
  await handle.ready;
  expect(handle.session.state.projectId).toBe('one');
  expect(source.snapshot).not.toHaveBeenCalled();
});

const showOpenEditors = async (host: HTMLElement): Promise<void> => {
  await click(host, '.wb-side-actions[data-view="explorer"] [data-action="more-actions"]');
  await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
  await click(host, '.wb-context-menu [data-menu-id="toggle-open-editors"]');
};

/** 派发一次带 dataTransfer 桩的拖放事件；happy-dom 没有 DragEvent 构造器。 */
const drag = (
  type: string
): { event: Event; transfer: { effectAllowed: string; dropEffect: string; setData: ReturnType<typeof vi.fn> } } => {
  const transfer = { effectAllowed: '', dropEffect: '', setData: vi.fn() };
  const event = new Event(type, { bubbles: true, cancelable: true });
  Object.defineProperty(event, 'dataTransfer', { value: transfer });
  return { event, transfer };
};

const treeRow = (host: HTMLElement, path: string): HTMLButtonElement => {
  const row = host.querySelector<HTMLButtonElement>(`button[data-tree-path="${path}"]`);
  if (!row) throw new Error(`树行缺失：${path}`);
  return row;
};

const openTreeMenu = async (host: HTMLElement, path: string): Promise<void> => {
  treeRow(host, path).dispatchEvent(
    new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
  );
  await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
};

async function createProject(host: HTMLElement, name: string, template: string): Promise<void> {
  await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
  const dialog = host.querySelector<HTMLDialogElement>('dialog')!;
  dialog.querySelector<HTMLInputElement>('[aria-label="项目名称"]')!.value = name;
  dialog.querySelector<HTMLInputElement>(`input[name="template"][value="${template}"]`)!.click();
  dialog.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
}

async function inlineInput(host: HTMLElement, value: string | null): Promise<void> {
  await vi.waitFor(() => expect(host.querySelector('.wb-inline-input')).not.toBeNull());
  const input = host.querySelector<HTMLInputElement>('.wb-inline-input');
  if (!input) throw new Error('树内输入行缺失');
  if (value !== null) input.value = value;
  input.dispatchEvent(
    new KeyboardEvent('keydown', { key: value === null ? 'Escape' : 'Enter', bubbles: true, cancelable: true })
  );
  await vi.waitFor(() => expect(host.querySelector('.wb-inline-input')).toBeNull());
}

async function confirmAction(host: HTMLElement, accepted: boolean): Promise<void> {
  await vi.waitFor(() => expect(host.querySelector('.wb-confirm-dialog')).not.toBeNull());
  const button = host.querySelector<HTMLButtonElement>(
    accepted ? '.wb-confirm-dialog .wb-primary' : '.wb-confirm-dialog button'
  );
  if (!button) throw new Error('Confirm action control missing');
  button.click();
  await Promise.resolve();
}

function messageInput(host: HTMLElement, value: string): HTMLTextAreaElement {
  const input = host.querySelector<HTMLTextAreaElement>('textarea[aria-label="提交说明"]');
  if (!input) throw new Error('SCM message input missing');
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
  return input;
}

function fakeFile(name: string, content: string | Uint8Array): FileSystemFileHandle {
  const bytes = typeof content === 'string' ? new TextEncoder().encode(content) : content;
  return {
    kind: 'file',
    name,
    getFile: async () => new File([new Uint8Array(bytes)], name)
  } as unknown as FileSystemFileHandle;
}

function fakeDirectory(
  name: string,
  entries: Record<string, FileSystemDirectoryHandle | FileSystemFileHandle>
): FileSystemDirectoryHandle {
  return {
    kind: 'directory',
    name,
    entries: async function* () {
      for (const [childName, handle] of Object.entries(entries))
        yield [childName, handle] as [string, FileSystemHandle];
    }
  } as unknown as FileSystemDirectoryHandle;
}

describe('VS Code 风格工作台', () => {
  it('空工作区收起预览和底部面板，隐藏无上下文状态并说明文件夹导入语义', async () => {
    const { host, handle } = fixture(false);
    await handle.ready;
    expect(host.querySelector('[data-action="panel"]')?.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector('[data-action="preview"]')?.getAttribute('aria-pressed')).toBe('false');
    expect(host.querySelector<HTMLElement>('[data-slot="branch"]')?.hidden).toBe(true);
    expect(host.querySelector<HTMLElement>('[data-slot="cursor"]')?.hidden).toBe(true);
    expect(host.querySelector('[data-welcome-action="open-folder"]')?.textContent).toBe('导入文件夹（副本）');
    expect(host.querySelector('.wb-empty-view')?.textContent).toContain('保存在此浏览器');
  });

  it('打开项目恢复草稿和未保存状态，预览只读取已保存版本', async () => {
    const { handle, catalog, backend, compiler } = fixture();
    catalog.getState.mockResolvedValue({
      tabs: ['src/main.ts'],
      activePath: 'src/main.ts',
      drafts: { 'src/main.ts': { base: files['src/main.ts'], content: 'recovered draft' } }
    });
    await handle.ready;
    expect(handle.session.state.files['src/main.ts']).toBe('recovered draft');
    expect(handle.session.state.dirty).toBe(true);
    expect(handle.session.getSavedSnapshot().files).toEqual(files);
    expect(backend.save).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalled());
    expect(compiler.compile.mock.calls[0][0].files['src/main.ts']).toBe(files['src/main.ts']);
  });

  it('输入后持久化草稿，保存完成后删除恢复记录里的草稿', async () => {
    const { handle, catalog } = fixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'draft');
    await vi.waitFor(() =>
      expect(catalog.putState).toHaveBeenLastCalledWith(
        'one',
        expect.objectContaining({
          drafts: { 'src/main.ts': { base: files['src/main.ts'], content: 'draft' } }
        })
      )
    );
    await handle.session.save();
    await vi.waitFor(() =>
      expect(catalog.putState).toHaveBeenLastCalledWith('one', {
        tabs: ['src/main.ts'],
        activePath: 'src/main.ts'
      })
    );
  });

  it('异步写库尚未完成就重挂载时，从同步日志恢复最新草稿并重新落库', async () => {
    const first = fixture();
    await first.handle.ready;
    let finishWrite!: () => void;
    const pendingWrite = new Promise<void>(resolve => {
      finishWrite = resolve;
    });
    first.catalog.putState.mockImplementation(() => pendingWrite);
    first.handle.session.edit('src/main.ts', 'immediate refresh draft');
    first.handle.dispose();
    const reopened = fixture();
    await reopened.handle.ready;
    expect(reopened.handle.session.state.files['src/main.ts']).toBe('immediate refresh draft');
    expect(reopened.handle.session.state.dirty).toBe(true);
    expect(reopened.backend.save).not.toHaveBeenCalled();
    await vi.waitFor(() =>
      expect(reopened.catalog.putState).toHaveBeenCalledWith(
        'one',
        expect.objectContaining({
          drafts: { 'src/main.ts': { base: files['src/main.ts'], content: 'immediate refresh draft' } }
        })
      )
    );
    finishWrite();
  });

  it('损坏的恢复日志显式报告，并保留日志和持久化状态', async () => {
    const journal = createWorkbenchRecoveryJournal(window.sessionStorage);
    journal.stageProject('one', { tabs: [], activePath: null });
    const key = window.sessionStorage.key(0);
    if (!key) throw new Error('恢复日志未写入');
    window.sessionStorage.setItem(key, '{broken');
    const { host, handle, catalog } = fixture();
    await handle.ready;
    expect(host.textContent).toContain('工作台恢复日志损坏');
    expect(catalog.putState).not.toHaveBeenCalled();
    expect(window.sessionStorage.getItem(key)).toBe('{broken');
  });

  it('同步日志空间不足时报告风险，但继续写入数据库保存草稿', async () => {
    const storage = window.sessionStorage;
    const setItem = storage.setItem;
    Object.defineProperty(storage, 'setItem', {
      configurable: true,
      value: () => {
        throw new DOMException('quota', 'QuotaExceededError');
      }
    });
    try {
      const { host, handle, catalog, backend } = fixture();
      await handle.ready;
      handle.session.edit('src/main.ts', 'durable draft');
      await vi.waitFor(() =>
        expect(catalog.putState).toHaveBeenLastCalledWith(
          'one',
          expect.objectContaining({
            drafts: { 'src/main.ts': { base: files['src/main.ts'], content: 'durable draft' } }
          })
        )
      );
      expect(host.textContent).toContain('刷新恢复日志写入失败');
      expect(backend.save).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(storage, 'setItem', { configurable: true, value: setItem });
    }
  });

  it('偏好同步日志优先于旧数据库值，恢复后确认落库并清理日志', async () => {
    const journal = createWorkbenchRecoveryJournal(window.sessionStorage);
    const preferences = {
      indentUnit: '    ',
      alwaysShowScmActions: true,
      runtime: 'webcontainer' as const,
      editorEngine: 'codemirror' as const
    };
    journal.stagePreferences(preferences);
    const { handle, catalog, mountEditor } = fixture();
    await handle.ready;
    expect(mountEditor.mock.calls[0]?.[1].indentUnit).toBe('    ');
    await vi.waitFor(() => {
      expect(catalog.putPreferences).toHaveBeenCalledWith(preferences);
      expect(journal.getPreferences()).toBeNull();
    });
  });

  it('重开时应用用户偏好，设置修改后立即持久化缩进和 SCM 偏好', async () => {
    const { host, handle, catalog, mountEditor } = fixture(true, undefined, undefined, [], files, undefined, {
      indentUnit: '    ',
      alwaysShowScmActions: true,
      runtime: 'webcontainer',
      editorEngine: 'codemirror'
    });
    await handle.ready;
    expect(mountEditor.mock.calls[0][1].indentUnit).toBe('    ');
    await click(host, '[data-action="settings"]');
    const dialog = host.querySelector<HTMLDialogElement>('dialog[aria-label="设置"]');
    const select = dialog?.querySelector<HTMLSelectElement>('select');
    if (!dialog || !select) throw new Error('设置对话框缺失');
    select.value = '        ';
    select.dispatchEvent(new Event('change'));
    dialog.close();
    await vi.waitFor(() =>
      expect(catalog.putPreferences).toHaveBeenCalledWith({
        indentUnit: '        ',
        alwaysShowScmActions: true,
        runtime: 'webcontainer',
        editorEngine: 'codemirror'
      })
    );
  });

  it('设置切换编辑器并持久化，保留打开标签与未保存内容', async () => {
    const { host, handle, catalog, mountEditor, editorHandle } = fixture();
    await handle.ready;
    expect(mountEditor.mock.calls[0][1].engine).toBe('codemirror');
    handle.session.edit('src/main.ts', 'unsaved editor content');
    const tabs = [...handle.session.state.tabs];
    await click(host, '[data-action="settings"]');
    const dialog = host.querySelector<HTMLDialogElement>('dialog[aria-label="设置"]');
    const select = dialog?.querySelector<HTMLSelectElement>('select[name="editor-engine"]');
    if (!dialog || !select) throw new Error('编辑器设置缺失');
    select.value = 'monaco';
    select.dispatchEvent(new Event('change'));
    dialog.close();
    expect(editorHandle.setEngine).toHaveBeenCalledWith('monaco');
    expect(handle.session.state.tabs).toEqual(tabs);
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved editor content');
    expect(handle.session.state.dirty).toBe(true);
    await vi.waitFor(() =>
      expect(catalog.putPreferences).toHaveBeenCalledWith(expect.objectContaining({ editorEngine: 'monaco' }))
    );
  });

  it('重开工作台时使用持久化的 Monaco 选择', async () => {
    const { handle, mountEditor } = fixture(true, undefined, undefined, [], files, undefined, {
      indentUnit: '  ',
      alwaysShowScmActions: false,
      runtime: 'webcontainer',
      editorEngine: 'monaco'
    });
    await handle.ready;
    expect(mountEditor.mock.calls[0][1].engine).toBe('monaco');
  });

  it('SCM diff 使用持久化引擎，设置变化后重建已打开的暂存区与工作区比较', async () => {
    const views: { layout: ReturnType<typeof vi.fn>; dispose: ReturnType<typeof vi.fn> }[] = [];
    const mount = vi.fn<WorkbenchDiffMount>(() => {
      const view = { layout: vi.fn(), dispose: vi.fn() };
      views.push(view);
      return view;
    });
    vi.mocked(loadMonacoDiff).mockResolvedValue(mount);
    const { host, handle, backend } = fixture(true, undefined, undefined, [], files, undefined, {
      indentUnit: '  ',
      alwaysShowScmActions: false,
      runtime: 'webcontainer',
      editorEngine: 'monaco'
    });
    await handle.ready;
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: 'M', worktree: 'M' }]
    });
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelectorAll('[data-scm-path="src/main.ts"]')).toHaveLength(2));
    for (const kind of ['staged', 'working']) {
      await click(host, `[data-scm-group="${kind}"] [data-scm-path="src/main.ts"]`);
    }
    await vi.waitFor(() => expect(mount).toHaveBeenCalledTimes(2));
    expect(mount.mock.calls.map(([, diff]) => diff.kind)).toEqual(['staged', 'working']);

    await click(host, '[data-action="settings"]');
    const dialog = host.querySelector<HTMLDialogElement>('dialog[aria-label="设置"]')!;
    const codeMirror = dialog.querySelector<HTMLSelectElement>('select[name="editor-engine"]')!;
    codeMirror.value = 'codemirror';
    codeMirror.dispatchEvent(new Event('change'));
    dialog.close();
    await vi.waitFor(() => expect(host.querySelectorAll('.wb-diff .cm-editor')).toHaveLength(4));
    expect(views.every(view => view.dispose.mock.calls.length === 1)).toBe(true);

    await click(host, '[data-action="settings"]');
    const settings = host.querySelector<HTMLDialogElement>('dialog[aria-label="设置"]')!;
    const monaco = settings.querySelector<HTMLSelectElement>('select[name="editor-engine"]')!;
    monaco.value = 'monaco';
    monaco.dispatchEvent(new Event('change'));
    settings.close();
    await vi.waitFor(() => expect(mount).toHaveBeenCalledTimes(4));
    expect(host.querySelector('.wb-diff .cm-editor')).toBeNull();
  });

  it('树内单击替换同组预览，双击后固定，编辑草稿不会被后续浏览替换', async () => {
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [], {
      ...files,
      'src/third.ts': 'third'
    });
    await handle.ready;
    treeRow(host, 'src/label.ts').click();
    expect(handle.session.state.previewTabs).toEqual(['src/label.ts']);
    treeRow(host, 'src/third.ts').click();
    expect(handle.session.state.tabs).toEqual(['src/main.ts', 'src/third.ts']);
    expect(host.querySelector('[data-editor-tab-path="src/third.ts"]')?.classList.contains('wb-preview-tab')).toBe(
      true
    );
    treeRow(host, 'src/third.ts').dispatchEvent(new MouseEvent('dblclick', { bubbles: true }));
    expect(handle.session.state.previewTabs).toEqual([]);
    treeRow(host, 'src/label.ts').click();
    handle.session.edit('src/label.ts', 'draft');
    treeRow(host, 'src/main.ts').click();
    expect(handle.session.state.tabs).toContain('src/label.ts');
    expect(handle.session.state.previewTabs).toEqual([]);
  });

  it('面板发起拉取时标题栏和状态栏同步置忙，命令面板隐藏Git写入动作，结束后恢复', async () => {
    const { host, handle, backend } = fixture();
    let finish!: (snapshot: WorkbenchSnapshot) => void;
    backend.pull = vi.fn(
      () =>
        new Promise<WorkbenchSnapshot>(resolve => {
          finish = resolve;
        })
    );
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head-1',
      entries: [],
      remote: { name: 'origin', url: 'https://github.com/octo/repo' }
    });
    await handle.ready;
    await click(host, '[data-scm-action="pull"]');
    expect(backend.pull).toHaveBeenCalledExactlyOnceWith('one');
    const header = host.querySelector<HTMLButtonElement>('[data-action="git-pull"]');
    const footer = host.querySelector<HTMLButtonElement>('[data-slot="remote-sync"]');
    expect(header?.disabled).toBe(true);
    expect(footer?.disabled).toBe(true);
    await click(host, '[data-action="commands"]');
    const input = host.querySelector<HTMLInputElement>('.wb-quick-input input');
    if (!input) throw new Error('命令面板未打开');
    input.value = '>Git:';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.querySelectorAll('.wb-quick-input-list button')).toHaveLength(0);
    finish({ projectId: 'one', revision: 'remote-2', files });
    await vi.waitFor(() => expect(header?.disabled).toBe(false));
    expect(footer?.disabled).toBe(false);
    expect(backend.pull).toHaveBeenCalledOnce();
  });

  it('有未保存编辑时面板、标题栏和状态栏统一禁用拉取同步', async () => {
    const { host, handle, backend } = fixture();
    backend.pull = vi.fn(async projectId => ({ projectId, revision: 'remote-2', files }));
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head-1',
      entries: [],
      remote: { name: 'origin', url: 'https://github.com/octo/repo' }
    });
    await handle.ready;
    handle.session.edit('src/main.ts', 'unsaved');
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="pull"]')?.disabled).toBe(true);
    expect(host.querySelector<HTMLButtonElement>('[data-action="git-pull"]')?.disabled).toBe(true);
    expect(host.querySelector<HTMLButtonElement>('[data-slot="remote-sync"]')?.disabled).toBe(true);
    expect(backend.pull).not.toHaveBeenCalled();
    expect(backend.save).not.toHaveBeenCalled();
  });

  it('本地项目隐藏远端动作，GitHub 项目提供拉取、同步与明确的推送说明', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    expect(host.querySelector<HTMLButtonElement>('[data-action="git-pull"]')?.hidden).toBe(true);
    expect(host.querySelector<HTMLButtonElement>('[data-slot="remote-sync"]')?.hidden).toBe(true);
    expect(host.querySelector('[data-action="commit"]')?.getAttribute('aria-label')).toBe('提交');

    vi.mocked(backend.status).mockResolvedValue({
      branch: 'feature/work',
      head: 'head-1',
      entries: [],
      remote: { name: 'origin', url: 'https://github.com/octo/repo' }
    });
    await click(host, '[data-action="refresh-tree"]');
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-action="git-pull"]')?.hidden).toBe(false)
    );
    expect(host.querySelector<HTMLButtonElement>('[data-slot="remote-sync"]')?.hidden).toBe(false);
    expect(host.querySelector('[data-action="commit"]')?.getAttribute('aria-label')).toBe('提交并推送');
    expect(host.querySelector('[data-slot="branch-name"]')?.textContent).toBe('feature/work');
  });

  it('远端拉取入口将快照应用到文件树和编辑器，保留当前标签', async () => {
    const { host, handle, backend, editorHandle } = fixture();
    backend.pull = vi.fn(async projectId => ({
      projectId,
      revision: 'remote-2',
      files: { ...files, 'src/main.ts': 'remote update', 'remote.ts': 'new remote file' }
    }));
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head-2',
      entries: [],
      remote: { name: 'origin', url: 'https://github.com/octo/repo' }
    });
    await handle.ready;
    handle.session.select('src/main.ts');
    await click(host, '[data-action="git-pull"]');
    await vi.waitFor(() => expect(handle.session.state.revision).toBe('remote-2'));
    expect(backend.pull).toHaveBeenCalledExactlyOnceWith('one');
    expect(handle.session.state.files['remote.ts']).toBe('new remote file');
    expect(handle.session.state.activePath).toBe('src/main.ts');
    expect(editorHandle.update).toHaveBeenCalledWith('remote update', 'typescript');
  });

  it('GitHub 命令面板注册真实推送、拉取和同步动作', async () => {
    const { host, handle, backend } = fixture();
    backend.pull = vi.fn(async projectId => ({ projectId, revision: 'remote-2', files }));
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'head-1',
      entries: [],
      remote: { name: 'origin', url: 'https://github.com/octo/repo' }
    });
    await handle.ready;
    await click(host, '[data-action="commands"]');
    const input = host.querySelector<HTMLInputElement>('.wb-quick-input input');
    if (!input) throw new Error('命令面板未打开');
    input.value = '>Git:';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const items = [...host.querySelectorAll<HTMLButtonElement>('.wb-quick-input-list button')];
    expect(items.some(item => item.textContent?.includes('Git: 推送'))).toBe(true);
    expect(items.some(item => item.textContent?.includes('Git: 同步更改'))).toBe(true);
    const pull = items.find(item => item.textContent?.includes('Git: 拉取'));
    expect(pull).toBeDefined();
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-action="git-pull"]')?.disabled).toBe(false)
    );
    pull?.click();
    await vi.waitFor(() => expect(backend.pull).toHaveBeenCalledExactlyOnceWith('one'));
  });
  beforeEach(() => {
    Object.defineProperty(HTMLIFrameElement.prototype, 'credentialless', {
      configurable: true,
      writable: true,
      value: false
    });
  });

  it('初始化项目目录完成前禁用新建、导入和项目切换，避免迟到默认项目覆盖用户选择', async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
      release = resolve;
    });
    const { host, handle } = fixture(true, '/browser-workbench-assets/', gate);
    const menu = await openTitleMenu(host);
    const create = menuItem(menu, 'new-project');
    const upload = menuItem(menu, 'import');
    const project = host.querySelector<HTMLButtonElement>('[data-action="workspace"]');
    expect(create?.disabled).toBe(true);
    expect(upload?.disabled).toBe(true);
    expect(project?.disabled).toBe(true);
    release();
    await handle.ready;
    const readyMenu = await openTitleMenu(host);
    expect(menuItem(readyMenu, 'new-project')?.disabled).toBe(false);
    expect(menuItem(readyMenu, 'import')?.disabled).toBe(false);
    expect(project?.disabled).toBe(false);
    expect(handle.session.state.projectId).toBe('one');
  });

  it('首次打开空目录不初始化项目，资源管理器显示欢迎视图', async () => {
    const { host, handle, backend } = fixture(false);
    await handle.ready;
    expect(backend.create).not.toHaveBeenCalled();
    expect(handle.session.state.projectId).toBeNull();
    expect(host.querySelector('.wb-empty-view-hint')?.textContent).toBe('尚未打开文件夹。');
    expect(host.querySelector('[data-welcome-action="open-folder"]')?.textContent).toBe('导入文件夹（副本）');
    expect(host.querySelector('[data-welcome-action="init-demo"]')?.textContent).toBe('初始化 Demo 项目');
    expect(host.querySelector('.wb-empty-view-recent')).toBeNull();
    const menu = await openTitleMenu(host);
    expect(menuItem(menu, 'save').disabled).toBe(true);
    expect(menuItem(menu, 'new-project').disabled).toBe(false);
    expect(host.querySelector<HTMLButtonElement>('[data-action="run"]')?.disabled).toBe(true);
  });

  it.each([
    { template: 'react', entry: 'src/main.tsx', source: 'src/Counter.tsx' },
    { template: 'vue', entry: 'src/main.ts', source: 'src/Counter.vue' },
    { template: 'angular', entry: 'src/main.ts', source: 'src/counter.ts' },
    { template: 'vanilla', entry: 'src/main.ts', source: 'src/label.ts' }
  ])('欢迎视图初始化 Demo 项目：与新建项目共用弹窗并创建 $template 模板', async ({ template, entry, source }) => {
    const { host, handle, backend, compiler, catalog } = fixture(false);
    await handle.ready;
    await click(host, '[data-welcome-action="init-demo"]');
    const dialog = host.querySelector<HTMLDialogElement>('dialog[aria-label="新建项目"]');
    expect(dialog).not.toBeNull();
    expect(dialog?.querySelectorAll('input[type="radio"]')).toHaveLength(4);
    expect(host.querySelector('.wb-context-menu')).toBeNull();
    expect(backend.create).not.toHaveBeenCalled();
    const name = `我的 ${template} 项目`;
    await createProject(host, name, template);
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledOnce());
    const id = handle.session.state.projectId;
    expect(id).toEqual(expect.any(String));
    expect(backend.create).toHaveBeenCalledExactlyOnceWith(
      id,
      expect.objectContaining({ [entry]: expect.any(String), [source]: expect.any(String) })
    );
    expect(JSON.parse(String(handle.session.state.files['workbench.project.json']))).toEqual({ template, entry });
    expect(catalog.put).toHaveBeenCalledWith(expect.objectContaining({ id, name, template, entry }));
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe(name);
    expect(host.querySelector('.wb-empty-view')).toBeNull();
    expect(host.querySelector('[data-slot="panel-staging"] .wb-preview')).toBeNull();
    expect(host.querySelector(`[data-editor-tab-path="${entry}"]`)).not.toBeNull();
    expect(handle.session.state.activePath).toBe(entry);
  });

  it('欢迎视图初始化 Demo 项目：取消弹窗不创建项目并恢复入口', async () => {
    const { host, handle, backend, catalog } = fixture(false);
    await handle.ready;
    await click(host, '[data-welcome-action="init-demo"]');
    const dialog = host.querySelector<HTMLDialogElement>('dialog[aria-label="新建项目"]');
    expect(dialog).not.toBeNull();
    const cancel = [...dialog!.querySelectorAll('button')].find(button => button.textContent === '取消')!;
    cancel.click();
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-welcome-action="init-demo"]')?.disabled).toBe(false)
    );
    expect(host.querySelector('dialog')).toBeNull();
    expect(host.querySelector('.wb-empty-view')).not.toBeNull();
    expect(handle.session.state.projectId).toBeNull();
    expect(backend.create).not.toHaveBeenCalled();
    expect(catalog.put).not.toHaveBeenCalled();
    await click(host, '[data-welcome-action="init-demo"]');
    expect(host.querySelector('dialog[aria-label="新建项目"]')).not.toBeNull();
  });

  it('欢迎视图初始化 Demo 项目：已有旧 Demo 时仍按名称创建独立项目', async () => {
    const { host, handle, backend, catalog } = fixture(false, '/browser-workbench-assets/', undefined, [
      { id: 'default-react', name: 'React 最小 Demo', template: 'react' as const, entry: 'src/main.tsx', updatedAt: 5 }
    ]);
    await handle.ready;
    await click(host, '[data-welcome-action="init-demo"]');
    expect(host.querySelector('dialog[aria-label="新建项目"]')).not.toBeNull();
    await createProject(host, '新的 React 项目', 'react');
    await vi.waitFor(() => expect(catalog.put).toHaveBeenCalled());
    expect(handle.session.state.projectId).not.toBe('default-react');
    expect(backend.create).toHaveBeenCalledOnce();
    expect(backend.open).not.toHaveBeenCalled();
    expect(catalog.put).toHaveBeenCalledWith(
      expect.objectContaining({ id: handle.session.state.projectId, name: '新的 React 项目', template: 'react' })
    );
  });

  it('欢迎视图列出最近项目，点击打开对应项目', async () => {
    const { host, handle } = fixture(false, '/browser-workbench-assets/', undefined, [
      { id: 'older', name: '旧项目', template: 'vue' as const, entry: 'src/main.ts', updatedAt: 2 },
      { id: 'newer', name: '新项目', template: 'react' as const, entry: 'src/main.tsx', updatedAt: 3 }
    ]);
    await handle.ready;
    const rows = [...host.querySelectorAll<HTMLButtonElement>('[data-welcome-recent]')];
    expect(rows.map(row => row.textContent)).toEqual(['新项目', '旧项目']);
    rows[0].click();
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('newer'));
    expect(host.querySelector('.wb-empty-view')).toBeNull();
  });

  it('欢迎视图打开文件夹：读取目录登记项目并打开', async () => {
    const { host, handle, backend, catalog } = fixture(false);
    await handle.ready;
    const picker = vi.fn(async () =>
      fakeDirectory('my-app', {
        'workbench.project.json': fakeFile(
          'workbench.project.json',
          JSON.stringify({ template: 'react', entry: 'src/main.tsx' })
        ),
        'src/main.tsx': fakeFile('main.tsx', 'export default () => <h1>hi</h1>'),
        'assets/logo.png': fakeFile('logo.png', new Uint8Array([0x89, 0x50]))
      })
    );
    Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, value: picker });
    await click(host, '[data-welcome-action="open-folder"]');
    await vi.waitFor(() => expect(handle.session.state.projectId).not.toBeNull());
    expect(backend.create).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        'src/main.tsx': expect.stringContaining('<h1>hi</h1>'),
        'assets/logo.png': expect.any(Uint8Array),
        'workbench.project.json': JSON.stringify({ template: 'react', entry: 'src/main.tsx' })
      })
    );
    expect(catalog.put).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'my-app', template: 'react', entry: 'src/main.tsx' })
    );
    expect(host.querySelector('.wb-empty-view')).toBeNull();
  });

  it('欢迎视图打开文件夹：取消选择不写入不报错，能力缺失给出提示', async () => {
    const { host, handle, backend } = fixture(false);
    await handle.ready;
    const cancel = vi.fn(async () => {
      throw new DOMException('user cancelled', 'AbortError');
    });
    Object.defineProperty(window, 'showDirectoryPicker', { configurable: true, value: cancel });
    await click(host, '[data-welcome-action="open-folder"]');
    await vi.waitFor(() => expect(cancel).toHaveBeenCalled());
    expect(backend.create).not.toHaveBeenCalled();
    expect(host.querySelector('.wb-log-error')).toBeNull();
    expect(handle.session.state.projectId).toBeNull();
    Reflect.deleteProperty(window, 'showDirectoryPicker');
    await click(host, '[data-welcome-action="open-folder"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-log-error')).not.toBeNull());
    expect(host.querySelector('.wb-log-error')?.textContent).toContain('不支持打开文件夹');
    expect(backend.create).not.toHaveBeenCalled();
  });

  it('打开项目的 Git 刷新延迟时，自动预览不保存用户已经输入的草稿', async () => {
    let bootstrap!: () => void;
    const gate = new Promise<void>(resolve => {
      bootstrap = resolve;
    });
    const { handle, backend, compiler, mountEditor } = fixture(true, '/browser-workbench-assets/', gate);
    let finishHistory!: () => void;
    vi.mocked(backend.history).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finishHistory = () => resolve([]);
        })
    );
    bootstrap();
    await vi.waitFor(() => expect(backend.history).toHaveBeenCalledOnce());
    expect(compiler.compile).toHaveBeenCalledOnce();
    mountEditor.mock.calls[0][1].onChange('unsaved while opening');
    finishHistory();
    await handle.ready;
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledOnce());
    expect(backend.save).not.toHaveBeenCalled();
    expect(compiler.compile.mock.calls[0][0].files['src/main.ts']).toBe(files['src/main.ts']);
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved while opening');
    expect(handle.session.state.dirty).toBe(true);
  });

  it('新建项目的 Git 刷新延迟时，自动预览不保存用户已经输入的草稿', async () => {
    const { host, handle, backend, compiler, mountEditor } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    compiler.compile.mockClear();
    let finishHistory!: () => void;
    vi.mocked(backend.history).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finishHistory = () => resolve([]);
        })
    );
    const calls = vi.mocked(backend.history).mock.calls.length;
    await clickTitleMenu(host, 'new-project');
    await createProject(host, 'slow initial preview', 'vanilla');
    await vi.waitFor(() => expect(backend.history).toHaveBeenCalledTimes(calls + 1));
    expect(compiler.compile).toHaveBeenCalledOnce();
    const editor = mountEditor.mock.calls.at(-1)![1];
    const saved = editor.value;
    editor.onChange('unsaved while creating');
    finishHistory();
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledOnce());
    expect(backend.save).not.toHaveBeenCalled();
    expect(compiler.compile.mock.calls[0][0].files[handle.session.state.activePath!]).toBe(saved);
    expect(handle.session.state.files[handle.session.state.activePath!]).toBe('unsaved while creating');
    expect(handle.session.state.dirty).toBe(true);
  });

  it('读取 Git 历史不会阻止已打开编辑器的显式保存或取消其新预览', async () => {
    let bootstrap!: () => void;
    const gate = new Promise<void>(resolve => {
      bootstrap = resolve;
    });
    const { host, handle, backend, compiler, mountEditor } = fixture(true, '/browser-workbench-assets/', gate);
    let finishHistory!: () => void;
    vi.mocked(backend.history).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finishHistory = () => resolve([]);
        })
    );
    bootstrap();
    await vi.waitFor(() => expect(backend.history).toHaveBeenCalledOnce());
    mountEditor.mock.calls[0][1].onChange('explicit save while loading history');
    try {
      await vi.waitFor(() =>
        expect(host.querySelector<HTMLButtonElement>('[data-action="run"]')?.disabled).toBe(false)
      );
      host
        .querySelector<HTMLElement>('.ao-workbench')!
        .dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));
      await vi.waitFor(() => expect(backend.save).toHaveBeenCalledOnce());
      await vi.waitFor(() =>
        expect(compiler.compile.mock.calls.at(-1)?.[0].files['src/main.ts']).toBe('explicit save while loading history')
      );
    } finally {
      finishHistory();
    }
    await handle.ready;
    expect(handle.session.state.dirty).toBe(false);
    expect(compiler.compile.mock.calls.at(-1)?.[0].files['src/main.ts']).toBe('explicit save while loading history');
  });
  it('自托管资源目录支持不带末尾斜杠，并加载官方Dockview和Codicons样式', async () => {
    const { host, handle } = fixture(true, '/custom-workbench-assets');
    await handle.ready;
    expect(host.querySelector<HTMLLinkElement>('[data-workbench-styles=dockview]')?.href).toBe(
      'http://localhost:3000/custom-workbench-assets/styles/dockview.css'
    );
    expect(host.querySelector<HTMLLinkElement>('[data-workbench-styles=codicon]')?.href).toBe(
      'http://localhost:3000/custom-workbench-assets/styles/codicon.css'
    );
    expect(host.querySelector('.codicon.codicon-files')).not.toBeNull();
    expect(host.querySelector('.dv-dockview')).not.toBeNull();
  });

  it('编辑器聚焦不渲染描边，与 vscode.dev 一致', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    expect(host.querySelector('.ao-workbench > style')?.textContent).toContain(
      '.ao-workbench .wb-editor-host .cm-editor.cm-focused{outline:none}'
    );
  });

  it('提供三端共用的编辑区、预览、面板和状态栏，释放时销毁资源', async () => {
    const { host, handle, backend, compiler, mountEditor, disposeEditor } = fixture();
    await handle.ready;
    for (const label of ['活动栏', '资源管理器', '工作区布局', '项目预览', '底部面板', '状态栏'])
      expect(host.querySelector(`[aria-label="${label}"]`)).not.toBeNull();
    expect(mountEditor).toHaveBeenCalled();
    handle.dispose();
    expect(disposeEditor).toHaveBeenCalled();
    expect(backend.dispose).toHaveBeenCalled();
    expect(compiler.dispose).toHaveBeenCalled();
    expect(host.childElementCount).toBe(0);
  });

  it('折叠侧栏与面板保留缓冲，文件切换保留独立内容', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'unsaved');
    (host.querySelector('[aria-label="切换资源管理器"]') as HTMLButtonElement).click();
    expect(host.querySelector('[data-action=explorer]')?.getAttribute('aria-pressed')).toBe('false');
    (host.querySelector('[aria-label="切换面板"]') as HTMLButtonElement).click();
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved');
    handle.session.select('src/label.ts');
    handle.session.select('src/main.ts');
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved');
    handle.dispose();
  });

  it('重置布局会重新显示侧栏并同步活动栏选择状态', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await click(host, '[data-action="explorer"]');
    expect(host.querySelector('[data-action="explorer"]')?.getAttribute('aria-pressed')).toBe('false');
    await click(host, '[data-action="reset-layout"]');
    await vi.waitFor(() =>
      expect(host.querySelector('[data-action="explorer"]')?.getAttribute('aria-pressed')).toBe('true')
    );
  });

  it('切换项目时重建同名文件编辑器，撤销历史不会串到另一个项目', async () => {
    const { handle, backend, mountEditor, disposeEditor } = fixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'old project');
    await handle.session.save();
    vi.mocked(backend.open).mockResolvedValueOnce({
      projectId: 'second',
      revision: '1',
      files: { 'src/main.ts': 'new project' }
    });
    await handle.session.open('second');
    expect(disposeEditor).toHaveBeenCalledOnce();
    expect(mountEditor).toHaveBeenCalledTimes(2);
    expect(mountEditor.mock.calls[1][1].value).toBe('new project');
    expect(handle.session.state.projectId).toBe('second');
  });

  it('编辑回调、快捷保存和运行使用当前文件，Git视图支持暂存与提交', async () => {
    const { host, handle, backend, compiler, mountEditor } = fixture();
    await handle.ready;
    const editor = mountEditor.mock.calls[0][1];
    editor.onChange('console.log(2)');
    editor.onCursor(4, 7);
    expect(host.querySelector('[data-slot="cursor"]')?.textContent).toContain('行 4，列 7');
    host
      .querySelector('.ao-workbench')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true }));
    await vi.waitFor(() => expect(backend.save).toHaveBeenCalled());
    expect(handle.session.state.dirty).toBe(false);
    await click(host, '[data-action="rerun-preview"]');
    await vi.waitFor(() => expect(compiler.compile.mock.calls.at(-1)?.[0].files['src/main.ts']).toBe('console.log(2)'));
    await vi.waitFor(() => expect(host.querySelector('.wb-preview-content iframe')).not.toBeNull());
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: ' ', worktree: 'M' }]
    });
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-scm-change')).not.toBeNull());
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: 'M', worktree: ' ' }]
    });
    await click(host, '[data-scm-group="working"] [data-scm-action="stage"]');
    await vi.waitFor(() => expect(backend.stage).toHaveBeenCalledWith('one', ['src/main.ts']));
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-scm-action="stage-all"]')?.disabled).toBe(true)
    );
    const input = messageInput(host, 'tested change');
    await click(host, '[data-scm-action="commit"]');
    await vi.waitFor(() => expect(backend.commit).toHaveBeenCalledWith('one', 'tested change'));
    await vi.waitFor(() => expect(input.value).toBe(''));
    handle.dispose();
  });

  it('新建文件夹在树内输入行创建目录占位文件并展开文件夹', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await click(host, '[data-action="new-folder"]');
    await inlineInput(host, 'assets');
    await vi.waitFor(() => expect(handle.session.state.files['assets/.gitkeep']).toBe(''));
    expect(handle.session.state.dirty).toBe(true);
    const folderRow = host.querySelector<HTMLElement>('button[data-tree-path="assets"].wb-folder');
    expect(folderRow).not.toBeNull();
    expect(folderRow?.getAttribute('aria-expanded')).toBe('true');
    handle.dispose();
  });

  it.each(['隐藏视图', '移动到底部面板'])('%s后新建文件会显示原视图并聚焦输入行', async operation => {
    const { host, handle } = fixture();
    await handle.ready;
    const body = host.querySelector<HTMLElement>('[data-workbench-view="workspace"]')!;
    host
      .querySelector<HTMLElement>('[data-tree-section="workspace"]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    [...host.querySelectorAll<HTMLButtonElement>('.wb-context-menu button')]
      .find(button => button.textContent === operation)!
      .click();
    if (operation === '移动到底部面板') {
      await vi.waitFor(() => expect(host.querySelector('.wb-dock-tab[data-panel="workspace"]')).not.toBeNull());
      await click(host, '.wb-title-actions [data-action="panel"]');
    }
    await vi.waitFor(() => expect(body.closest('[data-view-parking]')).not.toBeNull());
    host
      .querySelector<HTMLElement>('[data-slot="files"]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    await click(host, '.wb-context-menu [data-menu-id="new-file"]');
    await vi.waitFor(() => expect(body.closest('[data-view-parking]')).toBeNull());
    if (operation === '隐藏视图') expect(body.closest('[data-slot="files"]')).not.toBeNull();
    else expect(host.querySelector('.wb-dock-tab[data-panel="workspace"]')).not.toBeNull();
    const input = body.querySelector<HTMLInputElement>('input[aria-label="新建文件"]');
    expect(input).not.toBeNull();
    await vi.waitFor(() => expect(document.activeElement).toBe(input));
    await inlineInput(host, 'visible.ts');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('visible.ts'));
    handle.dispose();
  });

  it('新建文件与重命名使用树内输入行，删除先取消再明确确认', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    await click(host, '[data-action="new-file"]');
    await inlineInput(host, 'src/created.ts');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/created.ts'));
    expect(handle.session.state.dirty).toBe(true);
    await clickTitleMenu(host, 'save');
    await vi.waitFor(() => expect(handle.session.state.dirty).toBe(false));
    await openTreeMenu(host, 'src/created.ts');
    await click(host, '.wb-context-menu [data-menu-id="rename"]');
    await inlineInput(host, 'renamed.ts');
    await vi.waitFor(() => expect(backend.rename).toHaveBeenCalledWith('one', 'src/created.ts', 'src/renamed.ts'));
    await vi.waitFor(() => expect(handle.session.state.files['src/renamed.ts']).toBeDefined());
    handle.session.select('src/renamed.ts');
    await openTreeMenu(host, 'src/renamed.ts');
    await click(host, '.wb-context-menu [data-menu-id="delete"]');
    await confirmAction(host, false);
    expect(backend.remove).not.toHaveBeenCalled();
    await openTreeMenu(host, 'src/renamed.ts');
    await click(host, '.wb-context-menu [data-menu-id="delete"]');
    await confirmAction(host, true);
    await vi.waitFor(() => expect(backend.remove).toHaveBeenCalledWith('one', 'src/renamed.ts'));
    await click(host, '[data-action="new-file"]');
    await inlineInput(host, null);
    expect(handle.session.state.dirty).toBe(false);
    handle.dispose();
  });

  it('F2 打开树内重命名输入，Esc 取消不写入，Enter 提交新路径', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    treeRow(host, 'src/main.ts').click();
    tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true, cancelable: true }));
    await inlineInput(host, null);
    expect(backend.rename).not.toHaveBeenCalled();
    tree.dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true, cancelable: true }));
    await inlineInput(host, 'moved.ts');
    await vi.waitFor(() => expect(backend.rename).toHaveBeenCalledWith('one', 'src/main.ts', 'src/moved.ts'));
    handle.dispose();
  });

  const workspaceRow = (host: HTMLElement): HTMLButtonElement => {
    const row = host.querySelector<HTMLButtonElement>('[data-tree-section="workspace"]');
    if (!row) throw new Error('项目根节点缺失');
    return row;
  };

  const renameProject = async (host: HTMLElement): Promise<HTMLInputElement> => {
    workspaceRow(host).dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 100, clientY: 100 })
    );
    await click(host, '.wb-context-menu [data-menu-id="rename"]');
    return vi.waitFor(() => {
      const input = host.querySelector<HTMLInputElement>('[aria-label="重命名项目"]');
      if (!input) throw new Error('项目重命名输入缺失');
      return input;
    });
  };

  it('项目重命名：根节点右键保存名称，同步标题和最近项目，并保留源码草稿', async () => {
    const { host, handle, catalog, backend } = fixture();
    await handle.ready;
    handle.session.edit('src/main.ts', '未保存的源码');
    catalog.put.mockClear();
    const input = await renameProject(host);
    expect(input.value).toBe('本地项目');
    expect(input.closest('.wb-tree-section-row')).not.toBeNull();
    await inlineInput(host, '  我的项目 v2.0  ');
    await vi.waitFor(() =>
      expect(catalog.put).toHaveBeenCalledWith(
        expect.objectContaining({
          id: 'one',
          name: '我的项目 v2.0',
          template: 'vanilla',
          entry: 'src/main.ts'
        })
      )
    );
    await vi.waitFor(() => expect(workspaceRow(host).textContent).toContain('我的项目 v2.0'));
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe('我的项目 v2.0');
    expect(document.title).toContain('我的项目 v2.0');
    expect(handle.session.state.projectId).toBe('one');
    expect(handle.session.state.files['src/main.ts']).toBe('未保存的源码');
    expect(handle.session.state.dirty).toBe(true);
    expect(backend.rename).not.toHaveBeenCalled();
    expect(backend.save).not.toHaveBeenCalled();
    const menu = await openWorkspaceMenu(host);
    expect(menuItem(menu, 'project:one').textContent).toContain('我的项目 v2.0');
    menuItem(menu, 'open-recent').click();
    await vi.waitFor(() =>
      expect(host.querySelector('.wb-quick-input [role="option"]')?.textContent).toContain('我的项目 v2.0')
    );
  });

  it('项目重命名：根节点 F2 全选含点号的名称，Esc 和原名不落库', async () => {
    const { host, handle, catalog, backend } = fixture();
    await handle.ready;
    await renameProject(host);
    await inlineInput(host, '项目 v1.0');
    await vi.waitFor(() => expect(workspaceRow(host).textContent).toContain('项目 v1.0'));
    catalog.put.mockClear();
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-action="workspace"]')?.disabled).toBe(false)
    );
    workspaceRow(host).focus();
    workspaceRow(host).dispatchEvent(new KeyboardEvent('keydown', { key: 'F2', bubbles: true, cancelable: true }));
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLInputElement>('[aria-label="重命名项目"]')?.selectionEnd).toBe(7)
    );
    await inlineInput(host, null);
    expect(document.activeElement).toBe(workspaceRow(host));
    await renameProject(host);
    await inlineInput(host, '项目 v1.0');
    expect(catalog.put).not.toHaveBeenCalled();
    expect(backend.rename).not.toHaveBeenCalled();
  });

  it('项目重命名：空名称保留输入并提示，失焦取消，合法名称失焦提交一次', async () => {
    const { host, handle, catalog } = fixture();
    await handle.ready;
    catalog.put.mockClear();
    const input = await renameProject(host);
    input.value = '   ';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(input.getAttribute('aria-invalid')).toBe('true');
    expect(host.querySelector('.wb-input-validation')?.textContent).toBe('必须提供项目名称。');
    expect(catalog.put).not.toHaveBeenCalled();
    input.dispatchEvent(new Event('blur'));
    expect(host.querySelector('.wb-inline-input')).toBeNull();
    expect(workspaceRow(host).textContent).toContain('本地项目');
    const next = await renameProject(host);
    next.value = '失焦保存';
    next.dispatchEvent(new Event('blur'));
    next.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
    await vi.waitFor(() => expect(workspaceRow(host).textContent).toContain('失焦保存'));
    expect(catalog.put).toHaveBeenCalledOnce();
  });

  it('项目重命名：落库失败保留原名并显示错误，可再次重命名', async () => {
    const { host, handle, catalog } = fixture();
    await handle.ready;
    catalog.put.mockClear();
    catalog.put.mockRejectedValueOnce(new Error('项目目录写入失败'));
    await renameProject(host);
    await inlineInput(host, '不能保存的名称');
    await vi.waitFor(() =>
      expect(host.querySelector('[data-log="problems"]')?.textContent).toContain('项目目录写入失败')
    );
    expect(workspaceRow(host).textContent).toContain('本地项目');
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe('本地项目');
    await renameProject(host);
    await inlineInput(host, '重新保存的名称');
    await vi.waitFor(() => expect(workspaceRow(host).textContent).toContain('重新保存的名称'));
  });

  it('项目重命名：根节点折叠和输入期间文件变化不丢失名称输入，空白区不显示重命名', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    workspaceRow(host).click();
    const input = await renameProject(host);
    input.value = '输入中的名称';
    handle.session.edit('src/main.ts', '并行编辑');
    expect(host.querySelector('[aria-label="重命名项目"]')).toBe(input);
    await inlineInput(host, '新的根节点');
    await vi.waitFor(() => expect(workspaceRow(host).textContent).toContain('新的根节点'));
    expect(workspaceRow(host).getAttribute('aria-expanded')).toBe('false');
    host
      .querySelector('[data-slot="files"]')
      ?.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    expect(host.querySelector('.wb-context-menu [data-menu-id="rename"]')).toBeNull();
  });

  const dragFiles = {
    'src/main.ts': 'console.log(1)',
    'src/lib/util.ts': 'export const x = 1;',
    'docs/readme.md': 'readme'
  };

  it('文件行拖到文件夹行上：整行高亮，放下后移动并展开目标文件夹', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    const fileRow = treeRow(host, 'src/main.ts');
    expect(fileRow.draggable).toBe(true);
    const folderRow = treeRow(host, 'docs');
    fileRow.dispatchEvent(drag('dragstart').event);
    expect(host.querySelector('.ao-workbench')?.classList.contains('wb-dragging')).toBe(true);
    const over = drag('dragover');
    folderRow.dispatchEvent(over.event);
    expect(over.transfer.dropEffect).toBe('move');
    expect(folderRow.classList.contains('wb-drop-into')).toBe(true);
    folderRow.dispatchEvent(drag('drop').event);
    expect(host.querySelector('.wb-drop-into')).toBeNull();
    await vi.waitFor(() => expect(backend.move).toHaveBeenCalledWith('one', 'src/main.ts', 'docs/main.ts'));
    await vi.waitFor(() => expect(handle.session.state.files['docs/main.ts']).toBe('console.log(1)'));
    expect(handle.session.state.files['src/main.ts']).toBeUndefined();
    expect(treeRow(host, 'docs').getAttribute('aria-expanded')).toBe('true');
    expect(host.querySelector('.ao-workbench')?.classList.contains('wb-dragging')).toBe(false);
    handle.dispose();
  });

  it('文件行拖到文件行上：移入目标文件的父目录', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await vi.waitFor(() => expect(treeRow(host, 'docs/readme.md')).not.toBeNull());
    treeRow(host, 'src/main.ts').dispatchEvent(drag('dragstart').event);
    const target = treeRow(host, 'docs/readme.md');
    target.dispatchEvent(drag('dragover').event);
    expect(target.classList.contains('wb-drop-into')).toBe(true);
    target.dispatchEvent(drag('drop').event);
    await vi.waitFor(() => expect(backend.move).toHaveBeenCalledWith('one', 'src/main.ts', 'docs/main.ts'));
    handle.dispose();
  });

  it('拖到树空白区放下：移入根目录，反馈落在最后一行', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await vi.waitFor(() => expect(treeRow(host, 'docs/readme.md')).not.toBeNull());
    treeRow(host, 'docs/readme.md').dispatchEvent(drag('dragstart').event);
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    tree.dispatchEvent(drag('dragover').event);
    expect(treeRow(host, 'src/main.ts').classList.contains('wb-drop-into')).toBe(true);
    tree.dispatchEvent(drag('drop').event);
    await vi.waitFor(() => expect(backend.move).toHaveBeenCalledWith('one', 'docs/readme.md', 'readme.md'));
    await vi.waitFor(() => expect(handle.session.state.files['readme.md']).toBe('readme'));
    handle.dispose();
  });

  it('无效落点不给高亮也不移动：自身、后代行与同目录文件', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await vi.waitFor(() => expect(treeRow(host, 'docs/readme.md')).not.toBeNull());
    const invalidTargets: [string, string][] = [
      ['src/main.ts', 'src/main.ts'],
      ['src', 'src/main.ts'],
      ['src', 'src/lib'],
      ['src/lib/util.ts', 'src/lib']
    ];
    for (const [from, onto] of invalidTargets) {
      treeRow(host, from).dispatchEvent(drag('dragstart').event);
      const over = drag('dragover');
      treeRow(host, onto).dispatchEvent(over.event);
      expect(over.transfer.dropEffect).toBe('none');
      expect(host.querySelector('.wb-drop-into')).toBeNull();
      treeRow(host, onto).dispatchEvent(drag('drop').event);
    }
    expect(backend.move).not.toHaveBeenCalled();
    handle.dispose();
  });

  it('从打开的编辑器行拖出文件同样生效', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await showOpenEditors(host);
    await vi.waitFor(() => expect(host.querySelector('.wb-editor-open')).not.toBeNull());
    const editorRow = host.querySelector<HTMLButtonElement>('button[data-tree-path="editor:src/main.ts"]');
    if (!editorRow) throw new Error('打开的编辑器行缺失');
    editorRow.dispatchEvent(drag('dragstart').event);
    treeRow(host, 'docs').dispatchEvent(drag('dragover').event);
    treeRow(host, 'docs').dispatchEvent(drag('drop').event);
    await vi.waitFor(() => expect(backend.move).toHaveBeenCalledWith('one', 'src/main.ts', 'docs/main.ts'));
    handle.dispose();
  });

  it('拖放悬停在折叠文件夹上一秒后自动展开', async () => {
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [], dragFiles);
    await handle.ready;
    await vi.waitFor(() => expect(treeRow(host, 'docs/readme.md')).not.toBeNull());
    treeRow(host, 'src').click();
    expect(treeRow(host, 'src').getAttribute('aria-expanded')).toBe('false');
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      treeRow(host, 'docs/readme.md').dispatchEvent(drag('dragstart').event);
      treeRow(host, 'src').dispatchEvent(drag('dragover').event);
      vi.advanceTimersByTime(999);
      expect(treeRow(host, 'src').getAttribute('aria-expanded')).toBe('false');
      vi.advanceTimersByTime(1);
      expect(treeRow(host, 'src').getAttribute('aria-expanded')).toBe('true');
      treeRow(host, 'docs/readme.md').dispatchEvent(drag('dragend').event);
    } finally {
      vi.useRealTimers();
    }
    handle.dispose();
  });

  it('资源管理器支持方向键导航：上下移动并打开文件，到达边界时停留', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await showOpenEditors(host);
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    const press = (key: string): void => {
      tree
        .querySelector<HTMLElement>('[data-tree-section],[data-tree-path]')
        ?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
    };
    const rows = (): HTMLElement[] => [
      ...tree.querySelectorAll<HTMLElement>('button[data-tree-path],button[data-tree-section]')
    ];
    press('Home');
    expect(rows()[0].dataset['treeSection']).toBe('open-editors');
    press('ArrowDown');
    expect(rows()[1].dataset['treePath']).toBe('editor:src/main.ts');
    press('ArrowDown');
    expect(rows()[2].dataset['treeSection']).toBe('workspace');
    press('ArrowDown');
    expect(rows()[3].dataset['treePath']).toBe('src');
    press('ArrowDown');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    press('ArrowDown');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    press('ArrowDown');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    press('ArrowUp');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    handle.dispose();
  });

  it('节头支持点击与方向键折叠展开，打开的编辑器行可切换与关闭', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await showOpenEditors(host);
    await vi.waitFor(() => expect(handle.session.state.tabs).toContain('src/main.ts'));
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    const section = (key: string): HTMLElement | null =>
      tree.querySelector<HTMLElement>(`button[data-tree-section="${key}"]`);
    expect(section('open-editors')?.textContent).toContain('打开的编辑器');
    expect(section('workspace')?.textContent).toContain('本地项目');
    section('workspace')?.click();
    await vi.waitFor(() => expect(tree.querySelector('button[data-tree-path="src"]')).toBeNull());
    expect(section('workspace')?.getAttribute('aria-expanded')).toBe('false');
    section('workspace')?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(tree.querySelector('button[data-tree-path="src"]')).not.toBeNull());
    // 打开第二个文件后出现对应编辑器行，点击切换活动文件，关闭按钮收起标签
    tree.querySelector<HTMLElement>('button[data-tree-path="src/label.ts"]')?.click();
    await vi.waitFor(() => expect(handle.session.state.tabs).toContain('src/label.ts'));
    const open = tree.querySelector<HTMLElement>('button[data-tree-path="editor:src/label.ts"]');
    expect(open).not.toBeNull();
    handle.session.select('src/main.ts');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    open?.click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    open?.parentElement?.querySelector<HTMLElement>('.wb-editor-row-close')?.click();
    await vi.waitFor(() => expect(handle.session.state.tabs).not.toContain('src/label.ts'));
    // 悬停动作关闭全部编辑器，节随之消失
    tree.querySelector<HTMLElement>('[data-action="close-all-editors"]')?.click();
    await vi.waitFor(() => expect(handle.session.state.tabs).toHaveLength(0));
    expect(tree.querySelector('button[data-tree-section="open-editors"]')).toBeNull();
    handle.dispose();
  });

  it('文件夹视图移到底部后仍能导航、重命名与持久化，再从标签菜单放回', async () => {
    const { host, handle, catalog } = fixture();
    await handle.ready;
    const body = host.querySelector<HTMLElement>('[data-workbench-view="workspace"]')!;
    const header = host.querySelector<HTMLElement>('[data-tree-section="workspace"]')!;
    header.click();
    host
      .querySelector<HTMLElement>('[data-tree-section="workspace"]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    const move = [...host.querySelectorAll<HTMLButtonElement>('.wb-context-menu button')].find(
      button => button.textContent === '移动到底部面板'
    )!;
    move.click();
    await vi.waitFor(() =>
      expect(host.querySelector('[data-slot="files"] [data-workbench-view="workspace"]')).toBeNull()
    );
    expect(body.querySelector('[data-tree-path="src/main.ts"]')).not.toBeNull();
    treeRow(host, 'src/label.ts').click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    treeRow(host, 'src/label.ts').dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'ArrowUp',
        bubbles: true,
        cancelable: true
      })
    );
    await openTreeMenu(host, 'src/main.ts');
    await click(host, '.wb-context-menu [data-menu-id="rename"]');
    expect(body.querySelector('input[aria-label="重命名文件"]')).not.toBeNull();
    body.querySelector('input')!.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true
      })
    );
    await vi.waitFor(() => expect(catalog.putLayout).toHaveBeenCalled());
    const saved = catalog.putLayout.mock.calls.at(-1)?.[1];
    expect(saved).toMatchObject({ viewLayout: { views: { workspace: { detached: true, expanded: false } } } });
    const tab = host.querySelector<HTMLElement>('.wb-dock-tab[data-panel="workspace"]')!;
    tab.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    const back = [...host.querySelectorAll<HTMLButtonElement>('.wb-context-menu button')].find(
      button => button.textContent === '移动到资源管理器'
    )!;
    back.click();
    expect(body.closest('[data-slot="files"]')).not.toBeNull();
    expect(host.querySelector('[data-tree-section="workspace"]')?.getAttribute('aria-expanded')).toBe('false');
  });

  it('创建新项目恢复默认侧栏归属，原项目的移出布局仍被保存', async () => {
    const { host, handle, catalog } = fixture();
    await handle.ready;
    host
      .querySelector<HTMLElement>('[data-tree-section="workspace"]')!
      .dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
    [...host.querySelectorAll<HTMLButtonElement>('.wb-context-menu button')]
      .find(button => button.textContent === '移动到底部面板')!
      .click();
    await vi.waitFor(() => expect(host.querySelector('.wb-dock-tab[data-panel="workspace"]')).not.toBeNull());
    await clickTitleMenu(host, 'new-project');
    await createProject(host, '独立布局', 'vanilla');
    await vi.waitFor(() => expect(host.querySelector('.wb-dock-tab[data-panel="workspace"]')).toBeNull());
    expect(host.querySelector('[data-slot="files"] [data-workbench-view="workspace"]')).not.toBeNull();
    await vi.waitFor(() =>
      expect(catalog.putLayout).toHaveBeenCalledWith(
        'one',
        expect.objectContaining({
          viewLayout: expect.objectContaining({
            views: expect.objectContaining({
              workspace: expect.objectContaining({ detached: true })
            })
          })
        })
      )
    );
  });

  it('活动栏切换视图更换标题与标题动作组，更多菜单按视图提供条目', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await click(host, '[data-action="git"]');
    expect(host.querySelector('[data-slot="side-title"]')?.textContent).toBe('源代码管理');
    expect((host.querySelector('.wb-side-actions[data-view="git"]') as HTMLElement).hidden).toBe(false);
    expect((host.querySelector('.wb-side-actions[data-view="explorer"]') as HTMLElement).hidden).toBe(true);
    await click(host, '[data-action="more-actions"]');
    const scmMenu = host.querySelector<HTMLElement>('.wb-context-menu');
    if (!scmMenu) throw new Error('源代码管理菜单缺失');
    expect([...scmMenu.querySelectorAll<HTMLElement>('button')].map(item => item.dataset['menuId'])).toEqual(
      expect.arrayContaining([
        'scm-stage-all',
        'scm-unstage-all',
        'scm-discard-all',
        'scm-refresh',
        'scm-collapse-all',
        'always-show-actions'
      ])
    );
    for (const [id, checked] of [
      ['scm-view-list', 'true'],
      ['scm-view-tree', 'false'],
      ['scm-sort-path', 'true'],
      ['scm-sort-name', 'false'],
      ['scm-sort-status', 'false']
    ]) {
      const item = menuItem(scmMenu, id);
      expect(item.getAttribute('role')).toBe('menuitemcheckbox');
      expect(item.getAttribute('aria-checked')).toBe(checked);
    }
    host
      .querySelector<HTMLElement>('.wb-context-menu [data-menu-id="always-show-actions"]')
      ?.dispatchEvent(new Event('click', { bubbles: true }));
    await vi.waitFor(() => expect(host.querySelector('.wb-scm-show-actions')).not.toBeNull());
    await click(host, '[data-action="explorer"]');
    expect(host.querySelector('[data-slot="side-title"]')?.textContent).toBe('资源管理器');
    await click(host, '[data-action="more-actions"]');
    expect([...host.querySelectorAll<HTMLElement>('.wb-context-menu button')].map(item => item.textContent)).toEqual([
      '打开的编辑器',
      '文件夹',
      '重置视图位置'
    ]);
    handle.dispose();
  });

  it('折叠资源管理器中的文件夹收起全部目录', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    expect(tree.querySelector('button[data-tree-path="src"]')?.getAttribute('aria-expanded')).toBe('true');
    await click(host, '[data-action="collapse-tree"]');
    await vi.waitFor(() =>
      expect(tree.querySelector('button[data-tree-path="src"]')?.getAttribute('aria-expanded')).toBe('false')
    );
    handle.dispose();
  });

  it('方向键左右与 Enter 折叠展开目录', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    const folder = () => tree.querySelector<HTMLElement>('button[data-tree-path="src"]');
    folder()?.click();
    await vi.waitFor(() => expect(folder()?.getAttribute('aria-expanded')).toBe('false'));
    folder()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(folder()?.getAttribute('aria-expanded')).toBe('true'));
    folder()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(folder()?.getAttribute('aria-expanded')).toBe('false'));
    folder()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(folder()?.getAttribute('aria-expanded')).toBe('true'));
  });

  it('文件行 Delete 弹出删除确认，右键菜单支持重命名与删除入口', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    const row = () => tree.querySelector<HTMLElement>('button[data-tree-path="src/main.ts"]');
    row()?.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 200, clientY: 200 })
    );
    await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
    const items = () =>
      [...host.querySelectorAll<HTMLElement>('.wb-context-menu .wb-menu-label')].map(item => item.textContent);
    expect(items()).toEqual(['复制路径', '复制相对路径', '重命名...', '删除']);
    host
      .querySelector<HTMLElement>('.wb-context-menu')
      ?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).toBeNull());
    row()?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
    await confirmAction(host, true);
    await vi.waitFor(() => expect(backend.remove).toHaveBeenCalledWith('one', 'src/main.ts'));
  });

  it('文件树显示 Git 状态字母：暂存优先，未跟踪显示 U', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [
        { path: 'src/main.ts', index: 'M', worktree: ' ' },
        { path: 'src/label.ts', index: '?', worktree: '?' }
      ]
    });
    await click(host, '[data-action="git"]');
    await click(host, '[data-action="explorer"]');
    const rows = [...host.querySelectorAll<HTMLElement>('[data-slot="files"] [data-tree-path]')];
    const status = (path: string) =>
      rows.find(row => row.dataset['treePath'] === path)?.querySelector<HTMLElement>('.wb-file-status');
    await vi.waitFor(() => expect(status('src/main.ts')?.textContent).toBe('M'));
    expect(status('src/main.ts')?.dataset['status']).toBe('M');
    expect(status('src/label.ts')?.textContent).toBe('U');
    expect(status('src/label.ts')?.dataset['status']).toBe('U');
    handle.dispose();
  });

  it('打开项目恢复上次的标签与活动文件，切换后持久化会话状态', async () => {
    const { handle, catalog } = fixture();
    vi.mocked(catalog.getState).mockResolvedValue({
      tabs: ['src/label.ts', 'src/main.ts'],
      activePath: 'src/label.ts'
    });
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    expect(handle.session.state.tabs).toEqual(['src/label.ts', 'src/main.ts']);
    expect(catalog.putState).not.toHaveBeenCalled();
    handle.session.select('src/main.ts');
    await vi.waitFor(() =>
      expect(catalog.putState).toHaveBeenCalledWith('one', {
        tabs: ['src/label.ts', 'src/main.ts'],
        activePath: 'src/main.ts'
      })
    );
    expect(catalog.putState).toHaveBeenCalledTimes(1);
    handle.dispose();
  });

  it('编译失败的问题条目可点击并跳转到文件行', async () => {
    const { host, handle, compiler, editorHandle } = fixture();
    await handle.ready;
    vi.mocked(compiler.compile).mockRejectedValueOnce(
      new CompilationError('Build failed', [{ file: 'src/main.ts', line: 3, column: 7, message: 'Unexpected "const"' }])
    );
    handle.session.edit('src/main.ts', 'broken');
    await clickTitleMenu(host, 'save');
    await vi.waitFor(() => expect(host.querySelector('.wb-log-problem')).not.toBeNull());
    const problem = host.querySelector<HTMLButtonElement>('.wb-log-problem');
    expect(problem?.textContent).toContain('src/main.ts:3:7');
    problem?.click();
    await vi.waitFor(() => expect(editorHandle.runCommand).toHaveBeenCalledWith('gotoLineAt', 3));
    await vi.waitFor(() =>
      expect(editorHandle.setDiagnostics).toHaveBeenCalledWith([{ line: 3, column: 7, message: 'Unexpected "const"' }])
    );
    handle.session.edit('src/main.ts', 'fixed');
    await clickTitleMenu(host, 'save');
    await vi.waitFor(() => expect(editorHandle.setDiagnostics).toHaveBeenCalledWith([]));
    handle.dispose();
  });

  it('状态栏显示人类可读语言名，文档标题跟随文件与项目', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(host.querySelector('[data-slot="language"]')?.textContent).toBe('TypeScript'));
    expect(host.ownerDocument.title).toContain('main.ts');
    expect(host.ownerDocument.title).toContain('本地项目');
    handle.dispose();
  });

  it('SCM 视图的刷新按钮重新读取 Git 状态', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(backend.status).toHaveBeenCalled());
    const before = vi.mocked(backend.status).mock.calls.length;
    await click(host, '[data-action="refresh-tree"]');
    await vi.waitFor(() => expect(vi.mocked(backend.status).mock.calls.length).toBeGreaterThan(before));
    handle.dispose();
  });

  it('SCM 文件右键菜单通过宿主打开差异、打开文件和暂存更改', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/label.ts', index: ' ', worktree: 'M' }]
    });
    await click(host, '[data-action="git"]');
    const openMenu = async (): Promise<HTMLElement> => {
      const file = await vi.waitFor(() => {
        const row = host.querySelector<HTMLElement>('[data-scm-path="src/label.ts"]');
        if (!row) throw new Error('源代码管理文件行缺失');
        return row;
      });
      file.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 80, clientY: 120 }));
      const menu = host.querySelector<HTMLElement>('.wb-context-menu');
      if (!menu) throw new Error('源代码管理文件菜单缺失');
      return menu;
    };
    const choose = async (label: string): Promise<void> => {
      const menu = await openMenu();
      const item = [...menu.querySelectorAll<HTMLButtonElement>('button')].find(button => button.textContent === label);
      if (!item) throw new Error(`源代码管理操作缺失：${label}`);
      expect(item.disabled).toBe(false);
      item.click();
    };
    await choose('打开更改');
    await vi.waitFor(() => expect(backend.readDiff).toHaveBeenCalledWith('one', 'src/label.ts', 'working'));
    await choose('打开文件 src/label.ts');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    await choose('暂存更改 src/label.ts');
    await vi.waitFor(() => expect(backend.stage).toHaveBeenCalledWith('one', ['src/label.ts']));
    handle.dispose();
  });

  it('同 basename 的多个标签用父目录消歧，与 VS Code 一致', async () => {
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [], {
      'src/main.ts': 'console.log(1)',
      'lib/main.ts': 'export const x = 1;'
    });
    await handle.ready;
    handle.session.select('lib/main.ts');
    await vi.waitFor(() =>
      expect([...host.querySelectorAll('.wb-dock-tab-title')].map(item => item.textContent)).toEqual(
        expect.arrayContaining(['src/main.ts', 'lib/main.ts'])
      )
    );
    handle.dispose();
  });

  it('问题面板无问题时显示空状态提示', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await vi.waitFor(() =>
      expect(host.querySelector('[data-log="problems"] .wb-panel-content')?.textContent).toContain('尚无问题')
    );
    handle.dispose();
  });

  it('状态栏点击：转到行、切 Git 视图、缩进选择器应用到编辑器', async () => {
    const { host, handle, editorHandle } = fixture();
    await handle.ready;
    await click(host, '[data-action="goto-line"]');
    await vi.waitFor(() => expect(editorHandle.runCommand).toHaveBeenCalledWith('gotoLine'));
    await click(host, '[data-action="show-scm"]');
    await vi.waitFor(() => expect((host.querySelector('[data-slot="git-view"]') as HTMLElement)?.hidden).toBe(false));
    await click(host, '[data-action="indent-picker"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
    const item = [...host.querySelectorAll<HTMLElement>('.wb-context-menu button')].find(button =>
      button.textContent?.includes('4 个空格')
    );
    item?.click();
    await vi.waitFor(() => expect(editorHandle.setIndentUnit).toHaveBeenCalledWith('    '));
    expect(host.querySelector('[data-slot="indent"]')?.textContent).toBe('空格: 4');
    handle.dispose();
  });

  it('提交消息随会话状态持久化并在重开时恢复', async () => {
    const { host, handle, catalog } = fixture();
    vi.mocked(catalog.getState).mockResolvedValue({
      tabs: ['src/main.ts'],
      activePath: 'src/main.ts',
      commitMessage: '上次的提交说明'
    });
    await handle.ready;
    await click(host, '[data-action="git"]');
    const message = host.querySelector<HTMLTextAreaElement>('.wb-scm-commit-form textarea');
    await vi.waitFor(() => expect(message?.value).toBe('上次的提交说明'));
    handle.dispose();
  });

  it('切换项目遇到未保存缓冲时询问保存或放弃，取消保持不变', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [
      { id: 'two', name: '第二个项目', template: 'vanilla' as const, entry: 'src/main.ts', updatedAt: 1 }
    ]);
    await handle.ready;
    handle.session.edit('src/main.ts', 'draft');
    const choose = async (label: string): Promise<void> => {
      await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
      const dialog = host.querySelector<HTMLDialogElement>('dialog');
      const button = [...(dialog?.querySelectorAll('button') ?? [])].find(item => item.textContent === label);
      if (!button) throw new Error(`缺少对话框按钮 ${label}`);
      button.click();
      await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
    };
    await switchProject(host, 'two');
    await choose('取消');
    expect(handle.session.state.projectId).toBe('one');
    expect(handle.session.state.dirty).toBe(true);
    await switchProject(host, 'two');
    await choose('放弃更改');
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('two'));
    expect(handle.session.state.dirty).toBe(false);
    handle.session.edit('src/main.ts', 'keep me');
    await switchProject(host, 'one');
    await choose('保存并切换');
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('one'));
    expect(backend.save).toHaveBeenCalled();
    handle.dispose();
  });

  it('树右键重命名作用于选中项而非活动编辑器', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    const tree = host.querySelector<HTMLElement>('[data-slot="files"]');
    if (!tree) throw new Error('文件树缺失');
    // 树内点击选中 src/label.ts（同时打开它），再把活动文件切回 main.ts
    tree.querySelector<HTMLElement>('button[data-tree-path="src/label.ts"]')?.click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    handle.session.select('src/main.ts');
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    await openTreeMenu(host, 'src/label.ts');
    await click(host, '.wb-context-menu [data-menu-id="rename"]');
    await inlineInput(host, 'moved.ts');
    await vi.waitFor(() => expect(backend.rename).toHaveBeenCalledWith('one', 'src/label.ts', 'src/moved.ts'));
    handle.dispose();
  });

  it('编辑器右键菜单提供格式化、转到行与命令面板', async () => {
    const { host, handle, editorHandle } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(host.querySelector('.wb-editor-host[data-editor-path]')).not.toBeNull());
    const editorHost = host.querySelector<HTMLElement>('.wb-editor-host');
    editorHost?.dispatchEvent(
      new MouseEvent('contextmenu', { bubbles: true, cancelable: true, clientX: 300, clientY: 200 })
    );
    await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
    const labels = [...host.querySelectorAll<HTMLElement>('.wb-context-menu button')].map(item => item.textContent);
    expect(labels).toEqual(['格式化文档', '转到行', '命令面板']);
    [...host.querySelectorAll<HTMLElement>('.wb-context-menu button')]
      .find(item => item.textContent === '转到行')
      ?.click();
    await vi.waitFor(() => expect(editorHandle.runCommand).toHaveBeenCalledWith('gotoLine'));
    handle.dispose();
  });

  it('⌘/Ctrl+Shift+F 打开搜索视图并聚焦输入，命中点击跳转到活动编辑器', async () => {
    const { host, handle, editorHandle } = fixture();
    await handle.ready;
    const modifier = /Mac|iPhone|iPad/.test(navigator.platform) ? { metaKey: true } : { ctrlKey: true };
    document.body.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'F',
        code: 'KeyF',
        keyCode: 70,
        bubbles: true,
        cancelable: true,
        shiftKey: true,
        ...modifier
      })
    );
    await vi.waitFor(() =>
      expect((host.querySelector('[data-slot="search-view"]') as HTMLElement)?.hidden).toBe(false)
    );
    expect(host.querySelector('[data-slot="side-title"]')?.textContent).toBe('搜索');
    const input = host.querySelector<HTMLInputElement>('.wb-search-input input')!;
    expect(host.ownerDocument.activeElement).toBe(input);
    input.value = 'log';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const rows = [...host.querySelectorAll<HTMLElement>('.wb-search-match')];
    expect(rows).toHaveLength(1);
    rows[0].click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    expect(editorHandle.runCommand).toHaveBeenCalledWith('gotoLineAt', 1);
    handle.dispose();
  });

  it('搜索视图点击组头替换文件，全部替换弹出确认后写入编辑缓冲', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await click(host, '[data-action="search"]');
    await vi.waitFor(() =>
      expect((host.querySelector('[data-slot="search-view"]') as HTMLElement)?.hidden).toBe(false)
    );
    const input = host.querySelector<HTMLInputElement>('.wb-search-input input')!;
    input.value = '1';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const replaceInput = host.querySelector<HTMLInputElement>('.wb-search-replace input')!;
    replaceInput.value = '9';
    replaceInput.dispatchEvent(new Event('input', { bubbles: true }));
    host.querySelector<HTMLButtonElement>('[data-search-replace-file]')!.click();
    await vi.waitFor(() => expect(handle.session.state.files['src/main.ts']).toBe('console.log(9)'));
    host.querySelector<HTMLButtonElement>('[data-search-replace-all]')!.click();
    await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
    const dialog = host.querySelector<HTMLDialogElement>('dialog')!;
    const confirm = [...dialog.querySelectorAll('button')].find(button => button.textContent === '替换全部');
    expect(confirm).toBeDefined();
    dialog.close();
    handle.dispose();
  });

  it('命令面板提供编辑器查找命令并路由到活动编辑器', async () => {
    const { host, handle, editorHandle } = fixture();
    await handle.ready;
    await click(host, '[data-action="commands"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-quick-input input')).not.toBeNull());
    const input = host.querySelector<HTMLInputElement>('.wb-quick-input input')!;
    input.value = '>查找';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    const item = [...host.querySelectorAll<HTMLElement>('.wb-quick-input-list button')].find(button =>
      button.textContent?.includes('编辑器: 查找')
    );
    expect(item).toBeDefined();
    item?.click();
    await vi.waitFor(() => expect(editorHandle.runCommand).toHaveBeenCalledWith('find'));
    handle.dispose();
  });

  it('控制台面板在无内容时显示空状态提示', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    expect(host.querySelector('[data-log="console"] .wb-panel-content')?.textContent).toContain('尚无控制台输出');
    handle.dispose();
  });

  it('恢复关闭的项目预览时等到显式打开才编译已保存快照', async () => {
    const original = fixture();
    await original.handle.ready;
    await click(original.host, 'button[aria-label="关闭 预览"]');
    await vi.waitFor(() => expect(original.catalog.putLayout).toHaveBeenCalled());
    const layout = original.catalog.putLayout.mock.lastCall![1];
    original.handle.dispose();

    const { host, handle, catalog, compiler, backend } = fixture();
    catalog.getLayout.mockResolvedValueOnce(layout);
    await handle.ready;
    expect(host.querySelector('[data-slot="dockview"] .wb-preview')).toBeNull();
    expect(compiler.compile).not.toHaveBeenCalled();
    handle.session.edit('src/main.ts', 'unsaved source');

    await click(host, '[data-action="preview"]');
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledTimes(1));
    expect(compiler.compile.mock.lastCall![0].files['src/main.ts']).toBe(files['src/main.ts']);
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved source');
    expect(backend.save).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(host.querySelector('.wb-preview-content iframe')).not.toBeNull());
  });

  it('Mod+S 只保存当前文件并从已保存快照更新预览，Save All 才保存其余缓冲', async () => {
    const { host, handle, backend, compiler } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    compiler.compile.mockClear();
    handle.session.edit('src/main.ts', 'saved main');
    handle.session.edit('src/label.ts', 'unsaved label');
    const root = host.querySelector<HTMLElement>('.ao-workbench')!;
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(backend.save).toHaveBeenCalledOnce());
    expect(vi.mocked(backend.save).mock.calls[0][1]).toEqual({
      'src/main.ts': 'saved main',
      'src/label.ts': files['src/label.ts']
    });
    expect(handle.session.state.files['src/label.ts']).toBe('unsaved label');
    expect(handle.session.isModified('src/label.ts')).toBe(true);
    await vi.waitFor(() =>
      expect(compiler.compile.mock.calls.at(-1)?.[0].files).toEqual({
        'src/main.ts': 'saved main',
        'src/label.ts': files['src/label.ts']
      })
    );
    root.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'S', ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true })
    );
    await vi.waitFor(() => expect(handle.session.state.dirty).toBe(false));
    expect(vi.mocked(backend.save).mock.calls.at(-1)?.[1]).toEqual({
      'src/main.ts': 'saved main',
      'src/label.ts': 'unsaved label'
    });
  });

  it('Shift+Alt+F 格式化当前文件：可撤销写入缓冲、标记未保存且不自动保存', async () => {
    const { host, handle, backend, mountEditor } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    vi.mocked(backend.save).mockClear();
    handle.session.edit('src/main.ts', 'const  x={a:1,}');
    const bridge = vi.mocked(mountEditor.mock.results[0].value);
    vi.mocked(bridge.replace).mockImplementation((value: string) => mountEditor.mock.calls[0][1].onChange(value));
    const editorHost = host.querySelector<HTMLElement>('[data-editor-path="src/main.ts"]')!;
    const event = new KeyboardEvent('keydown', {
      key: 'F',
      shiftKey: true,
      altKey: true,
      bubbles: true,
      cancelable: true
    });
    editorHost.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(bridge.replace).toHaveBeenCalledOnce());
    expect(handle.session.state.files['src/main.ts']).toBe('const x = { a: 1 };\n');
    expect(handle.session.isModified('src/main.ts')).toBe(true);
    expect(backend.save).not.toHaveBeenCalled();
  });

  it('格式已正确的文件重复执行不产生第二次写入', async () => {
    const { host, handle, mountEditor } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    handle.session.edit('src/main.ts', 'const  x={a:1,}');
    const bridge = vi.mocked(mountEditor.mock.results[0].value);
    vi.mocked(bridge.replace).mockImplementation((value: string) => mountEditor.mock.calls[0][1].onChange(value));
    const editorHost = host.querySelector<HTMLElement>('[data-editor-path="src/main.ts"]')!;
    const idle = host.querySelector<HTMLButtonElement>('[data-action="run"]')!;
    const format = () =>
      editorHost.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', shiftKey: true, altKey: true, bubbles: true }));
    format();
    await vi.waitFor(() => expect(bridge.replace).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(idle.disabled).toBe(false));
    format();
    await vi.waitFor(() => expect(idle.disabled).toBe(false));
    expect(bridge.replace).toHaveBeenCalledOnce();
    expect(handle.session.isModified('src/main.ts')).toBe(true);
  });

  it('没有格式化器的文件只给出输出提示，不修改缓冲', async () => {
    const { host, handle, mountEditor } = fixture();
    await handle.ready;
    handle.session.edit('logo.svg', '<svg></svg>');
    handle.session.select('logo.svg');
    await vi.waitFor(() => expect(host.querySelector('[data-editor-path="logo.svg"]')).not.toBeNull());
    const editorHost = host.querySelector<HTMLElement>('[data-editor-path="logo.svg"]')!;
    editorHost.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', shiftKey: true, altKey: true, bubbles: true }));
    const output = host.querySelector('[data-log="output"] .wb-panel-content')!;
    await vi.waitFor(() => expect(output.textContent).toContain('没有可用于 logo.svg 的格式化器'));
    expect(handle.session.state.files['logo.svg']).toBe('<svg></svg>');
    expect(vi.mocked(mountEditor.mock.results[1].value).replace).not.toHaveBeenCalled();
  });

  it('二进制文件拒绝格式化并给出输出提示', async () => {
    const binary: WorkbenchFiles = { 'src/main.bin': new Uint8Array([1, 2, 3]) };
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [], binary);
    await handle.ready;
    await vi.waitFor(() => expect(host.querySelector('[data-editor-path="src/main.bin"]')).not.toBeNull());
    const editorHost = host.querySelector<HTMLElement>('[data-editor-path="src/main.bin"]')!;
    editorHost.dispatchEvent(new KeyboardEvent('keydown', { key: 'F', shiftKey: true, altKey: true, bubbles: true }));
    const output = host.querySelector('[data-log="output"] .wb-panel-content')!;
    await vi.waitFor(() => expect(output.textContent).toContain('二进制文件无法格式化'));
    expect(handle.session.state.files['src/main.bin']).toEqual(new Uint8Array([1, 2, 3]));
  });

  it('保存不抢走编辑器激活状态，随后 Mod+W 关闭源码标签并保留预览', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'saved code');
    const root = host.querySelector<HTMLElement>('.ao-workbench')!;
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 's', ctrlKey: true, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(handle.session.isModified('src/main.ts')).toBe(false));
    await vi.waitFor(() => expect(host.querySelector<HTMLButtonElement>('[data-action="run"]')?.disabled).toBe(false));
    root.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', ctrlKey: true, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(handle.session.state.tabs).not.toContain('src/main.ts'));
    expect(host.querySelector('.wb-preview')).not.toBeNull();
    expect(host.querySelector('[data-dock-panel="preview"]')).not.toBeNull();
  });

  it('切换底部面板后，Mod+W 仍关闭实际拥有键盘焦点的源码文件', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    const content = document.createElement('div');
    content.setAttribute('contenteditable', 'true');
    content.tabIndex = 0;
    host.querySelector('[data-editor-path="src/main.ts"]')!.append(content);
    content.focus();
    await click(host, '[data-action="panel"]');
    await click(host, '[data-action="panel"]');
    await vi.waitFor(() => expect(host.querySelector<HTMLButtonElement>('[data-action="run"]')?.disabled).toBe(false));
    expect(document.activeElement).toBe(content);
    content.dispatchEvent(new KeyboardEvent('keydown', { key: 'w', ctrlKey: true, bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(handle.session.state.tabs).not.toContain('src/main.ts'));
    expect(host.querySelector('[data-dock-panel="preview"]')).not.toBeNull();
  });

  it('后台预览编译不会阻塞已保存文件的暂存动作', async () => {
    const { host, handle, backend, compiler } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    let finish!: (value: { js: string; css: string }) => void;
    compiler.compile.mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const calls = compiler.compile.mock.calls.length;
    handle.session.edit('src/main.ts', 'latest saved');
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: ' ', worktree: 'M' }]
    });
    await clickTitleMenu(host, 'save');
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledTimes(calls + 1));
    await click(host, '[data-action="git"]');
    await click(host, '[data-scm-action="stage"]');
    await vi.waitFor(() => expect(backend.stage).toHaveBeenCalledWith('one', ['src/main.ts']));
    expect(host.querySelector('[data-slot="save-status"]')?.textContent).toContain('更新预览');
    finish({ js: 'latest saved', css: '' });
  });

  it('SCM 只提交明确暂存内容，未保存的其他文件不会被自动保存或暂存', async () => {
    const { host, handle, backend, compiler } = fixture();
    await handle.ready;
    await vi.waitFor(() => expect(handle.session.state.preview).not.toBeNull());
    vi.mocked(backend.save).mockClear();
    compiler.compile.mockClear();
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: 'M', worktree: ' ' }]
    });
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelector('[data-scm-group="staged"] .wb-scm-change')).not.toBeNull());
    handle.session.edit('src/label.ts', 'keep this buffer');
    const input = messageInput(host, 'commit explicit index');
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="commit"]')?.disabled).toBe(false);
    const event = new KeyboardEvent('keydown', { key: 'Enter', ctrlKey: true, bubbles: true, cancelable: true });
    input.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await vi.waitFor(() => expect(backend.commit).toHaveBeenCalledWith('one', 'commit explicit index'));
    await vi.waitFor(() => expect(input.value).toBe(''));
    expect(backend.save).not.toHaveBeenCalled();
    expect(backend.stage).not.toHaveBeenCalled();
    expect(compiler.compile).not.toHaveBeenCalled();
    expect(handle.session.state.files['src/label.ts']).toBe('keep this buffer');
    expect(handle.session.isModified('src/label.ts')).toBe(true);
  });

  it('丢弃工作区文件使用确认按钮，仅替换指定路径并保留其他缓冲', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: ' ', worktree: 'M' }]
    });
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelector('[data-scm-action="discard"]')).not.toBeNull());
    handle.session.edit('src/main.ts', 'discard this buffer');
    handle.session.edit('src/label.ts', 'preserve this buffer');
    await click(host, '[data-scm-action="discard"]');
    await confirmAction(host, false);
    expect(backend.discardWorking).not.toHaveBeenCalled();
    vi.mocked(backend.discardWorking).mockResolvedValueOnce({
      projectId: 'one',
      revision: '2',
      files: { ...files, 'src/main.ts': 'index contents' }
    });
    await click(host, '[data-scm-action="discard"]');
    await confirmAction(host, true);
    await vi.waitFor(() => expect(backend.discardWorking).toHaveBeenCalledWith('one', 'src/main.ts'));
    await vi.waitFor(() => expect(handle.session.state.files['src/main.ts']).toBe('index contents'));
    expect(handle.session.state.files['src/label.ts']).toBe('preserve this buffer');
    expect(handle.session.isModified('src/label.ts')).toBe(true);
  });

  it('差异刷新等待期间切项目，迟到的旧历史不能覆盖新项目历史', async () => {
    let release!: () => void;
    const gate = new Promise<void>(resolve => {
      release = resolve;
    });
    const { host, handle, backend, compiler } = fixture(true, '/browser-workbench-assets/', gate, [
      { id: 'two', name: '第二项目', template: 'vanilla', entry: 'src/main.ts', updatedAt: 0 }
    ]);
    compiler.compile.mockImplementationOnce(() => new Promise(() => undefined));
    vi.mocked(backend.status).mockImplementation(async id => ({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: id === 'one' ? [{ path: 'src/main.ts', index: ' ', worktree: 'M' }] : []
    }));
    vi.mocked(backend.history).mockImplementation(async id => [
      { oid: (id === 'one' ? 'a' : 'b').repeat(40), message: id === 'one' ? 'one old commit' : 'two current commit' }
    ]);
    release();
    await handle.ready;
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelector('[data-scm-path="src/main.ts"]')).not.toBeNull());
    await click(host, '[data-scm-path="src/main.ts"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-diff .cm-content')).not.toBeNull());
    let finish!: (diff: WorkbenchDiff) => void;
    vi.mocked(backend.readDiff).mockImplementationOnce(
      () =>
        new Promise(resolve => {
          finish = resolve;
        })
    );
    const reads = vi.mocked(backend.readDiff).mock.calls.length;
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(backend.readDiff).toHaveBeenCalledTimes(reads + 1));
    const workspace = host.querySelector<HTMLButtonElement>('[data-action="workspace"]')!;
    expect(workspace.disabled).toBe(false);
    await switchProject(host, 'two');
    await vi.waitFor(() =>
      expect(host.querySelector('[data-slot="history"]')?.textContent).toContain('two current commit')
    );
    finish({
      projectId: 'one',
      path: 'src/main.ts',
      kind: 'working',
      base: { exists: true, binary: false, text: '', byteLength: 0 },
      modified: { exists: true, binary: false, text: 'old', byteLength: 3 }
    });
    await vi.waitFor(() => expect(host.querySelector<HTMLButtonElement>('[data-action="run"]')?.disabled).toBe(false));
    expect(host.querySelector('[data-slot="history"]')?.textContent).toContain('two current commit');
    expect(host.querySelector('[data-slot="history"]')?.textContent).not.toContain('one old commit');
    expect(handle.session.state.projectId).toBe('two');
  });

  it('未保存文件不能暂存，没有暂存内容不能提交；运行错误可见且允许清空', async () => {
    const { host, handle, backend, compiler } = fixture();
    await handle.ready;
    vi.mocked(backend.status).mockResolvedValue({
      branch: 'main',
      head: 'a'.repeat(40),
      entries: [{ path: 'src/main.ts', index: ' ', worktree: 'M' }]
    });
    await click(host, '[data-action="git"]');
    await vi.waitFor(() =>
      expect(host.querySelector('[data-scm-group="working"] [data-scm-action="stage"]')).not.toBeNull()
    );
    handle.session.edit('src/main.ts', 'unsaved');
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="stage-all"]')?.disabled).toBe(true);
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="stage"]')?.disabled).toBe(true);
    expect(backend.stage).not.toHaveBeenCalled();
    const input = messageInput(host, 'cannot commit unstaged data');
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="commit"]')?.disabled).toBe(true);
    input.closest('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(backend.commit).not.toHaveBeenCalled();
    handle.session.discard();
    vi.mocked(compiler.compile).mockRejectedValueOnce(new Error('bad module'));
    await click(host, '[data-action="rerun-preview"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-panel-content')?.textContent).toContain('bad module'));
    await click(host, '[data-action="clear-logs"]');
    await vi.waitFor(() => expect(host.querySelector('.wb-panel-content')?.textContent).toBe('尚无问题'));
    expect(host.querySelector('[data-slot="problem-count"]')?.textContent).toBe('0');
    handle.dispose();
  });

  it('空工作区新建项目后展开预览并保留源码标签', async () => {
    const { host, handle, compiler } = fixture(false);
    await handle.ready;
    expect(host.querySelector('[data-slot="panel-staging"] .wb-preview')).not.toBeNull();
    await clickTitleMenu(host, 'new-project');
    await createProject(host, 'first project', 'vanilla');
    await vi.waitFor(() => expect(compiler.compile).toHaveBeenCalledOnce());
    expect(host.querySelector('[data-slot="panel-staging"] .wb-preview')).toBeNull();
    expect(host.querySelector('[data-editor-tab-path="src/main.ts"]')).not.toBeNull();
    expect(handle.session.state.activePath).toBe('src/main.ts');
  });

  it('新建固定模板项目，历史恢复通过明确按钮确认', async () => {
    const { host, handle, backend, catalog } = fixture();
    await handle.ready;
    catalog.put.mockClear();
    await clickTitleMenu(host, 'new-project');
    await createProject(host, 'New project', 'vue');
    await vi.waitFor(() => expect(catalog.put).toHaveBeenCalled());
    expect(backend.create).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ 'src/App.vue': expect.any(String), 'workbench.project.json': expect.any(String) })
    );
    vi.mocked(backend.history).mockResolvedValue([{ oid: 'a'.repeat(40), message: 'first' }]);
    await click(host, '[data-action="git"]');
    await vi.waitFor(() => expect(host.querySelector('[data-slot="history"] button')).not.toBeNull());
    await click(host, '[data-slot="history"] button');
    await confirmAction(host, false);
    expect(backend.restore).not.toHaveBeenCalled();
    await click(host, '[data-slot="history"] button');
    await confirmAction(host, true);
    await vi.waitFor(() =>
      expect(backend.restore).toHaveBeenCalledWith(handle.session.state.projectId, 'a'.repeat(40))
    );
    handle.dispose();
  });

  it('原生编辑器分组支持拆分，关闭标签保留未保存缓冲并释放编辑器', async () => {
    const { host, handle, disposeEditor } = fixture();
    await handle.ready;
    handle.session.select('src/label.ts');
    handle.session.edit('src/label.ts', 'unsaved label');
    await click(host, '[aria-label="向右拆分编辑器组"]');
    await click(host, '[aria-label="关闭 src/label.ts"]');
    await vi.waitFor(() => expect(handle.session.state.tabs).not.toContain('src/label.ts'));
    expect(disposeEditor).toHaveBeenCalledOnce();
    expect(handle.session.state.files['src/label.ts']).toBe('unsaved label');
    expect(handle.session.state.activePath).toBe('src/main.ts');
    handle.dispose();
  });

  it('导出先保存缓冲，导入模板归档后登记并打开新项目', async () => {
    const { host, handle, backend, catalog } = fixture();
    await handle.ready;
    catalog.put.mockClear();
    const download = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => undefined);
    const createURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:archive');
    handle.session.edit('src/main.ts', 'saved before export');
    await clickTitleMenu(host, 'export');
    await vi.waitFor(() => expect(backend.exportArchive).toHaveBeenCalledWith('one'));
    expect(backend.save).toHaveBeenCalled();
    expect(download).toHaveBeenCalled();
    expect(createURL).toHaveBeenCalled();
    const archive = testArchive(JSON.stringify({ template: 'vanilla', entry: 'src/main.ts' }));
    const file = new File([archive], 'imported.zip', { type: 'application/zip' });
    const upload = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      if (this.type !== 'file') return;
      Object.defineProperty(this, 'files', { value: [file] });
      this.dispatchEvent(new Event('change'));
    });
    vi.mocked(backend.open).mockImplementation(async projectId => ({
      projectId,
      revision: '1',
      files: { ...files, 'workbench.project.json': JSON.stringify({ template: 'vanilla', entry: 'src/main.ts' }) }
    }));
    await clickTitleMenu(host, 'import');
    await vi.waitFor(() => expect(backend.importArchive).toHaveBeenCalledWith(expect.any(String), archive));
    await vi.waitFor(() =>
      expect(catalog.put).toHaveBeenCalledWith(expect.objectContaining({ name: 'imported', template: 'vanilla' }))
    );
    expect(handle.session.state.projectId).not.toBe('one');
    handle.dispose();
    download.mockRestore();
    createURL.mockRestore();
    upload.mockRestore();
  });

  it('取消与空名称不会创建项目，脏缓冲保留切项目确认但不拦截页面刷新或离开', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [
      { id: 'two', name: '第二个项目', template: 'vanilla', entry: 'src/main.ts', updatedAt: 0 }
    ]);
    await handle.ready;
    await clickTitleMenu(host, 'new-project');
    await click(host, 'dialog [aria-label="关闭"]');
    await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
    expect(backend.create).not.toHaveBeenCalled();
    await clickTitleMenu(host, 'new-project');
    const name = host.querySelector<HTMLInputElement>('dialog [aria-label="项目名称"]')!;
    name.value = '   ';
    name.dispatchEvent(new Event('input'));
    expect(host.querySelector<HTMLButtonElement>('dialog [type=submit]')?.disabled).toBe(true);
    host.querySelector('dialog form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await click(host, 'dialog [aria-label="关闭"]');
    await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
    expect(backend.create).not.toHaveBeenCalled();
    handle.session.edit('src/main.ts', 'unsaved');
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(event.returnValue).not.toBe('');
    expect(backend.save).not.toHaveBeenCalled();
    await switchProject(host, 'two');
    await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
    const dialog = host.querySelector<HTMLDialogElement>('dialog');
    [...(dialog?.querySelectorAll('button') ?? [])].find(item => item.textContent === '取消')?.click();
    await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
    expect(handle.session.state.projectId).toBe('one');
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved');
    handle.dispose();
    const released = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(released);
    expect(released.defaultPrevented).toBe(false);
  });

  it.each([
    { source: undefined, message: '归档缺少受控模板配置' },
    { source: 'null', message: '无效模板配置' },
    { source: JSON.stringify({ template: 'node', entry: 'src/main.ts' }), message: '导入归档不属于受控模板' },
    { source: JSON.stringify({ template: 'react', entry: 'missing.tsx' }), message: '导入归档不属于受控模板' }
  ])('写入仓库前拒绝不受支持的模板描述：$message', async ({ source, message }) => {
    const { host, handle, backend, catalog } = fixture();
    await handle.ready;
    catalog.put.mockClear();
    const file = new File([testArchive(source)], 'invalid.zip');
    const upload = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      if (this.type !== 'file') return;
      Object.defineProperty(this, 'files', { value: [file] });
      this.dispatchEvent(new Event('change'));
    });
    const imported: WorkbenchFiles =
      source === undefined ? { ...files } : { ...files, 'workbench.project.json': source };
    vi.mocked(backend.open).mockImplementation(async projectId => ({ projectId, revision: '1', files: imported }));
    await clickTitleMenu(host, 'import');
    await vi.waitFor(() => expect(host.querySelector('.wb-panel-content')?.textContent).toContain(message));
    expect(backend.importArchive).not.toHaveBeenCalled();
    expect(catalog.put).not.toHaveBeenCalled();
    expect(handle.session.state.projectId).toBe('one');
    handle.dispose();
    upload.mockRestore();
  });

  it('拒绝超大归档与脏状态导入，空提交说明不会调用Git', async () => {
    const { host, handle, backend } = fixture();
    await handle.ready;
    expect(host.querySelector<HTMLButtonElement>('[data-scm-action="commit"]')?.disabled).toBe(true);
    host.querySelector('.wb-scm-commit-form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    expect(backend.commit).not.toHaveBeenCalled();
    handle.session.edit('src/main.ts', 'unsaved');
    await clickTitleMenu(host, 'import');
    await vi.waitFor(() => expect(host.querySelector('.wb-panel-content')?.textContent).toContain('存在未保存'));
    handle.session.discard();
    const file = new File([], 'oversized.zip');
    Object.defineProperty(file, 'size', { value: 25 * 1024 * 1024 });
    const upload = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
      if (this.type !== 'file') return;
      Object.defineProperty(this, 'files', { value: [file] });
      this.dispatchEvent(new Event('change'));
    });
    await clickTitleMenu(host, 'import');
    await vi.waitFor(() => expect(host.querySelector('.wb-panel-content')?.textContent).toContain('24 MiB'));
    expect(backend.importArchive).not.toHaveBeenCalled();
    handle.dispose();
    upload.mockRestore();
  });
});

it('文件夹折叠保留编辑缓冲与编辑器实例', async () => {
  const { host, handle, mountEditor } = fixture();
  await handle.ready;
  handle.session.edit('src/main.ts', 'folder buffer');
  await click(host, '.wb-folder');
  expect(host.querySelector('[title="src/main.ts"].wb-file')).toBeNull();
  expect(handle.session.state.files['src/main.ts']).toBe('folder buffer');
  await click(host, '.wb-folder');
  expect(host.querySelector('[title="src/main.ts"].wb-file')).not.toBeNull();
  expect(mountEditor).toHaveBeenCalledOnce();
  handle.dispose();
});

describe('移动端界面', () => {
  const originalMatchMedia = window.matchMedia;

  function matchMediaStub(matches: boolean) {
    const listeners = new Set<(event: { matches: boolean }) => void>();
    return {
      matches,
      media: '(max-width: 768px)',
      onchange: null,
      addEventListener: vi.fn((type: string, listener: (event: { matches: boolean }) => void) => {
        if (type === 'change') listeners.add(listener);
      }),
      removeEventListener: vi.fn((type: string, listener: (event: { matches: boolean }) => void) => {
        if (type === 'change') listeners.delete(listener);
      }),
      dispatchEvent: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      setMatches(value: boolean) {
        this.matches = value;
        for (const listener of [...listeners]) listener({ matches: value });
      }
    };
  }

  let mql: ReturnType<typeof matchMediaStub>;
  beforeEach(() => {
    mql = matchMediaStub(false);
    window.matchMedia = vi.fn(() => mql as unknown as MediaQueryList);
  });
  afterEach(() => {
    window.matchMedia = originalMatchMedia;
    vi.useRealTimers();
  });

  it('窄屏以抽屉模式挂载，活动栏切换抽屉，打开文件自动收起', async () => {
    mql.matches = true;
    const { host } = fixture();
    const root = host.querySelector<HTMLElement>('.ao-workbench');
    if (!root) throw new Error('工作台外壳缺失');
    expect(root.classList.contains('wb-side-overlay')).toBe(true);
    const side = host.querySelector<HTMLElement>('.wb-side');
    expect(side?.parentElement).toBe(root.querySelector('[data-slot="dockview"]'));
    expect(side?.classList.contains('wb-side-open')).toBe(true);
    await click(host, '[data-action="explorer"]');
    expect(side?.classList.contains('wb-side-open')).toBe(false);
    await click(host, '[data-action="explorer"]');
    expect(side?.classList.contains('wb-side-open')).toBe(true);
    await click(host, 'button[data-tree-path="src/label.ts"]');
    expect(side?.classList.contains('wb-side-open')).toBe(false);
    expect(host.querySelector('[data-action="explorer"]')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('遮罩点击收起抽屉并同步活动栏状态', async () => {
    mql.matches = true;
    const { host } = fixture();
    host.querySelector<HTMLElement>('.wb-side-scrim')?.click();
    const side = host.querySelector<HTMLElement>('.wb-side');
    expect(side?.classList.contains('wb-side-open')).toBe(false);
    expect(host.querySelector('[data-action="explorer"]')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('视口恢复宽屏时侧栏归还 Dockview 并保持收起状态', async () => {
    mql.matches = true;
    const { host } = fixture();
    await click(host, '[data-action="explorer"]');
    mql.setMatches(false);
    const root = host.querySelector<HTMLElement>('.ao-workbench');
    expect(root?.classList.contains('wb-side-overlay')).toBe(false);
    const side = host.querySelector<HTMLElement>('.wb-side');
    expect(host.querySelector('[data-slot="dockview"]')?.contains(side)).toBe(true);
    expect(host.querySelector('.wb-side-scrim')).toBeNull();
    expect(host.querySelector('[data-action="explorer"]')?.getAttribute('aria-pressed')).toBe('false');
  });

  it('触屏长按树行弹出菜单且不误开文件', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    await click(host, 'button[data-tree-path="src/label.ts"]');
    vi.useFakeTimers();
    const row = treeRow(host, 'src/main.ts');
    row.dispatchEvent(
      new PointerEvent('pointerdown', {
        bubbles: true,
        cancelable: true,
        isPrimary: true,
        pointerType: 'touch',
        button: 0,
        clientX: 10,
        clientY: 10,
        pointerId: 1
      })
    );
    vi.advanceTimersByTime(500);
    const menu = host.querySelector<HTMLElement>('.wb-context-menu');
    expect(menu).not.toBeNull();
    const labels = [...(menu?.querySelectorAll('.wb-menu-label') ?? [])].map(item => item.textContent);
    expect(labels).toEqual(['复制路径', '复制相对路径', '重命名...', '删除']);
    row.click();
    expect(handle.session.state.activePath).toBe('src/label.ts');
  });
});

describe('vscode.dev 起始页对齐', () => {
  function githubStub(session: { login: string } | null = null) {
    const auth = {
      getSession: vi.fn(async () =>
        session ? { token: 'token', login: session.login, avatarUrl: null, provider: 'pat' as const } : null
      ),
      logout: vi.fn(async () => undefined),
      subscribe: vi.fn(() => () => undefined),
      loginWithPat: vi.fn(async () => ({
        token: 'token',
        login: 'octocat',
        avatarUrl: null,
        provider: 'pat' as const
      })),
      beginOAuth: vi.fn(async () => ({ authorizeUrl: '', state: '', verifier: '' })),
      completeOAuth: vi.fn(async () => ({
        token: 'token',
        login: 'octocat',
        avatarUrl: null,
        provider: 'oauth' as const
      })),
      refresh: vi.fn(async () => null),
      invalidate: vi.fn(async () => false)
    };
    return { auth };
  }

  it('标题栏提供四个视图切换，点击同步侧栏与面板状态', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    const titleActions = host.querySelector<HTMLElement>('.wb-title-actions');
    const sidebar = titleActions?.querySelector<HTMLButtonElement>('[data-action="toggle-sidebar"]');
    const panel = titleActions?.querySelector<HTMLButtonElement>('[data-action="panel"]');
    const preview = titleActions?.querySelector<HTMLButtonElement>('[data-action="preview"]');
    expect(sidebar).not.toBeNull();
    expect(panel).not.toBeNull();
    expect(preview).not.toBeNull();
    expect(titleActions?.querySelector('[data-action="reset-layout"]')).not.toBeNull();
    expect(sidebar?.getAttribute('aria-pressed')).toBe('true');
    expect(panel?.getAttribute('aria-pressed')).toBe('false');
    expect(preview?.getAttribute('aria-pressed')).toBe('true');
    expect(sidebar?.querySelector('.codicon')?.classList.contains('codicon-layout-sidebar-left')).toBe(true);
    expect(panel?.querySelector('.codicon')?.classList.contains('codicon-layout-panel-off')).toBe(true);
    sidebar?.click();
    await Promise.resolve();
    expect(sidebar?.getAttribute('aria-pressed')).toBe('false');
    expect(sidebar?.querySelector('.codicon')?.classList.contains('codicon-layout-sidebar-left-off')).toBe(true);
    panel?.click();
    await Promise.resolve();
    expect(panel?.getAttribute('aria-pressed')).toBe('true');
    expect(panel?.querySelector('.codicon')?.classList.contains('codicon-layout-panel')).toBe(true);
    expect(preview?.getAttribute('aria-pressed')).toBe('true');
    panel?.click();
    await Promise.resolve();
    expect(panel?.getAttribute('aria-pressed')).toBe('false');
    expect(panel?.querySelector('.codicon')?.classList.contains('codicon-layout-panel-off')).toBe(true);
    preview?.click();
    await Promise.resolve();
    expect(preview?.getAttribute('aria-pressed')).toBe('true');
  });

  it('顶栏汉堡菜单收纳文件类动作，按项目状态禁用条目', async () => {
    const { host, handle } = fixture(false);
    await handle.ready;
    const menu = await openTitleMenu(host);
    for (const id of ['new-project', 'import', 'export', 'save', 'save-all']) expect(menuItem(menu, id)).not.toBeNull();
    expect(menu.querySelectorAll('[role="separator"]')).toHaveLength(1);
    expect(menuItem(menu, 'new-project').disabled).toBe(false);
    expect(menuItem(menu, 'import').disabled).toBe(false);
    expect(menuItem(menu, 'export').disabled).toBe(true);
    expect(menuItem(menu, 'save').disabled).toBe(true);
    expect(menuItem(menu, 'save-all').disabled).toBe(true);
  });

  it('顶部项目名打开命令中心，项目切换使用独立下拉按钮', async () => {
    const { host, handle } = fixture();
    await handle.ready;
    const center = host.querySelector<HTMLButtonElement>('[data-action="command-center"]');
    expect(center?.textContent).toContain('本地项目');
    center?.click();
    await vi.waitFor(() => expect(host.querySelector('.wb-quick-input')).not.toBeNull());
    expect(host.querySelector('.wb-quick-input')?.textContent).toContain('打开最近项目');
    expect(host.querySelector('.wb-context-menu')).toBeNull();
    expect(host.querySelector('[data-action="workspace"] [data-slot="workspace-label"]')).toBeNull();
  });

  it('最近项目可搜索后回车切换，当前项目重复选择不重开也不提示丢弃缓冲', async () => {
    const { host, handle, backend } = fixture(true, '/browser-workbench-assets/', undefined, [
      { id: 'two', name: '第二个项目', template: 'vanilla', entry: 'src/main.ts', updatedAt: 0 }
    ]);
    await handle.ready;
    const menu = await openWorkspaceMenu(host);
    menuItem(menu, 'open-recent').click();
    await vi.waitFor(() => expect(host.querySelector('.wb-quick-input input')).not.toBeNull());
    const input = host.querySelector<HTMLInputElement>('.wb-quick-input input');
    expect(input?.getAttribute('aria-label')).toBe('打开最近项目');
    if (!input) throw new Error('最近项目输入框缺失');
    input.value = '第二';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.querySelectorAll('.wb-quick-input [role="option"]')).toHaveLength(1);
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('two'));
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-action="workspace"]')?.disabled).toBe(false)
    );
    const next = await openWorkspaceMenu(host);
    expect(next.querySelector('[data-menu-id^="project:"]')?.getAttribute('data-menu-id')).toBe('project:two');
    handle.session.edit('src/main.ts', '未保存内容');
    const calls = vi.mocked(backend.open).mock.calls.length;
    menuItem(next, 'project:two').click();
    await Promise.resolve();
    expect(backend.open).toHaveBeenCalledTimes(calls);
    expect(host.querySelector('dialog')).toBeNull();
    expect(handle.session.state.dirty).toBe(true);
  });

  it('前进后退恢复文件导航，新文件导航截断前进历史且切换项目重置历史', async () => {
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [
      { id: 'two', name: '第二个项目', template: 'vanilla', entry: 'src/main.ts', updatedAt: 0 }
    ]);
    await handle.ready;
    handle.session.select('src/main.ts');
    const back = host.querySelector<HTMLButtonElement>('[data-action="navigate-back"]');
    const forward = host.querySelector<HTMLButtonElement>('[data-action="navigate-forward"]');
    expect(back?.disabled).toBe(true);
    handle.session.select('src/label.ts');
    expect(back?.disabled).toBe(false);
    back?.click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    await vi.waitFor(() => expect(forward?.disabled).toBe(false));
    forward?.click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/label.ts'));
    await vi.waitFor(() => expect(back?.disabled).toBe(false));
    back?.click();
    await vi.waitFor(() => expect(handle.session.state.activePath).toBe('src/main.ts'));
    handle.session.select('src/label.ts');
    expect(forward?.disabled).toBe(true);
    await switchProject(host, 'two');
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('two'));
    await vi.waitFor(() => expect(back?.disabled).toBe(true));
    expect(forward?.disabled).toBe(true);
  });

  it('顶栏工作区按钮展示当前项目名，菜单列出最近项目与新建导入入口', async () => {
    const { host, handle } = fixture(true, '/browser-workbench-assets/', undefined, [
      { id: 'two', name: '第二个项目', template: 'vanilla' as const, entry: 'src/main.ts', updatedAt: 1 }
    ]);
    await handle.ready;
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe('本地项目');
    const workspace = host.querySelector<HTMLButtonElement>('[data-action="workspace"]');
    expect(workspace?.dataset['projectId']).toBe('one');
    const menu = await openWorkspaceMenu(host);
    expect(menuItem(menu, 'project:one').textContent).toBe('本地项目');
    expect(menuItem(menu, 'project:one').getAttribute('aria-checked')).toBe('true');
    expect(menuItem(menu, 'project:two').textContent).toBe('第二个项目');
    expect(menuItem(menu, 'new-project')).not.toBeNull();
    expect(menuItem(menu, 'import')).not.toBeNull();
    expect(menu.querySelectorAll('[role="separator"]')).toHaveLength(1);
    menuItem(menu, 'project:two').click();
    await vi.waitFor(() => expect(handle.session.state.projectId).toBe('two'));
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe('第二个项目');
  });

  it('工作区菜单在无项目时只列新建与导入，不出现孤立分隔线', async () => {
    const { host, handle } = fixture(false);
    await handle.ready;
    expect(host.querySelector('[data-slot="workspace-label"]')?.textContent).toBe('工作区');
    const menu = await openWorkspaceMenu(host);
    expect(menu.querySelectorAll('[role="separator"]')).toHaveLength(0);
    expect(menuItem(menu, 'new-project')).not.toBeNull();
    expect(menuItem(menu, 'import')).not.toBeNull();
    expect(menu.querySelectorAll('[data-menu-id^="project:"]')).toHaveLength(0);
  });

  it('活动栏底部提供设置入口，未配置认证时隐藏帐户按钮', () => {
    const { host } = fixture();
    expect(host.querySelector('.wb-activity [data-action="settings"]')).not.toBeNull();
    expect(host.querySelector('.wb-activity [data-action="github-account"]')?.hasAttribute('hidden')).toBe(true);
  });

  it('未登录点帐户打开 GitHub 登录对话框', async () => {
    const { auth } = githubStub();
    const { host } = fixture(true, '/browser-workbench-assets/', undefined, [], files, { auth });
    const account = host.querySelector<HTMLButtonElement>('[data-action="github-account"]');
    expect(account?.hasAttribute('hidden')).toBe(false);
    account?.click();
    await vi.waitFor(() => expect(host.querySelector('dialog')).not.toBeNull());
    const dialog = host.querySelector<HTMLDialogElement>('dialog');
    expect(dialog?.textContent).toContain('GitHub 登录');
    dialog?.querySelector<HTMLButtonElement>('.wb-dialog-actions button')?.click();
    await vi.waitFor(() => expect(host.querySelector('dialog')).toBeNull());
  });

  it('已登录点帐户弹出登出菜单并调用登出', async () => {
    const { auth } = githubStub({ login: 'octocat' });
    const { host } = fixture(true, '/browser-workbench-assets/', undefined, [], files, { auth });
    const account = host.querySelector<HTMLButtonElement>('[data-action="github-account"]');
    await vi.waitFor(() => expect(account?.title).toContain('octocat'));
    account?.click();
    await vi.waitFor(() => expect(host.querySelector('.wb-context-menu')).not.toBeNull());
    const menu = host.querySelector<HTMLElement>('.wb-context-menu')!;
    const labels = [...menu.querySelectorAll('button')].map(item => item.textContent);
    expect(labels.some(label => label?.includes('登出'))).toBe(true);
    [...menu.querySelectorAll('button')].find(item => item.textContent?.includes('登出'))?.click();
    await vi.waitFor(() => expect(auth.logout).toHaveBeenCalledOnce());
  });

  it('设置对话框修改缩进与 SCM 操作常显', async () => {
    const { host } = fixture();
    host.querySelector<HTMLButtonElement>('[data-action="settings"]')?.click();
    const dialog = await vi.waitFor(() => {
      const candidate = host.querySelector<HTMLDialogElement>('dialog');
      if (!candidate) throw new Error('设置对话框缺失');
      return candidate;
    });
    const indent = dialog.querySelector<HTMLSelectElement>('select[name="indent-unit"]');
    expect(indent).not.toBeNull();
    expect(Array.from(indent!.options).map(option => option.value)).toEqual(['  ', '    ', '        ']);
    const runtime = dialog.querySelector<HTMLSelectElement>('select[name="runtime"]');
    expect(runtime?.value).toBe('webcontainer');
    expect(Array.from(runtime!.options).map(option => [option.value, option.disabled])).toEqual([
      ['esbuild-wasm', false],
      ['webcontainer', false],
      ['vivari', true],
      ['nodepod', true],
      ['almostnode', true],
      ['burrow', true]
    ]);
    indent!.value = '    ';
    indent!.dispatchEvent(new Event('change'));
    const always = dialog.querySelector<HTMLInputElement>('input[type="checkbox"]');
    expect(always).not.toBeNull();
    always?.click();
    dialog.querySelector<HTMLButtonElement>('[aria-label="关闭设置"]')!.click();
    await Promise.resolve();
    expect(host.querySelector('[data-slot="indent"]')?.textContent).toBe('空格: 4');
    await click(host, '[data-action="git"]');
    expect(host.querySelector('.wb-scm')?.classList.contains('wb-scm-show-actions')).toBe(true);
  });
});

describe('Markdown 扩展的实际工作台入口', () => {
  it('编辑器标题动作加载正式宿主边界，传入草稿和独立保存快照', async () => {
    const runtime = { sync: vi.fn(async () => undefined), execute: vi.fn(async () => undefined), dispose: vi.fn() };
    const mount = vi.fn<NonNullable<BrowserWorkbenchOptions['markdownRuntime']>>(async () => runtime);
    const f = fixture(
      true,
      '/browser-workbench-assets/',
      undefined,
      [],
      { ...files, 'README.md': '# 保存版本' },
      undefined,
      null,
      mount
    );
    await f.handle.ready;
    f.handle.session.select('README.md');
    f.handle.session.edit('README.md', '# 未保存版本');
    await click(f.host, '[data-markdown-preview]:not([hidden])');
    await vi.waitFor(() =>
      expect(runtime.execute).toHaveBeenCalledWith('markdown-preview-enhanced.openPreviewToTheSide')
    );
    const snapshot = mount.mock.calls[0][1].snapshot;
    expect(snapshot.files['README.md']).toBe('# 未保存版本');
    expect(snapshot.savedFiles['README.md']).toBe('# 保存版本');
    expect(f.backend.save).not.toHaveBeenCalled();
    expect(f.host.querySelector('[data-auxiliary-id="markdown-extension"]')).not.toBeNull();
    f.handle.session.edit('README.md', '# 继续输入');
    await vi.waitFor(() =>
      expect(runtime.sync).toHaveBeenLastCalledWith(
        expect.objectContaining({ files: expect.objectContaining({ 'README.md': '# 继续输入' }) })
      )
    );
  });

  it('扩展侧栏可禁用且刷新挂载后保留，重新启用恢复预览入口', async () => {
    const f = fixture(true, '/browser-workbench-assets/', undefined, [], { ...files, 'README.md': '# 标题' });
    await f.handle.ready;
    f.handle.session.select('README.md');
    await click(f.host, '[data-action="extensions"]');
    expect(f.host.querySelector('[data-slot="extensions-view"]')?.hasAttribute('hidden')).toBe(false);
    await click(f.host, '[data-extension-toggle]');
    expect(f.host.querySelector('[data-extension-status]')?.textContent).toBe('已禁用');
    expect(f.host.querySelector<HTMLButtonElement>('[data-markdown-preview]:not([hidden])')?.disabled).toBe(true);
    const next = fixture();
    await next.handle.ready;
    expect(next.host.querySelector('[data-extension-status]')?.textContent).toBe('已禁用');
    await click(next.host, '[data-extension-toggle]');
    expect(next.host.querySelector('[data-extension-status]')?.textContent).toContain('已启用');
  });
});

describe('扩展安装与卸载的工作台集成', () => {
  it('卸载激活扩展释放宿主、关闭预览、拒绝旧宿主编辑，刷新后不复活', async () => {
    const runtime = { sync: vi.fn(async () => undefined), execute: vi.fn(async () => undefined), dispose: vi.fn() };
    const mount = vi.fn<NonNullable<BrowserWorkbenchOptions['markdownRuntime']>>(async () => runtime);
    const f = fixture(
      true,
      '/browser-workbench-assets/',
      undefined,
      [],
      { ...files, 'README.md': '# 标题' },
      undefined,
      null,
      mount
    );
    await f.handle.ready;
    f.handle.session.select('README.md');
    await click(f.host, '[data-markdown-preview]:not([hidden])');
    await vi.waitFor(() => expect(runtime.execute).toHaveBeenCalled());
    const events = mount.mock.calls[0][1];
    await click(f.host, '[data-action="extensions"]');
    await click(f.host, '[data-extension-uninstall]');
    await vi.waitFor(() => expect(f.host.querySelector('[data-extension-status]')?.textContent).toBe('未安装'));
    expect(runtime.dispose).toHaveBeenCalledOnce();
    expect(events.signal.aborted).toBe(true);
    expect(f.host.querySelector('[data-auxiliary-id="markdown-extension"]')).toBeNull();
    events.onEdit('README.md', '# 迟到修改', '# 标题');
    expect(f.handle.session.state.files['README.md']).toBe('# 标题');
    expect(f.host.querySelector<HTMLButtonElement>('[data-markdown-preview]:not([hidden])')?.disabled).toBe(true);
    const next = fixture();
    await next.handle.ready;
    expect(next.host.querySelector('[data-extension-status]')?.textContent).toBe('未安装');
    expect(next.host.querySelector<HTMLElement>('[data-extension-install]')!.hidden).toBe(false);
  });

  it('安装失败显示真实错误，正式资源校验成功后恢复预览且不提前激活', async () => {
    localStorage.setItem(
      'aiao-workbench:extensions:shd101wyy.markdown-preview-enhanced:installation',
      JSON.stringify({ installed: false, enabled: false })
    );
    const bytes = new TextEncoder().encode('entry');
    const sha256 = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes)), byte =>
      byte.toString(16).padStart(2, '0')
    ).join('');
    const metadata = {
      id: 'shd101wyy.markdown-preview-enhanced',
      version: '0.8.40',
      manifest: {
        publisher: 'shd101wyy',
        name: 'markdown-preview-enhanced',
        version: '0.8.40',
        browser: './out/web/extension.js'
      },
      files: [{ path: 'out/web/extension.js', bytes: bytes.length, sha256 }]
    };
    const fetcher = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(new Response('', { status: 404 }));
    const mount = vi.fn<NonNullable<BrowserWorkbenchOptions['markdownRuntime']>>(async () => ({
      sync: vi.fn(async () => undefined),
      execute: vi.fn(async () => undefined),
      dispose: vi.fn()
    }));
    const f = fixture(
      true,
      '/browser-workbench-assets/',
      undefined,
      [],
      { ...files, 'README.md': '# 标题' },
      undefined,
      null,
      mount
    );
    await f.handle.ready;
    f.handle.session.select('README.md');
    await click(f.host, '[data-action="extensions"]');
    await click(f.host, '[data-extension-install]');
    await vi.waitFor(() => expect(f.host.querySelector('[data-extension-error]')?.textContent).toContain('404'));
    expect(f.host.querySelector('[data-extension-status]')?.textContent).toBe('未安装');
    fetcher.mockResolvedValueOnce(new Response(JSON.stringify(metadata))).mockResolvedValueOnce(new Response(bytes));
    await click(f.host, '[data-extension-install]');
    await vi.waitFor(() => expect(f.host.querySelector('[data-extension-status]')?.textContent).toContain('已启用'));
    expect(mount).not.toHaveBeenCalled();
    expect(f.host.querySelector<HTMLButtonElement>('[data-markdown-preview]:not([hidden])')?.disabled).toBe(false);
    await click(f.host, '[data-markdown-preview]:not([hidden])');
    await vi.waitFor(() => expect(mount).toHaveBeenCalledOnce());
    expect(f.backend.save).not.toHaveBeenCalled();
  });
});

describe('桌面文件复制菜单', () => {
  it.each([false, true])('嵌入项目恢复只在文档已经获得焦点时聚焦编辑器：%s', async focused => {
    vi.spyOn(document, 'hasFocus').mockReturnValue(focused);
    const { handle, editorHandle } = fixture(true, undefined, undefined, [], files, undefined, null, undefined, {
      embedded: true
    });
    await handle.ready;
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    await new Promise<void>(resolve => requestAnimationFrame(() => resolve()));
    expect(editorHandle.focus.mock.calls.length > 0).toBe(focused);
  });

  function desktopFixture(withProject = true) {
    const desktopFiles = {
      canRead: true,
      canWrite: true,
      maxBytes: 524_288,
      open: vi.fn<WorkbenchDesktopFiles['open']>(async () => ({ name: 'copied.bin', bytes: new Uint8Array([0, 255]) })),
      save: vi.fn<WorkbenchDesktopFiles['save']>(async name => name)
    };
    const mounted = fixture(withProject, undefined, undefined, [], files, undefined, null, undefined, {
      desktopFiles,
      embedded: true
    });
    return { ...mounted, desktopFiles };
  }
  async function run(host: HTMLElement, id: string) {
    await vi.waitFor(() =>
      expect(host.querySelector<HTMLButtonElement>('[data-action="new-file"]')?.disabled).toBe(false)
    );
    await clickTitleMenu(host, id);
  }

  it('导入副本保留二进制和其他未保存草稿，普通保存不写回桌面', async () => {
    const { host, handle, desktopFiles } = desktopFixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'unsaved draft');
    await run(host, 'desktop-import-file');
    await vi.waitFor(() => expect(handle.session.state.files['copied.bin']).toEqual(new Uint8Array([0, 255])));
    expect(handle.session.state.files['src/main.ts']).toBe('unsaved draft');
    expect(handle.session.isModified('src/main.ts')).toBe(true);
    await handle.session.save();
    expect(desktopFiles.save).not.toHaveBeenCalled();
  });

  it('复制当前文件包含当前缓冲，取消没有成功提示，保存错误保留草稿', async () => {
    const { host, handle, desktopFiles } = desktopFixture();
    await handle.ready;
    handle.session.edit('src/main.ts', 'edited');
    desktopFiles.save.mockResolvedValueOnce(null);
    await run(host, 'desktop-export-file');
    await vi.waitFor(() =>
      expect(desktopFiles.save).toHaveBeenCalledWith('main.ts', new TextEncoder().encode('edited'))
    );
    expect(host.textContent).not.toContain('已复制到桌面');
    desktopFiles.save.mockRejectedValueOnce(new Error('desktop full'));
    await run(host, 'desktop-export-file');
    await vi.waitFor(() => expect(host.querySelector('[data-log="problems"]')?.textContent).toContain('desktop full'));
    expect(handle.session.state.files['src/main.ts']).toBe('edited');
    expect(handle.session.state.dirty).toBe(true);
  });

  it('重名、目录冲突和存储错误都不覆盖已有文件', async () => {
    const { host, handle, desktopFiles, backend } = desktopFixture();
    await handle.ready;
    desktopFiles.open.mockResolvedValueOnce({ name: 'src', bytes: new Uint8Array([1]) });
    await run(host, 'desktop-import-file');
    await vi.waitFor(() =>
      expect(host.querySelector('[data-log="problems"]')?.textContent).toContain('File blocks directory')
    );
    expect(backend.save).not.toHaveBeenCalled();
    desktopFiles.open.mockResolvedValueOnce({ name: 'new.txt', bytes: new TextEncoder().encode('new') });
    vi.mocked(backend.save).mockRejectedValueOnce(new Error('write failed'));
    await run(host, 'desktop-import-file');
    await vi.waitFor(() => expect(host.querySelector('[data-log="problems"]')?.textContent).toContain('write failed'));
    expect(handle.session.state.files['new.txt']).toBeUndefined();
    expect(handle.session.state.files['src/main.ts']).toBe(files['src/main.ts']);
  });

  it('取消选择、关闭后的迟到选择不创建副本', async () => {
    const { host, handle, desktopFiles, backend } = desktopFixture();
    await handle.ready;
    desktopFiles.open.mockResolvedValueOnce(null);
    await run(host, 'desktop-import-file');
    await vi.waitFor(() => expect(desktopFiles.open).toHaveBeenCalledOnce());
    expect(backend.save).not.toHaveBeenCalled();
    let finish!: (value: { name: string; bytes: Uint8Array }) => void;
    desktopFiles.open.mockReturnValueOnce(
      new Promise(resolve => {
        finish = resolve;
      })
    );
    await run(host, 'desktop-import-file');
    await vi.waitFor(() => expect(desktopFiles.open).toHaveBeenCalledTimes(2));
    handle.dispose();
    finish({ name: 'late.txt', bytes: new Uint8Array([1]) });
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(backend.save).not.toHaveBeenCalled();
  });

  it('无项目时保留项目导入入口，坏包在写入仓库之前拒绝', async () => {
    const { host, handle, desktopFiles, backend } = desktopFixture(false);
    await handle.ready;
    const menu = await openTitleMenu(host);
    expect(menuItem(menu, 'desktop-import-file').disabled).toBe(true);
    expect(menuItem(menu, 'desktop-import-project').disabled).toBe(false);
    desktopFiles.open.mockResolvedValueOnce({ name: 'bad.zip', bytes: new Uint8Array([0, 255]) });
    menuItem(menu, 'desktop-import-project').click();
    await vi.waitFor(() => expect(desktopFiles.open).toHaveBeenCalledWith(['.zip']));
    await vi.waitFor(() => expect(host.querySelector('[data-log="problems"]')?.textContent).toContain('Archive'));
    expect(backend.importArchive).not.toHaveBeenCalled();
    expect(handle.session.state.projectId).toBeNull();
  });
});
