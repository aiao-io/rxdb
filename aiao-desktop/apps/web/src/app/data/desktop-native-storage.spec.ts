import { RxDBAdapterTauri } from '@aiao/rxdb-adapter-tauri';
import { checkOPFSAvailable } from '@aiao/utils';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { createDesktopDatabase, desktopBackendOf, schemaGuardOf } from './desktop-database';
import { DesktopSchemaStaleError } from './schema-guard';
import { DESKTOP_SCHEMA_VERSION } from './schema-version';

const native = vi.hoisted(() => ({ invoke: vi.fn(), listen: vi.fn() }));
vi.mock('@tauri-apps/api/core', () => ({ invoke: native.invoke }));
vi.mock('@tauri-apps/api/event', () => ({ listen: native.listen }));
vi.mock('@aiao/utils', async importOriginal => ({
  ...(await importOriginal<typeof import('@aiao/utils')>()),
  checkOPFSAvailable: vi.fn(async () => false)
}));

afterEach(() => {
  vi.clearAllMocks();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe('安装版原生存储', () => {
  it('按打包来源选存储，远程站点和浏览器的 localhost 不装载原生桥', async () => {
    const { isNativeDesktop } = await import('./desktop-runtime');
    vi.stubGlobal('__TAURI_INTERNALS__', {});
    expect(isNativeDesktop('tauri://localhost')).toBe(true);
    expect(isNativeDesktop('http://tauri.localhost')).toBe(true);
    expect(isNativeDesktop('https://tauri.localhost')).toBe(true);
    expect(isNativeDesktop('http://localhost:4410')).toBe(false);
    expect(isNativeDesktop('https://desktop.aiao.io')).toBe(false);
    vi.unstubAllGlobals();
    expect(isNativeDesktop('http://tauri.localhost')).toBe(false);
  });

  it('原生文件与 SQLite 共用宿主，拒绝后不探测 OPFS 或切换存储后端', async () => {
    vi.stubEnv('DEV', false);
    native.invoke.mockImplementation(async command => {
      if (command === 'desktop_workspace_path') return '/app/workspace';
      throw new Error('Native disk denied');
    });
    const database = createDesktopDatabase('/', { native: true });
    try {
      const backend = desktopBackendOf(database);
      expect(backend.name).toBe('sqlite-tauri');
      expect(backend.kind).toBe('tauri');
      const adapter = await database.getAdapter(backend.name);
      expect(adapter).toBeInstanceOf(RxDBAdapterTauri);
      expect(adapter).toHaveProperty('databaseName', 'aiao-desktop.sqlite');
      await expect(backend.workspacePath()).resolves.toBe('/app/workspace');
      const files = backend.filesystem('aiao-desktop-files');
      try {
        await expect(files.ensureRoot()).rejects.toThrow();
        expect(native.invoke.mock.calls.map(([command]) => command)).toEqual([
          'desktop_workspace_path', 'rxdb_desktop_request'
        ]);
        expect(checkOPFSAvailable).not.toHaveBeenCalled();
      } finally {
        files.dispose();
      }
    } finally {
      await database.destroy();
    }
  });

  it('原生库拒绝过期 schema 的事务，不接触宿主', async () => {
    vi.stubEnv('DEV', false);
    const database = createDesktopDatabase('/', { native: true });
    const transaction = vi.spyOn(RxDBAdapterTauri.prototype, 'transaction');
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
