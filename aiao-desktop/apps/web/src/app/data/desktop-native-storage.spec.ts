import type { AiaoRx } from '@aiao/rx';
import { AiaoRxAdapterTauri, DESKTOP_HOST_PROTOCOL_VERSION } from '@aiao/rx-adapter-tauri';
import { checkOPFSAvailable } from '@aiao/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { DATA_LOCATION_KEY, RESTORE_PENDING_KEY, readDataSelection } from './desktop-data-location';
import * as databaseFactory from './desktop-database';
import { createDesktopDatabase, desktopBackendOf, schemaGuardOf } from './desktop-database';
import { isNativeDesktop } from './desktop-runtime';
import * as migration from './desktop-schema-migration';
import { createTauriDesktopBackend, prepareTauriDesktopBackend, tauriExitHost } from './desktop-tauri-workspace';
import { DesktopSchemaStaleError } from './schema-guard';
import * as schemaProbe from './schema-probe';
import { DESKTOP_SCHEMA_VERSION } from './schema-version';

const native = vi.hoisted(() => ({ invoke: vi.fn(), listen: vi.fn() }));
vi.mock('@tauri-apps/api/core', () => ({ invoke: native.invoke }));
vi.mock('@tauri-apps/api/event', () => ({ listen: native.listen }));
vi.mock('@aiao/utils', async importOriginal => ({
  ...(await importOriginal<typeof import('@aiao/utils')>()),
  checkOPFSAvailable: vi.fn(async () => false)
}));

afterEach(() => {
  vi.resetAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('安装版原生存储', () => {
  it('按打包来源选存储，即使 IPC 被禁也不回退到浏览器存储', () => {
    expect(isNativeDesktop('tauri://localhost')).toBe(true);
    expect(isNativeDesktop('http://tauri.localhost')).toBe(true);
    expect(isNativeDesktop('https://tauri.localhost')).toBe(true);
    expect(isNativeDesktop('http://localhost:4410')).toBe(false);
    expect(isNativeDesktop('https://desktop.aiao.io')).toBe(false);
    expect(isNativeDesktop('http://tauri.localhost:4410')).toBe(false);
    expect(isNativeDesktop('tauri://remote')).toBe(false);
  });

  it('原生文件与 SQLite 共用宿主，拒绝后不探测 OPFS 或切换存储后端', async () => {
    vi.stubEnv('DEV', false);
    native.invoke.mockImplementation(async command => {
      if (command === 'desktop_workspace_metadata') return {};
      if (command === 'desktop_workspace_path') return '/app/workspace';
      throw new Error('Native disk denied');
    });
    const database = createDesktopDatabase('/', { native: await createTauriDesktopBackend() });
    try {
      const backend = desktopBackendOf(database);
      expect(backend.name).toBe('sqlite-tauri');
      if (backend.kind !== 'tauri') throw new Error('Expected native workspace');
      const adapter = await database.getAdapter(backend.name);
      expect(adapter).toBeInstanceOf(AiaoRxAdapterTauri);
      expect(adapter).toHaveProperty('databaseName', 'aiao-desktop.sqlite');
      await expect(backend.workspacePath()).resolves.toBe('/app/workspace');
      const files = backend.filesystem('aiao-desktop-files');
      try {
        await expect(files.ensureRoot()).rejects.toThrow();
        expect(native.invoke.mock.calls.map(([command]) => command)).toEqual([
          'desktop_workspace_metadata',
          'desktop_workspace_path',
          'rxdb_desktop_request'
        ]);
        expect(checkOPFSAvailable).not.toHaveBeenCalled();
      } finally {
        files.dispose();
      }
    } finally {
      await database.destroy();
    }
  });

  it('下一次启动从宿主读取代际，提交失败不修改选择视图', async () => {
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('WebView storage must not be used');
      }
    });
    const original = '{"version":1,"active":"aabbccddeeff","previous":null}';
    native.invoke.mockResolvedValueOnce({ [DATA_LOCATION_KEY]: original });
    const { selectionStorage } = await createTauriDesktopBackend();
    native.invoke.mockRejectedValueOnce('Native registry full');
    await expect(selectionStorage.setItem(DATA_LOCATION_KEY, '{}')).rejects.toBe('Native registry full');
    expect(readDataSelection(selectionStorage)).toEqual({ active: 'aabbccddeeff', previous: null });
    native.invoke.mockRejectedValueOnce('Native registry unavailable');
    const rejected = await createTauriDesktopBackend();
    expect(() => readDataSelection(rejected.selectionStorage)).toThrow('Native registry unavailable');
  });

  it('宿主提交完成后更新内存读视图，删除日志只走原生接口', async () => {
    native.invoke.mockResolvedValueOnce({});
    const backend = await createTauriDesktopBackend();
    const commit = Promise.withResolvers<void>();
    const pending = '{"version":1,"generation":"abcdef123456"}';
    native.invoke.mockReturnValueOnce(commit.promise);
    const write = backend.selectionStorage.setItem(RESTORE_PENDING_KEY, pending);
    expect(backend.selectionStorage.getItem(RESTORE_PENDING_KEY)).toBeNull();
    commit.resolve();
    await write;
    expect(backend.selectionStorage.getItem(RESTORE_PENDING_KEY)).toBe(pending);
    await backend.discard('abcdef123456');
    await backend.selectionStorage.removeItem(RESTORE_PENDING_KEY);
    expect(backend.selectionStorage.getItem(RESTORE_PENDING_KEY)).toBeNull();
    expect(native.invoke.mock.calls).toEqual([
      ['desktop_workspace_metadata'],
      ['desktop_update_workspace_metadata', { key: RESTORE_PENDING_KEY, value: pending }],
      ['desktop_discard_generation', { generation: 'abcdef123456' }],
      ['desktop_update_workspace_metadata', { key: RESTORE_PENDING_KEY, value: null }]
    ]);
  });

  it.each([true, false])('原生迁移关闭并校验暂存库后才决定是否提交指针：%s', async healthy => {
    const from = 2026111301;
    const original = 'aabbccddeeff';
    const previousRecord = { version: from, build: 'fixture', upgradedAt: 1 };
    vi.stubGlobal('navigator', { locks: { request: (_: string, task: () => Promise<unknown>) => task() } });
    vi.stubGlobal('document', { baseURI: 'tauri://localhost/' });
    const adapter = Object.assign(Object.create(AiaoRxAdapterTauri.prototype) as AiaoRxAdapterTauri, {
      connect: vi.fn(async () => undefined),
      internalQuery: vi.fn(async () => ({ results: [{ rows: [[healthy ? 'ok' : 'damaged']] }] }))
    });
    const database = {
      getAdapter: vi.fn(async () => adapter),
      connect: vi.fn(async () => undefined),
      storage: { init: vi.fn(async () => undefined) },
      destroy: vi.fn(async () => undefined)
    };
    const create = vi.spyOn(databaseFactory, 'createDesktopDatabase').mockReturnValue(database as unknown as AiaoRx);
    vi.spyOn(schemaProbe, 'probeSchema')
      .mockResolvedValueOnce({ hasPreferenceTable: true, recordValue: previousRecord, missing: [] })
      .mockResolvedValueOnce({
        hasPreferenceTable: true,
        recordValue: { ...previousRecord, version: DESKTOP_SCHEMA_VERSION },
        missing: []
      });
    const migrate = vi.spyOn(migration, 'migrateDesktopSchema').mockResolvedValue(undefined);
    native.invoke.mockImplementation(async (command: string, args?: { key?: string }) => {
      if (command === 'desktop_workspace_metadata')
        return { [DATA_LOCATION_KEY]: JSON.stringify({ version: 1, active: original, previous: null }) };
      if (command === 'desktop_probe_upgrade') return { hasPreferenceTable: true, recordValue: previousRecord };
      if (args?.key === DATA_LOCATION_KEY || command === 'desktop_discard_generation')
        expect(database.destroy).toHaveBeenCalledOnce();
      return undefined;
    });

    const backend = await prepareTauriDesktopBackend();
    expect(native.invoke).toHaveBeenCalledWith('desktop_probe_upgrade', { generation: original });
    const temporary = create.mock.calls[0][1]?.location?.generation;
    expect(temporary).toMatch(/^[0-9a-f]{12}$/u);
    expect(native.invoke).toHaveBeenCalledWith('desktop_stage_upgrade', { expected: original, generation: temporary });
    expect(migrate).toHaveBeenCalledExactlyOnceWith(database, adapter, from);
    expect(adapter.internalQuery).toHaveBeenCalledExactlyOnceWith('PRAGMA quick_check');
    expect(database.destroy).toHaveBeenCalledOnce();
    expect(readDataSelection(backend.selectionStorage)).toEqual(
      healthy ? { active: temporary, previous: original } : { active: original, previous: null }
    );
    if (healthy) expect(backend.startupProblem).toBeUndefined();
    else {
      expect(backend.startupProblem?.kind).toBe('native-upgrade-failed');
      expect(native.invoke).toHaveBeenCalledWith('desktop_discard_generation', { generation: temporary });
    }
  });

  it('退出桥只订阅主窗口并将结果交回原生宿主', async () => {
    const listener = vi.fn();
    const unlisten = vi.fn();
    const request = { id: 5, intent: 'erase-workspace' } as const;
    native.listen.mockImplementationOnce(async (_: string, handler: (event: { payload: typeof request }) => void) => {
      handler({ payload: request });
      return unlisten;
    });
    native.invoke.mockResolvedValueOnce(undefined).mockResolvedValueOnce(request).mockResolvedValueOnce(undefined);
    expect(await tauriExitHost.listen(listener)).toBe(unlisten);
    await tauriExitHost.request('erase-workspace');
    expect(await tauriExitHost.pending()).toEqual(request);
    await tauriExitHost.resolve(5, true);
    expect(listener).toHaveBeenCalledExactlyOnceWith(request);
    expect(native.listen).toHaveBeenCalledExactlyOnceWith('desktop-exit-requested', expect.any(Function), {
      target: 'main'
    });
    expect(native.invoke.mock.calls).toEqual([
      ['desktop_request_exit', { intent: 'erase-workspace' }],
      ['desktop_exit_pending'],
      ['desktop_resolve_exit', { request: 5, approved: true }]
    ]);
  });

  it.each([false, 'Permission denied'] as const)('取消保存或宿主写入失败时删除暂存归档：%s', async result => {
    const stages: { kind: string; path?: string; chunk?: unknown }[] = [];
    native.invoke.mockImplementation(async (command: string, args?: { payload: (typeof stages)[number] }) => {
      if (command === 'desktop_workspace_metadata') return {};
      if (command === 'desktop_save_backup') {
        stages.push({ kind: command });
        if (result) throw new Error(result);
        return result;
      }
      if (!args || command !== 'rxdb_desktop_request') throw new Error(`Unexpected command: ${command}`);
      const { kind, path, chunk } = args.payload;
      stages.push({ kind, ...(path && { path }), ...(chunk !== undefined && { chunk }) });
      if (kind === 'file.open')
        return { kind, result: { sessionId: 'file-session', protocolVersion: DESKTOP_HOST_PROTOCOL_VERSION } };
      if (kind === 'file.writeBegin') return { kind, result: { writeId: 'staged-write' } };
      return { kind };
    });
    const backend = await createTauriDesktopBackend();
    const write = backend.saveBackup(new Blob(['abc']));
    if (result) await expect(write).rejects.toThrow(result);
    else await expect(write).resolves.toBe(false);
    expect(stages).toEqual([
      { kind: 'file.open' },
      { kind: 'file.mkdir', path: 'aiao-desktop-backup-export' },
      { kind: 'file.writeBegin', path: 'aiao-desktop-backup-export/archive' },
      { kind: 'file.writeChunk', chunk: { $u8: 'YWJj' } },
      { kind: 'file.writeCommit' },
      { kind: 'desktop_save_backup' },
      { kind: 'file.remove', path: 'aiao-desktop-backup-export/archive' },
      { kind: 'file.close' }
    ]);
    expect(native.invoke).toHaveBeenCalledWith('desktop_save_backup');
  });

  it('原生库拒绝过期 schema 的事务，不接触宿主', async () => {
    vi.stubEnv('DEV', false);
    const database = createDesktopDatabase('/', { native: await createTauriDesktopBackend() });
    native.invoke.mockClear();
    const transaction = vi.spyOn(AiaoRxAdapterTauri.prototype, 'transaction');
    try {
      const adapter = await database.getAdapter(desktopBackendOf(database).name);
      schemaGuardOf(database).enable({
        readRecord: async () => ({ version: DESKTOP_SCHEMA_VERSION + 1, build: '', upgradedAt: 1 })
      } as never);
      await expect(adapter.transaction(async () => 'x')).rejects.toBeInstanceOf(DesktopSchemaStaleError);
      expect(transaction).not.toHaveBeenCalled();
      expect(native.invoke).not.toHaveBeenCalled();
    } finally {
      await database.destroy();
    }
  });
});
