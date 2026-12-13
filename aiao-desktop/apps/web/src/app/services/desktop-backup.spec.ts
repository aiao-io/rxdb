import '@angular/compiler';

import { AiaoRxAdapterSqlite } from '@aiao/rx-adapter-sqlite-wasm';
import { AiaoRxAdapterTauri } from '@aiao/rx-adapter-tauri';
import { PlatformLocation } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MAX_DESKTOP_BACKUP_BYTES, decodeDesktopBackup, encodeDesktopBackup } from '../data/desktop-backup-archive';
import { DesktopData } from '../data/desktop-data';
import * as desktopDatabase from '../data/desktop-database';
import { DesktopLocationGuard } from '../data/desktop-location-guard';
import { DESKTOP_SCHEMA_VERSION } from '../data/schema-version';
import { SystemPreference } from '../data/system-preference.entity';
import { configureServices } from '../testing/angular';
import { DesktopBackup } from './desktop-backup';
import { FileSystem } from './file-system';

const { filesystemFactory } = vi.hoisted(() => ({ filesystemFactory: vi.fn() }));
vi.mock('@aiao/rx-plugin-storage', async original => ({
  ...(await original<typeof import('@aiao/rx-plugin-storage')>()),
  createOpfsStorageFilesystem: filesystemFactory
}));

function setup(native = false) {
  const values = new Map<string, string>();
  const localStorage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    }
  };
  vi.stubGlobal('localStorage', localStorage);
  vi.stubGlobal('location', { origin: 'https://desktop.example' });
  const browserStorage = {
    estimate: vi.fn(async () => ({ usage: 20, quota: 100 })),
    persisted: vi.fn(async () => false),
    persist: vi.fn(async () => true),
    getDirectory: vi.fn(async () => ({}))
  };
  vi.stubGlobal('navigator', {
    storage: browserStorage,
    locks: { request: async (_name: string, _options: LockOptions, task: () => Promise<unknown>) => task() }
  });
  const bodies = new Map([
    ['blobs/file', new Blob(['abc'])],
    ['blobs/orphan', new Blob(['old'])],
    ['blobs/interrupted', new Blob(['left'])]
  ]);
  const metas = [
    { id: 'file', opfsPath: 'blobs/file', size: 3 },
    { id: 'orphan', opfsPath: 'blobs/orphan', size: 3 }
  ];
  const rows = [{ id: 'row', parentId: null, name: 'test.txt', type: 'file', contentId: 'file', size: 3 }];
  const order: string[] = [];
  const storage = {
    runExclusive: async <T>(task: () => Promise<T>) => {
      order.push('storage-lock');
      return task();
    },
    listAllMetas: async () => metas,
    read: vi.fn(async (id: string) => bodies.get(`blobs/${id}`) as Blob)
  };
  const adapter = Object.assign(Object.create(AiaoRxAdapterSqlite.prototype) as AiaoRxAdapterSqlite, {
    backup: vi.fn(async (sink: WritableStream<Uint8Array>) => {
      order.push('database-snapshot');
      const writer = sink.getWriter();
      await writer.write(new TextEncoder().encode('database bytes'));
      await writer.close();
    }),
    internalQuery: vi.fn(async (sql: string) => {
      expect(sql).toContain('rxdb$rxdb_change');
      order.push('change-log-cleanup');
      return { results: [] };
    })
  });
  if (native) Object.setPrototypeOf(adapter, AiaoRxAdapterTauri.prototype);
  const database = { storage, getAdapter: vi.fn<() => Promise<AiaoRxAdapterSqlite>>(async () => adapter) };
  const repository = {
    find: vi.fn(async () => rows),
    remove: vi.fn(async (meta: { id: string }) => {
      metas.splice(
        metas.findIndex(item => item.id === meta.id),
        1
      );
    })
  };
  const finishStartup = vi.fn(async () => undefined);
  const preferenceRows: { id: string; key: string; value: unknown }[] = [
    { id: 'pref-seed-disk', key: 'seed:disk', value: { version: 1, seededAt: 0 } },
    { id: 'pref-pairing', key: 'cladue.pairing.v1', value: { port: '4411', code: 'fixed-code-1' } }
  ];
  const preferences = {
    find: vi.fn(async (query?: { where?: unknown }) => {
      const rules = (query?.where as { rules?: { field: string; operator: string; value: unknown }[] } | undefined)
        ?.rules;
      const keyRule = rules?.find(rule => rule.field === 'key' && rule.operator === '=');
      return keyRule ? preferenceRows.filter(row => row.key === keyRule.value) : [...preferenceRows];
    }),
    remove: vi.fn(async (row: { key: string }) => {
      order.push('pairing-removed');
      const index = preferenceRows.findIndex(item => item.key === row.key);
      if (index >= 0) preferenceRows.splice(index, 1);
    }),
    create: vi.fn(async (row: { key: string; value: unknown; id?: string }) => {
      order.push('pairing-restored');
      preferenceRows.push({ id: row.id ?? 'pref-restored', ...row });
    })
  };
  const data = {
    database,
    get ready() {
      return finishStartup();
    },
    repository: async (type: unknown) => (type === SystemPreference ? preferences : repository),
    instantiate: (_type: unknown, value: unknown) => value,
    locationGuard: new DesktopLocationGuard(localStorage),
    tabs: { exclusive: async <T>(task: () => Promise<T>) => task() }
  };
  const filesystem = {
    list: async function* (path: string) {
      if (path === '/') yield { name: 'blobs', kind: 'directory' };
      else for (const key of bodies.keys()) yield { name: key.split('/')[1], kind: 'file' };
    },
    readBlob: async (path: string) => bodies.get(path) as Blob,
    removeFile: vi.fn(async (path: string) => {
      bodies.delete(path);
    }),
    dispose: vi.fn()
  };
  filesystemFactory.mockReturnValue(filesystem);
  const workspacePath = vi.fn(async () => '/app/Aiao Desktop/workspace');
  const saveBackup = vi.fn<(archive: Blob) => Promise<boolean>>(async () => true);
  if (native) {
    const backend: desktopDatabase.DesktopNativeBackend = {
      kind: 'tauri',
      name: 'sqlite-tauri',
      selectionStorage: localStorage,
      adapter: vi.fn(),
      filesystem: () => filesystem as never,
      workspacePath,
      saveBackup,
      discard: vi.fn(),
      erase: vi.fn()
    };
    const resolveBackend = desktopDatabase.desktopBackendOf;
    vi.spyOn(desktopDatabase, 'desktopBackendOf').mockImplementation(db =>
      db === (database as never) ? backend : resolveBackend(db)
    );
  }
  configureServices([
    DesktopBackup,
    { provide: DesktopData, useValue: data },
    {
      provide: FileSystem,
      useValue: {
        run: async <T>(task: () => Promise<T>) => {
          order.push('disk-lock');
          return task();
        }
      }
    },
    { provide: PlatformLocation, useValue: { getBaseHrefFromDOM: () => '/' } }
  ]);
  return {
    backup: TestBed.inject(DesktopBackup),
    storage,
    adapter,
    browserStorage,
    workspacePath,
    saveBackup,
    finishStartup,
    order,
    rows,
    metas,
    bodies,
    filesystem,
    localStorage,
    database,
    repository,
    preferences,
    preferenceRows
  };
}

beforeEach(() => {
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

describe('桌面完整备份服务', () => {
  it('磁盘锁和文件体锁内导出完整数据库与文件，来源和版本可校验', async () => {
    const { backup, order } = setup();
    const blob = await backup.export();
    const decoded = await decodeDesktopBackup(blob, DESKTOP_SCHEMA_VERSION);
    expect(order).toEqual([
      'disk-lock',
      'storage-lock',
      'pairing-removed',
      'change-log-cleanup',
      'database-snapshot',
      'pairing-restored'
    ]);
    expect(decoded.manifest.sourceOrigin).toBe('https://desktop.example');
    expect(await decoded.database.text()).toBe('database bytes');
    expect(decoded.files.length).toBe(2);
    expect((await backup.inspect(blob)).manifest.schema).toBe(DESKTOP_SCHEMA_VERSION);
  });

  it('导出时摘除本机配对凭据行再快照，快照后原样写回', async () => {
    const { backup, preferenceRows, preferences } = setup();
    await backup.export();
    const restored = preferenceRows.find(row => row.key === 'cladue.pairing.v1');
    expect(restored).toMatchObject({ key: 'cladue.pairing.v1', value: { port: '4411', code: 'fixed-code-1' } });
    expect(preferences.remove).toHaveBeenCalledTimes(1);
    expect(preferences.create).toHaveBeenCalledTimes(1);
  });

  it('摘除配对行时一并删除变更日志里该行的全部历史事件（D-33）', async () => {
    const { backup, adapter } = setup();
    await backup.export();
    const internalQuery = vi.mocked(adapter.internalQuery);
    expect(internalQuery).toHaveBeenCalledTimes(1);
    const [sql, bindings] = internalQuery.mock.calls[0] as unknown as [string, (string | number)[]];
    expect(sql).toBe(`DELETE FROM "rxdb$rxdb_change" WHERE "entityId" IN (?, ?)`);
    expect(bindings).toHaveLength(2);
    expect(bindings[0]).toBe('pref-pairing');
    expect(String(bindings[1])).toContain('pref-pairing');
    expect(bindings[1]).not.toBe('pref-pairing');
  });

  it('变更日志清理失败时配对凭据行仍写回，导出报原错误', async () => {
    const { backup, adapter, preferenceRows } = setup();
    vi.mocked(adapter.internalQuery).mockRejectedValueOnce(new Error('database is locked'));
    await expect(backup.export()).rejects.toThrow('database is locked');
    expect(preferenceRows.some(row => row.key === 'cladue.pairing.v1')).toBe(true);
  });

  it('数据库快照失败时变更日志清理已执行、配对凭据行仍写回', async () => {
    const { backup, adapter, preferenceRows } = setup();
    vi.mocked(adapter.backup).mockRejectedValueOnce(new Error('disk full'));
    await expect(backup.export()).rejects.toThrow('disk full');
    expect(vi.mocked(adapter.internalQuery)).toHaveBeenCalledTimes(1);
    expect(preferenceRows.some(row => row.key === 'cladue.pairing.v1')).toBe(true);
  });

  it('数据库快照失败时配对凭据行仍写回，不留在备份外的中间状态', async () => {
    const { backup, adapter, preferenceRows } = setup();
    vi.mocked(adapter.backup).mockRejectedValueOnce(new Error('disk full'));
    await expect(backup.export()).rejects.toThrow('disk full');
    expect(preferenceRows.some(row => row.key === 'cladue.pairing.v1')).toBe(true);
  });

  it('快照后写回配对凭据失败时导出报错说明，不再静默丢失', async () => {
    const { backup, preferences, preferenceRows } = setup();
    vi.mocked(preferences.create).mockRejectedValueOnce(new Error('quota'));
    await expect(backup.export()).rejects.toThrow('could not be restored');
    expect(preferenceRows.some(row => row.key === 'cladue.pairing.v1')).toBe(false);
  });

  it('写回失败为非 Error 值时错误消息不带原因后缀', async () => {
    const { backup, preferences } = setup();
    vi.mocked(preferences.create).mockRejectedValueOnce('quota exhausted');
    await expect(backup.export()).rejects.toThrow(
      /The cladue pairing code could not be restored after the backup snapshot\. Pair cladue again next time you open it\.$/
    );
  });

  it('快照与写回同时失败时备份错误优先传播，写回失败记录到控制台', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    try {
      const { backup, adapter, preferences } = setup();
      vi.mocked(adapter.backup).mockRejectedValueOnce(new Error('disk full'));
      vi.mocked(preferences.create).mockRejectedValueOnce(new Error('quota'));
      await expect(backup.export()).rejects.toThrow('disk full');
      expect(consoleError).toHaveBeenCalledWith(
        'Failed to restore cladue pairing row after backup snapshot',
        expect.any(Error)
      );
    } finally {
      consoleError.mockRestore();
    }
  });

  it('安装版等宿主确认落盘后才报告字节数；取消不报成功，失败不回退下载', async () => {
    const { backup, saveBackup } = setup(true);
    const size = await backup.exportToDisk();
    const archive = saveBackup.mock.calls[0][0];
    expect(size).toBe(archive.size);
    expect((await backup.inspect(archive)).manifest.sourceOrigin).toBe('tauri://localhost');
    saveBackup.mockResolvedValueOnce(false);
    await expect(backup.exportToDisk()).resolves.toBeNull();
    saveBackup.mockRejectedValueOnce(new Error('Permission denied'));
    await expect(backup.exportToDisk()).rejects.toThrow('Permission denied');
  });

  it('数据库超限、存储引用损坏和错误适配器都拒绝导出', async () => {
    const { backup, adapter, rows, database } = setup();
    rows[0].size = 6;
    await expect(backup.export()).rejects.toThrow('First Aid');
    vi.mocked(adapter.backup).mockImplementationOnce(async sink => {
      const writer = sink.getWriter();
      await writer.write({ byteLength: MAX_DESKTOP_BACKUP_BYTES + 1 } as Uint8Array);
      throw new Error('unreachable');
    });
    await expect(backup.export()).rejects.toThrow('256 MiB');
    database.getAdapter.mockResolvedValueOnce({} as AiaoRxAdapterSqlite);
    await expect(backup.export()).rejects.toThrow('adapter');
  });

  it('空间和持久性来自浏览器接口；权限失败明确报告', async () => {
    const { backup, browserStorage } = setup();
    expect(await backup.health()).toEqual({
      kind: 'browser',
      usage: 20,
      quota: 100,
      persisted: false,
      opfs: true,
      error: null
    });
    expect(await backup.persist()).toBe(true);
    browserStorage.getDirectory.mockRejectedValueOnce(new Error('OPFS blocked'));
    expect(await backup.health()).toMatchObject({ opfs: false, error: 'OPFS blocked' });
    browserStorage.estimate.mockResolvedValueOnce({} as StorageEstimate as { usage: number; quota: number });
    expect(await backup.health()).toMatchObject({ usage: null, quota: null });
  });

  it('安装版显示实际目录并保留读库错误，不报告浏览器配额或请求浏览器持久存储', async () => {
    const { backup, browserStorage, workspacePath, finishStartup } = setup(true);
    expect(await backup.health()).toEqual({ kind: 'tauri', path: '/app/Aiao Desktop/workspace', error: null });
    finishStartup.mockRejectedValueOnce(new Error('Native database blocked'));
    expect(await backup.health()).toEqual({
      kind: 'tauri',
      path: '/app/Aiao Desktop/workspace',
      error: 'Native database blocked'
    });
    workspacePath.mockRejectedValueOnce('Native workspace denied');
    expect(await backup.health()).toEqual({ kind: 'tauri', path: null, error: 'Native workspace denied' });
    await expect(backup.persist()).rejects.toThrow();
    expect(browserStorage.getDirectory).not.toHaveBeenCalled();
    expect(browserStorage.estimate).not.toHaveBeenCalled();
    expect(browserStorage.persist).not.toHaveBeenCalled();
  });

  it('安装版档案记下原生来源，不把 WebView Origin 或物理目录记作迁移源', async () => {
    const { backup, database } = setup(true);
    expect((await backup.inspect(await backup.export())).manifest.sourceOrigin).toBe('tauri://localhost');
    expect(database.getAdapter).toHaveBeenCalledWith('sqlite-tauri');
  });

  it('First Aid 查出两类孤儿，修复只删除无引用内容，保留有效文件', async () => {
    const { backup, bodies, metas, filesystem } = setup();
    const report = await backup.check();
    expect(report.orphanMetaIds).toEqual(['orphan']);
    expect(report.orphanPaths).toEqual(['blobs/interrupted']);
    expect(filesystem.removeFile).not.toHaveBeenCalled();
    expect(await backup.check(true)).toMatchObject({ issues: [], orphanMetaIds: [], orphanPaths: [] });
    expect([...bodies.keys()]).toEqual(['blobs/file']);
    expect(metas.map(meta => meta.id)).toEqual(['file']);
    expect(filesystem.dispose).toHaveBeenCalledTimes(2);
  });

  it('引用损坏时拒绝修复，不删除任何无引用内容', async () => {
    const { backup, rows, filesystem, repository } = setup();
    rows[0].size = 100;
    await expect(backup.check(true)).rejects.toThrow('references are damaged');
    expect(repository.remove).not.toHaveBeenCalled();
    expect(filesystem.removeFile).not.toHaveBeenCalled();
  });

  it('修复失败传播错误并释放文件系统，不报告成功', async () => {
    const { backup, filesystem } = setup();
    filesystem.removeFile.mockRejectedValueOnce(new Error('storage denied'));
    await expect(backup.check(true)).rejects.toThrow('storage denied');
    expect(filesystem.dispose).toHaveBeenCalledOnce();
  });

  it('恢复先校验再起 Worker，成功后切换代际，清理中断只针对临时目标', async () => {
    const { backup, localStorage } = setup();
    const messages: { worker?: string; data: unknown }[] = [];
    class WorkerStub {
      onMessage?: (event: MessageEvent) => void;

      constructor(
        _url: URL,
        private readonly options: WorkerOptions
      ) {}

      addEventListener(type: string, listener: (event: MessageEvent) => void) {
        if (type === 'message') this.onMessage = listener;
      }
      postMessage(message: unknown) {
        messages.push({ worker: this.options.name, data: message });
        queueMicrotask(() => this.onMessage?.({ data: { ok: true } } as MessageEvent));
      }
      terminate() {
        /* 子进程替身没有资源。 */
      }
    }
    vi.stubGlobal('Worker', WorkerStub);
    await expect(backup.restore(new Blob(['broken']))).rejects.toThrow();
    expect(messages).toEqual([]);
    const archive = await encodeDesktopBackup({
      schema: DESKTOP_SCHEMA_VERSION,
      createdAt: new Date().toISOString(),
      sourceOrigin: 'https://old.example',
      database: new Blob(['db']),
      files: []
    });
    await backup.restore(archive);
    const active = JSON.parse(localStorage.getItem('aiao-desktop:data-location') ?? '{}').active;
    expect(active).toMatch(/^[a-f0-9]{12}$/);
    localStorage.setItem('aiao-desktop:restore-pending', JSON.stringify({ version: 1, generation: 'abcdef123456' }));
    await backup.cleanupInterruptedRestore();
    expect(messages).toEqual([
      { worker: 'aiao-desktop-restore', data: { generation: active, baseHref: '/', archive } },
      { worker: 'aiao-desktop-restore-discard', data: { generation: 'abcdef123456', baseHref: '/' } }
    ]);
  });
});
