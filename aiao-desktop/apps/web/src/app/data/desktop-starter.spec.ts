import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

import { describe, expect, it, vi } from 'vitest';

import { DATA_LOCATION_KEY, RESTORE_PENDING_KEY, dataLocation } from './desktop-data-location';
import { ERASE_PENDING_KEY } from './desktop-erase';
import { DATA_WRITE_LOCK } from './desktop-location-guard';
import { RESTORE_LOCK } from './desktop-restore';
import {
  STARTER_PENDING_KEY,
  installInitialWorkspace,
  readInitialWorkspaceArchive,
  type InitialWorkspaceHost
} from './desktop-starter';
import { INITIAL_WORKSPACE_SHA256 } from './desktop-starter-version';
import { STARTUP_LOCK } from './tab-sync';

it('随正式构建发放的包与摘要一致，SQLite 和文件体完整', () => {
  const assetUrl = new URL(
    `../../../public/initial-workspace/volume-${INITIAL_WORKSPACE_SHA256}.bin.gz`,
    import.meta.url
  );
  const bytes = gunzipSync(readFileSync(assetUrl));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(INITIAL_WORKSPACE_SHA256);
  const decoded = readInitialWorkspaceArchive(new Uint8Array(bytes).buffer);
  expect(decoded.database.length).toBeGreaterThan(100_000);
  expect(decoded.blobs.length).toBeGreaterThan(30);
});

const blobId = '085d3f8d-cfbd-4ac0-bfaa-7a77491f1d52';
const generation = 'd00d00112233';
const unfinished = 'beef00112233';
const database = new Uint8Array(512);
database.set(new TextEncoder().encode('SQLite format 3\0'));

function asset(manifest: unknown, bodies = new Uint8Array([8, 4])): ArrayBuffer {
  const json = new TextEncoder().encode(JSON.stringify(manifest));
  const output = new Uint8Array(4 + json.length + database.length + bodies.length);
  new DataView(output.buffer).setUint32(0, json.length, true);
  output.set(json, 4);
  output.set(database, 4 + json.length);
  output.set(bodies, 4 + json.length + database.length);
  return output.buffer;
}

const manifest = { version: 1, databaseBytes: 512, blobs: [[blobId, 2]] };

function setup() {
  const values = new Map<string, string>();
  const written = new Map<string, Uint8Array>();
  const acquired: string[] = [];
  const operations: string[] = [];
  const storage = {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => void values.set(key, value),
    removeItem: (key: string) => void values.delete(key)
  };
  const paths = new Set<string>();
  const write = vi.fn<InitialWorkspaceHost['write']>(async (path, bytes) => {
    expect(values.has(STARTER_PENDING_KEY)).toBe(true);
    expect(values.has(DATA_LOCATION_KEY)).toBe(false);
    written.set(path.join('/'), bytes);
  });
  const discard = vi.fn<InitialWorkspaceHost['discard']>(async name => {
    paths.delete(name);
  });
  const load = vi.fn(async () => {
    operations.push('load');
    return readInitialWorkspaceArchive(asset(manifest));
  });
  const host: InitialWorkspaceHost = {
    storage,
    exclusive: async (lock, task) => {
      acquired.push(lock);
      return task();
    },
    isEmpty: async () => paths.size === 0,
    write,
    discard,
    generation: () => generation
  };
  return { host, written, values, paths, write, discard, operations, acquired, load };
}

describe('首次工作区包', () => {
  it('按字节边界读出 SQLite 与文件体', () => {
    const parsed = readInitialWorkspaceArchive(asset(manifest));
    expect(parsed.database).toEqual(database);
    expect(parsed.blobs).toEqual([{ id: blobId, contents: new Uint8Array([8, 4]) }]);
  });

  it.each([
    { ...manifest, version: 2 },
    { ...manifest, databaseBytes: 0 },
    { ...manifest, databaseBytes: 99999 },
    { ...manifest, blobs: [[blobId, 1]] },
    { ...manifest, blobs: [[blobId, -2]] },
    { ...manifest, blobs: [['../existing', 2]] },
    {
      ...manifest,
      blobs: [
        [blobId, 1],
        [blobId, 1]
      ]
    },
    null
  ])('拒绝缺失、越界或重复的内容 %j', schema => {
    expect(() => readInitialWorkspaceArchive(asset(schema))).toThrow();
  });

  it('拒绝过短头、无效 JSON 或非 SQLite 数据库', () => {
    expect(() => readInitialWorkspaceArchive(new ArrayBuffer(1))).toThrow();
    const invalid = new Uint8Array(asset(manifest));
    const manifestLength = new DataView(invalid.buffer).getUint32(0, true);
    invalid[4 + manifestLength] = 0;
    expect(() => readInitialWorkspaceArchive(invalid.buffer)).toThrow();
    invalid[4] = 0;
    expect(() => readInitialWorkspaceArchive(invalid.buffer)).toThrow();
  });
});

describe('首次工作区提交', () => {
  const location = dataLocation(generation);
  it('按锁顺序写入独立代际，再提交指针', async () => {
    const { host, values, written, acquired, operations, load } = setup();
    await expect(installInitialWorkspace(host, load)).resolves.toBe(true);
    expect(acquired).toEqual([RESTORE_LOCK, STARTUP_LOCK, DATA_WRITE_LOCK]);
    expect(operations).toEqual(['load']);
    expect(JSON.parse(values.get(DATA_LOCATION_KEY) ?? '')).toEqual({ version: 1, active: generation, previous: null });
    expect(values.has(STARTER_PENDING_KEY)).toBe(false);
    expect([...written]).toEqual([
      [`${location.databaseName}@0_1.sqlite`, database],
      [`${location.filesRoot}/blobs/${blobId}`, new Uint8Array([8, 4])]
    ]);
  });

  it.each([DATA_LOCATION_KEY, RESTORE_PENDING_KEY, ERASE_PENDING_KEY])('保留现有 `%s`，无需读包', async key => {
    const { host, values, load, write, discard } = setup();
    values.set(key, 'existing-state');
    await expect(installInitialWorkspace(host, load)).resolves.toBe(false);
    expect(values.get(key)).toBe('existing-state');
    expect(load).not.toHaveBeenCalled();
    expect(write).not.toHaveBeenCalled();
    expect(discard).not.toHaveBeenCalled();
  });

  it('保留默认库中的现有文件，无需读包', async () => {
    const { host, paths, load } = setup();
    paths.add('aiao-desktop@0_1.sqlite');
    await expect(installInitialWorkspace(host, load)).resolves.toBe(false);
    expect(load).not.toHaveBeenCalled();
  });

  it('清理未提交的首次工作区后可以重试', async () => {
    const { host, values, paths, load, discard } = setup();
    const previous = dataLocation(unfinished);
    const previousPaths = [`${previous.databaseName}@0_1.sqlite`, previous.filesRoot];
    previousPaths.forEach(path => paths.add(path));
    values.set(STARTER_PENDING_KEY, JSON.stringify({ version: 1, generation: unfinished }));
    await expect(installInitialWorkspace(host, load)).resolves.toBe(true);
    expect(discard.mock.calls.flat().toSorted()).toEqual(previousPaths.toSorted());
    expect(values.has(STARTER_PENDING_KEY)).toBe(false);
  });

  it('已提交的目标保留，残留日志可清理', async () => {
    const { host, values, load, discard } = setup();
    values.set(DATA_LOCATION_KEY, JSON.stringify({ version: 1, active: generation, previous: null }));
    values.set(STARTER_PENDING_KEY, JSON.stringify({ version: 1, generation }));
    await expect(installInitialWorkspace(host, load)).resolves.toBe(false);
    expect(values.has(STARTER_PENDING_KEY)).toBe(false);
    expect(discard).not.toHaveBeenCalled();
  });

  it('等待同批写入结束后再清理失败的代际', async () => {
    const { host, values, write, load, discard } = setup();
    const pending = Promise.withResolvers<void>();
    write.mockImplementation(async path => {
      if (path.length === 1) throw new Error('disk full');
      await pending.promise;
    });
    const outcome = installInitialWorkspace(host, load).catch((error: unknown) => error);
    try {
      await vi.waitFor(() => expect(write).toHaveBeenCalledTimes(2));
      expect(discard).not.toHaveBeenCalled();
      expect(values.has(DATA_LOCATION_KEY)).toBe(false);
    } finally {
      pending.resolve();
    }
    expect(await outcome).toEqual(new Error('disk full'));
    expect(discard).toHaveBeenCalledTimes(2);
    expect(values.size).toBe(0);
  });
});
