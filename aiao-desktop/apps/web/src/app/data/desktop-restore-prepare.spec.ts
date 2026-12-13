import type { AiaoRx } from '@aiao/rx';
import { AiaoRxAdapterSqlite } from '@aiao/rx-adapter-sqlite-wasm';
import { describe, expect, it, vi } from 'vitest';

import { SEED_VERSION } from '../disk/disk-volume';
import { encodeDesktopBackup } from './desktop-backup-archive';
import { prepareDesktopGeneration } from './desktop-restore-prepare';
import type { AuditedDesktopFile } from './desktop-storage-audit';
import { DESKTOP_SCHEMA_VERSION } from './schema-version';
import { SystemPreference } from './system-preference.entity';

const { probe } = vi.hoisted(() => ({ probe: vi.fn<() => Promise<import('./schema-version').SchemaProbe>>() }));
vi.mock('./schema-probe', () => ({ probeSchema: probe }));

async function fixture() {
  const blob = new Blob(['body']);
  const archive = await encodeDesktopBackup({
    schema: DESKTOP_SCHEMA_VERSION,
    createdAt: '2026-12-02T00:00:00.000Z',
    sourceOrigin: 'https://desktop.example',
    database: new Blob(['database']),
    files: [{ path: ['blobs', 'stored'], blob }]
  });
  const phases: string[] = [];
  const order = (phase: string) => phases.push(phase);
  const restore = vi.fn(async (bytes: ReadableStream<Uint8Array>) => {
    order('restore');
    expect(await new Response(bytes).text()).toBe('database');
  });
  const prefs = vi.fn(async () => [{ key: 'seed:disk', value: { version: SEED_VERSION, seededAt: 0 } }]);
  const files = vi.fn<() => Promise<AuditedDesktopFile[]>>(async () => [
    { id: 'file', name: 'fixture', parentId: null, type: 'file', contentId: 'stored', size: 4 }
  ]);
  const adapter = Object.assign(Object.create(AiaoRxAdapterSqlite.prototype) as AiaoRxAdapterSqlite, {
    restore,
    connect: vi.fn(async () => order('connect-target')),
    getRepository: vi.fn((entity: unknown) => ({ find: entity === SystemPreference ? prefs : files }))
  });
  const database = {
    connect: vi.fn(async () => order('connect-database')),
    storage: {
      listAllMetas: vi.fn(async () => [{ id: 'stored', opfsPath: 'blobs/stored', size: blob.size }]),
      read: vi.fn(async () => {
        order('read-back');
        return blob;
      })
    }
  };
  let written: Blob | undefined;
  const writer = {
    write: vi.fn(async (value: Blob) => {
      order('write');
      written = value;
    }),
    close: vi.fn(async () => order('close')),
    abort: vi.fn(async () => order('abort'))
  };
  const fs = {
    ensureRoot: vi.fn(async () => order('create-root')),
    openWrite: vi.fn(async () => writer)
  };
  probe.mockReset().mockImplementation(async () => {
    order('probe');
    return {
      hasPreferenceTable: true,
      missing: [],
      recordValue: { version: DESKTOP_SCHEMA_VERSION, build: 'fixture', upgradedAt: 1 }
    };
  });
  return {
    archive,
    restore,
    prefs,
    files,
    database,
    fs,
    writer,
    phases,
    written: () => written,
    run: (input = archive, found: AiaoRxAdapterSqlite = adapter) =>
      prepareDesktopGeneration(
        database as unknown as AiaoRx,
        found,
        fs as unknown as Parameters<typeof prepareDesktopGeneration>[2],
        input
      )
  };
}

describe('恢复代际的共同准备阶段', () => {
  it('先校验，再恢复 SQLite、核对目录和正文，最后读回文件体', async () => {
    const test = await fixture();
    await test.run();
    expect(test.phases).toEqual([
      'restore',
      'connect-target',
      'probe',
      'connect-database',
      'create-root',
      'write',
      'close',
      'read-back'
    ]);
    expect(test.fs.openWrite).toHaveBeenCalledWith('blobs/stored');
    expect(await test.written()?.text()).toBe('body');
  });

  it('损坏归档和非 SQLite 适配器都不写入临时库', async () => {
    const test = await fixture();
    await expect(test.run(new Blob(['bad']))).rejects.toThrow();
    await expect(test.run(test.archive, {} as AiaoRxAdapterSqlite)).rejects.toThrow('restore adapter');
    expect(test.restore).not.toHaveBeenCalled();
  });

  it('库版本或目录不完整时不落文件体', async () => {
    const test = await fixture();
    probe.mockResolvedValueOnce({ hasPreferenceTable: false, missing: [], recordValue: undefined });
    await expect(test.run()).rejects.toThrow('expected desktop schema');
    test.prefs.mockResolvedValueOnce([]);
    await expect(test.run()).rejects.toThrow('unfinished disk operation');
    test.database.storage.listAllMetas.mockResolvedValueOnce([]);
    await expect(test.run()).rejects.toThrow('match the database file list');
    test.files.mockResolvedValueOnce([
      { id: 'file', name: 'no parent', parentId: 'missing', type: 'file', contentId: 'stored', size: 4 }
    ]);
    await expect(test.run()).rejects.toThrow('Invalid parent directory');
    expect(test.fs.ensureRoot).not.toHaveBeenCalled();
  });

  it('写入异常明确失败；同大小但字节不一致的正文也不能提交', async () => {
    const test = await fixture();
    test.writer.write.mockRejectedValueOnce(new Error('disk full'));
    await expect(test.run()).rejects.toThrow('disk full');
    expect(test.writer.abort).toHaveBeenCalled();
    test.database.storage.read.mockResolvedValueOnce(new Blob(['BODY']));
    await expect(test.run()).rejects.toThrow('file verification failed');
  });
});
