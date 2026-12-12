import { RxDB } from '@aiao/rxdb';
import { RxDBAdapterSqlite } from '@aiao/rxdb-adapter-sqlite-wasm';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { FreeformBoard, FreeformStroke } from '../apps/freeform/freeform.entities';
import { MailMessage } from '../apps/mail/mail.entities';
import { Note } from '../apps/notes/notes.entities';
import { PhotoAsset } from '../apps/photos/photos.entities';
import { SafariBookmark, SafariReadingItem } from '../apps/safari/safari.entities';
import { WeatherCity } from '../apps/weather/weather.entities';
import { DesktopFile } from '../disk/desktop-file.entity';
import { CalendarEventRow, CalendarListRow } from '../services/calendar.entities';
import { configureServices } from '../testing/angular';
import { FakeDesktopData, FakeRepository } from '../testing/fake-desktop-data';
import { DesktopData, DesktopDataProblemError, seedMarkerKey } from './desktop-data';
import { createDesktopDatabase, schemaGuardOf, tabSyncOf } from './desktop-database';
import { ERASE_PENDING_KEY, browserEraseHost } from './desktop-erase';
import { DATA_WRITE_LOCK } from './desktop-location-guard';
import { RESTORE_LOCK } from './desktop-restore';
import { adapterInspector } from './desktop-sqlite';
import { DesktopSchemaStaleError } from './schema-guard';
import { probeSchema } from './schema-probe';
import { DESKTOP_SCHEMA_VERSION, SCHEMA_RECORD_KEY, SchemaProbe, runUpgrade } from './schema-version';
import { DATA_DOMAINS, domainOf } from './seeds';
import { SystemPreference } from './system-preference.entity';
import { DISK_LOCK, STARTUP_LOCK, TabSync } from './tab-sync';

vi.mock('./desktop-erase', async original => ({
  ...(await original<typeof import('./desktop-erase')>()),
  browserEraseHost: vi.fn()
}));

vi.mock('./schema-probe', () => ({ probeSchema: vi.fn() }));
/* 探测面在适配器边界模块里（按需加载）：只换掉它，适配器类与类型守卫保持真实现。 */
vi.mock('./desktop-sqlite', async importOriginal => ({
  ...(await importOriginal<typeof import('./desktop-sqlite')>()),
  adapterInspector: vi.fn()
}));
/** 升级默认走真实现；个别用例换成带迁移 SQL 的假升级，验证迁移经事务的 executor 执行。 */
vi.mock('./schema-version', async importOriginal => {
  const actual = await importOriginal<typeof import('./schema-version')>();
  return { ...actual, runUpgrade: vi.fn(actual.runUpgrade) };
});

const NEWER = DESKTOP_SCHEMA_VERSION + 1;
const record = (version: number) => ({ version, build: 'test', upgradedAt: 1 });

/** 探测结果：全新的库、没有版本记录的旧库、已是当前、更新的库、损坏、没有迁移路径。 */
const PROBES = {
  fresh: { hasPreferenceTable: false, recordValue: undefined, missing: [] },
  legacy: { hasPreferenceTable: true, recordValue: undefined, missing: [] },
  current: { hasPreferenceTable: true, recordValue: record(DESKTOP_SCHEMA_VERSION), missing: [] },
  tooNew: { hasPreferenceTable: true, recordValue: record(NEWER), missing: [] },
  garbled: { hasPreferenceTable: true, recordValue: 'garbage', missing: [] },
  missingColumn: { hasPreferenceTable: true, recordValue: record(DESKTOP_SCHEMA_VERSION), missing: ['note.title'] },
  incompatible: { hasPreferenceTable: true, recordValue: record(5), missing: [] }
} as const satisfies Record<string, SchemaProbe>;

interface Scenario {
  readonly probe?: SchemaProbe;
  /** 探测时抛错。 */
  readonly probeError?: unknown;
  /** `adapter.connect()` 失败。 */
  readonly connectError?: unknown;
  /** 库里已有的偏好行。 */
  readonly existing?: readonly { readonly key: string; readonly value: unknown }[];
  /** `getAdapter` 返回的不是 sqlite-wasm 适配器。 */
  readonly notSqlite?: boolean;
  /** 在它落定之前 `adapter.connect()` 一直挂着，模拟库还没就绪。 */
  readonly gate?: Promise<void>;
}

interface WriteLog {
  /** 写的是哪种实体（类名）。 */
  readonly type: string;
  readonly key: unknown;
  readonly inTransaction: boolean;
}

function setup({
  probe = PROBES.fresh,
  probeError,
  connectError,
  existing = [],
  notSqlite = false,
  gate
}: Scenario = {}) {
  vi.stubEnv('DEV', false);
  const rxdb = createDesktopDatabase('/');
  const db = new FakeDesktopData();
  db.table(SystemPreference).seed(existing);

  const order: string[] = [];
  const writes: WriteLog[] = [];
  let depth = 0;
  const tracked = new Set<FakeRepository>();
  const repository = (type: unknown) => {
    const table = db.table(type as never);
    if (!tracked.has(table)) {
      tracked.add(table);
      const create = table.create.bind(table);
      table.create = async entity => {
        const key = (entity as Record<string, unknown>)['key'];
        writes.push({ type: (type as { name: string }).name, key, inTransaction: depth > 0 });
        return create(entity);
      };
    }
    return table;
  };
  const executor = {
    getRepository: repository,
    query: vi.fn(async () => ({ columns: ['name'], rows: [['original_path']], rowsAffected: 0 }))
  };
  const adapter = Object.assign(Object.create(RxDBAdapterSqlite.prototype) as RxDBAdapterSqlite, {
    connect: vi.fn(async () => {
      order.push('adapter.connect');
      await gate;
      if (connectError !== undefined) throw connectError;
    }),
    disconnect: vi.fn(async () => {
      order.push('adapter.disconnect');
    }),
    dropStorage: vi.fn(async () => {
      order.push('adapter.dropStorage');
    }),
    getRepository: vi.fn(repository),
    transaction: vi.fn(async (task: (executor: unknown) => Promise<unknown>) => {
      order.push('transaction');
      depth++;
      try {
        return await task(executor);
      } finally {
        depth--;
      }
    })
  });

  const inspector = { readRecord: vi.fn(async (): Promise<unknown> => undefined) };
  vi.mocked(adapterInspector).mockReturnValue(inspector as never);
  vi.mocked(probeSchema).mockImplementation(async () => {
    order.push('probe');
    if (probeError !== undefined) throw probeError;
    return probe;
  });

  vi.spyOn(rxdb, 'getAdapter').mockResolvedValue((notSqlite ? { name: 'other' } : adapter) as never);
  const connect = vi.spyOn(rxdb, 'connect').mockImplementation(async () => {
    order.push('rxdb.connect');
    return adapter as never;
  });
  const storageInit = vi.spyOn(rxdb.storage, 'init').mockImplementation(async () => {
    order.push('storage.init');
  });
  const instantiate = vi.spyOn(rxdb.entityManager, 'instantiate').mockImplementation(((
    _type: unknown,
    data: object
  ) => ({
    ...data
  })) as never);

  configureServices([DesktopData, { provide: RxDB, useValue: rxdb }]);
  const data = TestBed.inject(DesktopData);
  return { data, rxdb, db, adapter, executor, inspector, order, writes, connect, storageInit, instantiate };
}

/** 等 ready 落定（成功或失败），再让它上面登记的状态回调跑完。 */
async function settled(data: DesktopData): Promise<void> {
  await data.ready.catch(() => undefined);
  await new Promise(resolve => setTimeout(resolve));
}

const rowsOf = (db: FakeDesktopData) => db.table<{ key: string; value: unknown }>(SystemPreference).rows;
const valueOf = (db: FakeDesktopData, key: string): unknown => rowsOf(db).find(row => row.key === key)?.value;

beforeEach(() => {
  const values = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => {
      values.set(key, value);
    },
    removeItem: (key: string) => {
      values.delete(key);
    }
  });
  vi.mocked(adapterInspector).mockReset();
  vi.mocked(probeSchema).mockReset();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe('DesktopData 等待本地操作完成', () => {
  it.each([RESTORE_LOCK, STARTUP_LOCK, DISK_LOCK, DATA_WRITE_LOCK])('退出前等待 %s 已运行的操作提交', async lock => {
    const { data } = setup({ probe: PROBES.current });
    await data.ready;
    const running = Promise.withResolvers<void>();
    const release = Promise.withResolvers<void>();
    const events: string[] = [];
    const operation = navigator.locks.request(
      lock,
      { mode: lock === DATA_WRITE_LOCK ? 'shared' : 'exclusive' },
      async () => {
        running.resolve();
        await release.promise;
        events.push('commit');
      }
    );
    await running.promise;
    const finish = vi.fn(async () => events.push('exit'));
    const exit = data.withWorkspaceIdle(finish);
    try {
      await vi.waitFor(async () => {
        const state = await navigator.locks.query();
        expect(state.pending?.some(item => item.name === lock)).toBe(true);
      });
      expect(finish).not.toHaveBeenCalled();
    } finally {
      release.resolve();
      await Promise.all([operation, exit]);
    }
    expect(events).toEqual(['commit', 'exit']);
  });
});

describe('DesktopData 全新的库', () => {
  it('先只读探测，再连接、准备文件存储，在一个事务里写版本记录；启动时不写任何数据域的种子', async () => {
    const { data, db, order, writes, adapter } = setup({ probe: PROBES.fresh });
    await settled(data);

    expect(order.slice(0, 4)).toEqual(['adapter.connect', 'probe', 'rxdb.connect', 'storage.init']);
    expect(data.state()).toBe('ready');
    expect(data.error()).toBeNull();
    expect(data.problem()).toBeNull();

    expect(valueOf(db, SCHEMA_RECORD_KEY)).toMatchObject({ version: DESKTOP_SCHEMA_VERSION, build: '' });
    expect(writes.find(write => write.key === SCHEMA_RECORD_KEY)?.inTransaction).toBe(true);
    expect(adapter.transaction).toHaveBeenCalledTimes(1);
    expect(rowsOf(db).filter(row => row.key.startsWith('seed:'))).toEqual([]);
    expect(db.table(WeatherCity).rows).toEqual([]);
  });

  it('available() 在库就绪后为 true', async () => {
    const { data } = setup();
    await expect(data.available()).resolves.toBe(true);
  });
});

describe('DesktopData 升级', () => {
  it('此前发布的构建建的库没有版本记录：当作版本 0 升级，补写版本记录，已有的种子标记原样保留，不当作损坏', async () => {
    const { data, db, writes } = setup({
      probe: PROBES.legacy,
      existing: [
        { key: 'accent', value: 'blue' },
        { key: seedMarkerKey('notes'), value: { version: 1, seededAt: 1 } }
      ]
    });
    await settled(data);

    expect(data.state()).toBe('ready');
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toMatchObject({ version: DESKTOP_SCHEMA_VERSION });
    expect(valueOf(db, 'accent')).toBe('blue');
    expect(writes.find(write => write.key === SCHEMA_RECORD_KEY)?.inTransaction).toBe(true);
    expect(
      rowsOf(db)
        .filter(row => row.key.startsWith('seed:'))
        .map(row => row.key)
    ).toEqual([seedMarkerKey('notes')]);
  });

  it('版本记录行已经存在时就地更新，不建第二行', async () => {
    const { data, db } = setup({
      probe: PROBES.legacy,
      existing: [{ key: SCHEMA_RECORD_KEY, value: record(1) }]
    });
    await settled(data);

    expect(rowsOf(db).filter(row => row.key === SCHEMA_RECORD_KEY)).toHaveLength(1);
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toMatchObject({ version: DESKTOP_SCHEMA_VERSION });
  });

  it('把旧主目录及其系统路径引用就地升级，不改文件体、仓库 ID 或用户文本', async () => {
    const legacy = ['Users', 'prasenjit'];
    const home = ['Users', 'stevejobs'];
    const from = [...legacy, 'Desktop', 'repo'];
    const to = [...home, 'Desktop', 'repo'];
    const other = ['Users', 'prasenjit-backup'];
    const layout = (path: string[]) => ({
      version: 1,
      windows: [{ options: { path: ['Macintosh HD', ...path], nodePath: [...path, 'readme.md'] } }]
    });
    const { data, db } = setup({
      probe: { ...PROBES.legacy, recordValue: record(2026112101) },
      existing: [
        { key: 'finder:recents', value: [from, other] },
        { key: 'disk:pending-batch', value: { version: 1, targets: [from] } },
        { key: 'github:repositories', value: [{ projectId: 'old-repo', rootPath: from, owner: 'prasenjit' }] },
        { key: 'windows:layout:tab', value: layout(from) },
        { key: 'windows:resume', value: layout(from) },
        { key: 'windows:layout:other', value: layout(other) },
        { key: 'user-content', value: legacy }
      ]
    });
    const files = db.table(DesktopFile);
    files.seed([
      { id: 'users', name: 'Users', type: 'folder', parentId: null },
      { id: 'home', name: 'prasenjit', type: 'folder', parentId: 'users' },
      { id: 'other', name: 'prasenjit', type: 'folder', parentId: 'home' },
      { id: 'file', name: 'readme.md', parentId: 'home', contentId: 'same-blob', originalPath: from },
      { id: 'shared', name: 'shared.md', originalPath: other }
    ]);
    const mail = db.table(MailMessage);
    mail.seed([
      { mailbox: 'Inbox', recipient: 'Prasenjit', body: 'Prasenjit wrote this' },
      { mailbox: 'Sent', recipient: 'Prasenjit', body: 'Keep this recipient' }
    ]);

    await settled(data);

    expect(data.state()).toBe('ready');
    expect(files.rows).toEqual([
      expect.objectContaining({ id: 'users', name: 'Users' }),
      expect.objectContaining({ id: 'home', name: 'stevejobs', parentId: 'users' }),
      expect.objectContaining({ id: 'other', name: 'prasenjit', parentId: 'home' }),
      expect.objectContaining({ id: 'file', parentId: 'home', contentId: 'same-blob', originalPath: to }),
      expect.objectContaining({ id: 'shared', originalPath: other })
    ]);
    expect(valueOf(db, 'finder:recents')).toEqual([to, other]);
    expect(valueOf(db, 'disk:pending-batch')).toEqual({ version: 1, targets: [to] });
    expect(valueOf(db, 'github:repositories')).toEqual([{ projectId: 'old-repo', rootPath: to, owner: 'prasenjit' }]);
    expect(valueOf(db, 'windows:layout:tab')).toEqual(layout(to));
    expect(valueOf(db, 'windows:resume')).toEqual(layout(to));
    expect(valueOf(db, 'windows:layout:other')).toEqual(layout(other));
    expect(valueOf(db, 'user-content')).toEqual(legacy);
    expect(mail.rows).toEqual([
      expect.objectContaining({ recipient: 'Steve Jobs', body: 'Prasenjit wrote this' }),
      expect.objectContaining({ recipient: 'Prasenjit', body: 'Keep this recipient' })
    ]);
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toMatchObject({ version: DESKTOP_SCHEMA_VERSION });
  });

  it('新主目录的名字已被占用时停在原版本，不覆盖任何目录', async () => {
    const previous = record(2026112101);
    const { data, db } = setup({
      probe: { ...PROBES.legacy, recordValue: previous },
      existing: [{ key: SCHEMA_RECORD_KEY, value: previous }]
    });
    const files = db.table(DesktopFile);
    const rows = [
      { id: 'users', name: 'Users', type: 'folder', parentId: null },
      { id: 'home', name: 'prasenjit', type: 'folder', parentId: 'users' },
      { id: 'another-folder', name: 'SteveJobs', type: 'folder', parentId: 'users' }
    ];
    files.seed(rows);

    await settled(data);

    expect(data.problem()).toMatchObject({ kind: 'unavailable', message: expect.stringContaining('/Users/stevejobs') });
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toEqual(previous);
    expect(files.rows).toEqual(rows);
  });

  it('迁移步骤经升级事务的 executor 执行 SQL，写版本记录在迁移之后，全在升级的那一个事务里', async () => {
    vi.mocked(runUpgrade).mockImplementationOnce(async (_from, target) => {
      await target.execute('ALTER TABLE note ADD COLUMN pinned INTEGER', [1]);
      await target.writeRecord({ version: DESKTOP_SCHEMA_VERSION, build: '', upgradedAt: 1 });
    });
    const { data, db, executor, adapter } = setup({ probe: PROBES.legacy });
    await settled(data);

    expect(executor.query).toHaveBeenCalledExactlyOnceWith('ALTER TABLE note ADD COLUMN pinned INTEGER', [1]);
    expect(adapter.transaction).toHaveBeenCalledTimes(1);
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toMatchObject({ version: DESKTOP_SCHEMA_VERSION });
    expect(data.state()).toBe('ready');
  });

  it('升级事务里的失败让库保持不可用：版本记录没有推进，也没有任何种子', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.legacy });
    adapter.transaction = vi.fn(async () => {
      throw new Error('upgrade interrupted');
    }) as never;
    await settled(data);

    expect(data.state()).toBe('failed');
    expect(data.problem()).toEqual({ kind: 'unavailable', message: 'upgrade interrupted' });
    expect(valueOf(db, SCHEMA_RECORD_KEY)).toBeUndefined();
    expect(rowsOf(db).filter(row => row.key.startsWith('seed:'))).toEqual([]);
  });
});

describe('DesktopData 已是当前版本', () => {
  it('不再升级，不写版本记录，启动时一个事务也不开', async () => {
    const { data, writes, adapter } = setup({ probe: PROBES.current });
    await settled(data);

    expect(data.state()).toBe('ready');
    expect(writes.some(write => write.key === SCHEMA_RECORD_KEY)).toBe(false);
    expect(adapter.transaction).not.toHaveBeenCalled();
  });
});

describe('DesktopData 数据域的初始数据：首次读取才种（D-18）', () => {
  const markers = (db: FakeDesktopData): string[] =>
    rowsOf(db)
      .filter(row => row.key.startsWith('seed:'))
      .map(row => row.key);

  it('启动完成之后没有任何数据域被种过：没有标记，也没有种子事务', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);

    expect(markers(db)).toEqual([]);
    expect(adapter.transaction).not.toHaveBeenCalled();
    expect(db.table(Note).rows).toEqual([]);
  });

  it('Safari 首次打开时按顺序写入豆包、百度和文心助手的收藏', async () => {
    const { data, db } = setup({ probe: PROBES.current });
    await settled(data);
    await data.ensureSeeded(SafariBookmark);

    expect(db.table(SafariBookmark).rows).toEqual([
      expect.objectContaining({ name: '豆包', url: 'https://www.doubao.com/chat/', position: 0 }),
      expect.objectContaining({ name: '百度', url: 'https://www.baidu.com', position: 1 }),
      expect.objectContaining({ name: '文心助手', url: 'https://wenxin.baidu.com', position: 2 })
    ]);
    expect(valueOf(db, seedMarkerKey('safari'))).toMatchObject({ version: 2 });
  });

  it('Safari 已有收藏升级时替换未改动的旧内置项，复用用户收藏的百度地址并保留阅读列表', async () => {
    const { data, db, adapter } = setup({
      probe: PROBES.current,
      existing: [{ key: seedMarkerKey('safari'), value: { version: 1, seededAt: 1 } }]
    });
    const reading = { url: 'https://example.com/reading', title: '稍后阅读', position: 0 };
    db.table(SafariReadingItem).seed([reading]);
    const bookmarks = db.table(SafariBookmark);
    bookmarks.seed([
      { name: 'Apple', color: '#1d1d1f', url: 'apple.com', position: 0 },
      { id: 'my-wiki', name: '我的维基百科', color: '#636466', url: 'en.wikipedia.org/wiki/MacOS', position: 1 },
      { id: 'my-baidu', name: '我的百度', color: '#8e8e93', url: 'https://www.baidu.com/', position: 8 },
      { id: 'my-site', name: '我的收藏', color: '#8e8e93', url: 'https://example.com', position: 9 }
    ]);
    await settled(data);
    await data.ensureSeeded(SafariBookmark);
    await data.ensureSeeded(SafariReadingItem);

    const rows = await bookmarks.find({ orderBy: [{ field: 'position', sort: 'asc' }] });
    expect(rows).toEqual([
      expect.objectContaining({ name: '豆包', url: 'https://www.doubao.com/chat/', position: 0 }),
      expect.objectContaining({ id: 'my-baidu', name: '我的百度', url: 'https://www.baidu.com/', position: 1 }),
      expect.objectContaining({ name: '文心助手', url: 'https://wenxin.baidu.com', position: 2 }),
      expect.objectContaining({ id: 'my-wiki', name: '我的维基百科', position: 3 }),
      expect.objectContaining({ id: 'my-site', name: '我的收藏', position: 4 })
    ]);
    expect(db.table(SafariReadingItem).rows).toEqual([expect.objectContaining(reading)]);
    expect(valueOf(db, seedMarkerKey('safari'))).toMatchObject({ version: 2 });
    expect(adapter.transaction).toHaveBeenCalledTimes(1);
  });

  it('Photos 升级时只更新原有向日葵样片的来源与署名', async () => {
    const { data, db } = setup({
      probe: PROBES.current,
      existing: [
        { key: seedMarkerKey('photos'), value: { version: 1, seededAt: 1 } },
        { key: 'com.apple.Photos.trash', value: ['seed-sunflower'] }
      ]
    });
    const previous = {
      id: 'seed-sunflower',
      title: 'Sunflower macro wide',
      credit: 'Muhammad Mahdi Karim',
      place: '',
      album: 'Close-ups',
      date: '2009-03-09',
      thumb:
        'https://upload.wikimedia.org/wikipedia/commons/thumb/d/d7/Sunflower_macro_wide.jpg/500px-Sunflower_macro_wide.jpg',
      favourite: true,
      position: 35
    };
    const imported = { ...previous, id: 'imported-sunflower', album: 'Imported', position: -1 };
    const photos = db.table(PhotoAsset);
    photos.seed([previous, imported]);
    await data.ensureSeeded(PhotoAsset);

    expect(photos.rows).toEqual([
      expect.objectContaining({
        ...previous,
        title: 'Sunflower close-up',
        credit: 'Jim Bahn',
        date: '2022-09-27',
        thumb:
          'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/84/Sunflower_close-up1.jpg/500px-Sunflower_close-up1.jpg'
      }),
      expect.objectContaining(imported)
    ]);
    expect(valueOf(db, 'com.apple.Photos.trash')).toEqual(['seed-sunflower']);
    expect(valueOf(db, seedMarkerKey('photos'))).toMatchObject({ version: 2 });
  });

  it('第一次 ensureSeeded(Note) 才种 notes 域：种子和标记在同一个事务里写，标记最后写，别的数据域不受影响', async () => {
    const { data, db, writes } = setup({ probe: PROBES.current });
    await settled(data);
    await data.ensureSeeded(Note);

    expect(db.table(Note).rows.length).toBeGreaterThan(0);
    expect(valueOf(db, seedMarkerKey('notes'))).toMatchObject({ version: 1 });
    const seeded = writes.filter(write => write.type === 'Note' || write.key === seedMarkerKey('notes'));
    expect(seeded.every(write => write.inTransaction)).toBe(true);
    expect(seeded.at(-1)?.key).toBe(seedMarkerKey('notes'));
    expect(markers(db)).toEqual([seedMarkerKey('notes')]);
    expect(db.table(WeatherCity).rows).toEqual([]);
  });

  it('同一个数据域只种一次：并发和之后的 ensureSeeded 都拿到同一个任务，不重复写', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);

    const first = data.ensureSeeded(Note);
    const second = data.ensureSeeded(Note);
    expect(second).toBe(first);
    await first;
    expect(data.ensureSeeded(Note)).toBe(first);
    expect(adapter.transaction).toHaveBeenCalledTimes(1);
    expect(markers(db)).toEqual([seedMarkerKey('notes')]);
  });

  it('同一个数据域的不同实体共享这一次种子（日历有两个实体）', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    await Promise.all([data.ensureSeeded(CalendarListRow), data.ensureSeeded(CalendarEventRow)]);

    expect(adapter.transaction).toHaveBeenCalledTimes(1);
    expect(markers(db)).toEqual([seedMarkerKey('calendar')]);
    expect(db.table(CalendarListRow).rows.length).toBeGreaterThan(0);
    expect(db.table(CalendarEventRow).rows.length).toBeGreaterThan(0);
  });

  it('不同的数据域各种各的：每个域一个事务、一个标记', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    await data.ensureSeeded(Note);
    await data.ensureSeeded(WeatherCity);

    expect(adapter.transaction).toHaveBeenCalledTimes(2);
    expect(markers(db)).toEqual([seedMarkerKey('notes'), seedMarkerKey('weather')]);
    expect(db.table(WeatherCity).rows).toHaveLength(1);
  });

  it('已有种子标记（以前种过）就跳过：不重写，不开事务', async () => {
    const { data, db, adapter } = setup({
      probe: PROBES.current,
      existing: [{ key: seedMarkerKey('notes'), value: { version: 1, seededAt: 1 } }]
    });
    await settled(data);
    await data.ensureSeeded(Note);

    expect(db.table(Note).rows).toEqual([]);
    expect(adapter.transaction).not.toHaveBeenCalled();
    expect(markers(db)).toEqual([seedMarkerKey('notes')]);
  });

  it('天气种子从旧版本升级时只替换仍是初始 Cupertino 的城市', async () => {
    const { data, db, adapter } = setup({
      probe: PROBES.current,
      existing: [{ key: seedMarkerKey('weather'), value: { version: 1, seededAt: 1 } }]
    });
    db.table(WeatherCity).seed([{ name: 'Cupertino', latitude: 37.323, longitude: -122.0322, position: 0 }]);
    await settled(data);
    await data.ensureSeeded(WeatherCity);

    expect(db.table(WeatherCity).rows).toEqual([
      expect.objectContaining({ name: 'Beijing', latitude: 39.9042, longitude: 116.4074, position: 0 })
    ]);
    expect(valueOf(db, seedMarkerKey('weather'))).toMatchObject({ version: 2 });
    expect(adapter.transaction).toHaveBeenCalledTimes(1);
  });

  it('天气种子升级不覆盖用户已经修改过的城市', async () => {
    const { data, db } = setup({
      probe: PROBES.current,
      existing: [{ key: seedMarkerKey('weather'), value: { version: 1, seededAt: 1 } }]
    });
    db.table(WeatherCity).seed([{ name: 'Tokyo', latitude: 35.68, longitude: 139.69, position: 0 }]);
    await settled(data);
    await data.ensureSeeded(WeatherCity);

    expect(db.table(WeatherCity).rows).toEqual([
      expect.objectContaining({ name: 'Tokyo', latitude: 35.68, longitude: 139.69, position: 0 })
    ]);
    expect(valueOf(db, seedMarkerKey('weather'))).toMatchObject({ version: 2 });
  });

  it('没有数据域的实体（系统偏好、磁盘文件行、Freeform 看板和旧笔迹）立即完成，什么也不写', async () => {
    const { data, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    for (const entity of [SystemPreference, DesktopFile, FreeformBoard, FreeformStroke]) {
      expect(domainOf(entity)).toBeUndefined();
      await expect(data.ensureSeeded(entity)).resolves.toBeUndefined();
    }
    expect(adapter.transaction).not.toHaveBeenCalled();
  });

  it('没有数据域的实体连库就绪都不用等', async () => {
    let open: () => void = () => undefined;
    const gate = new Promise<void>(resolve => (open = resolve));
    const { data } = setup({ gate });
    await expect(data.ensureSeeded(SystemPreference)).resolves.toBeUndefined();
    expect(data.state()).toBe('connecting');
    open();
    await settled(data);
  });

  it('库还没就绪时，有数据域的实体先等库，就绪之后才种', async () => {
    let open: () => void = () => undefined;
    const gate = new Promise<void>(resolve => (open = resolve));
    const { data, db, adapter } = setup({ gate, probe: PROBES.current });
    let done = false;
    const pending = data.ensureSeeded(WeatherCity).then(() => {
      done = true;
    });

    await new Promise(resolve => setTimeout(resolve));
    expect(done).toBe(false);
    expect(adapter.transaction).not.toHaveBeenCalled();
    open();
    await pending;
    expect(db.table(WeatherCity).rows).toHaveLength(1);
  });

  it('库起不来时 ensureSeeded 拒绝并带上同一个原因，不装载种子；没有数据域的实体照样立即完成', async () => {
    const weather = DATA_DOMAINS.find(domain => domain.domain === 'weather');
    if (!weather) throw new Error('应该有 weather 数据域');
    const load = vi.spyOn(weather, 'load');
    const { data } = setup({ probe: PROBES.tooNew });

    await expect(data.ensureSeeded(WeatherCity)).rejects.toBeInstanceOf(DesktopDataProblemError);
    await expect(data.ensureSeeded(SystemPreference)).resolves.toBeUndefined();
    expect(load).not.toHaveBeenCalled();
  });

  it('装载种子失败（比如动态导入的分块没拉到）：不留标记，下一次读取重试并种成功', async () => {
    const weather = DATA_DOMAINS.find(domain => domain.domain === 'weather');
    if (!weather) throw new Error('应该有 weather 数据域');
    vi.spyOn(weather, 'load').mockRejectedValueOnce(new Error('chunk failed'));
    const { data, db } = setup({ probe: PROBES.current });
    await settled(data);

    await expect(data.ensureSeeded(WeatherCity)).rejects.toThrow('chunk failed');
    expect(markers(db)).toEqual([]);
    await expect(data.ensureSeeded(WeatherCity)).resolves.toBeUndefined();
    expect(markers(db)).toEqual([seedMarkerKey('weather')]);
    expect(db.table(WeatherCity).rows).toHaveLength(1);
  });

  it('写种子的事务失败：失败不影响别的数据域，下一次读取重试', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    vi.mocked(adapter.transaction as unknown as (task: unknown) => Promise<unknown>).mockRejectedValueOnce(
      new Error('disk full')
    );

    await expect(data.ensureSeeded(WeatherCity)).rejects.toThrow('disk full');
    expect(markers(db)).toEqual([]);
    await data.ensureSeeded(Note);
    await data.ensureSeeded(WeatherCity);
    expect(markers(db)).toEqual([seedMarkerKey('notes'), seedMarkerKey('weather')]);
  });

  it('repository(实体) 先保证它所属的数据域已种过，再返回仓储；没有数据域的实体不触发任何种子', async () => {
    const { data, db } = setup({ probe: PROBES.current });
    await settled(data);

    await data.repository(SystemPreference);
    expect(markers(db)).toEqual([]);
    const repository = await data.repository(WeatherCity);
    expect(repository).toBe(db.table(WeatherCity));
    expect(db.table(WeatherCity).rows).toHaveLength(1);
    expect(markers(db)).toEqual([seedMarkerKey('weather')]);
  });

  it('transaction() 不触发种子：它在事务里自己决定读写什么', async () => {
    const { data, db } = setup({ probe: PROBES.current });
    await settled(data);
    await data.transaction(async () => 'x');
    expect(markers(db)).toEqual([]);
  });
});

describe('DesktopData 不能打开的库', () => {
  it('比本构建更新的库（降级保护）：不连接、不写库，问题是 too-new', async () => {
    const { data, connect, storageInit, adapter } = setup({ probe: PROBES.tooNew });
    await expect(data.ready).rejects.toBeInstanceOf(DesktopDataProblemError);
    await settled(data);

    expect(data.problem()).toEqual({ kind: 'too-new', found: NEWER, current: DESKTOP_SCHEMA_VERSION });
    expect(data.state()).toBe('failed');
    expect(data.error()).toBe('桌面的本地数据不可用：too-new');
    expect(connect).not.toHaveBeenCalled();
    expect(storageInit).not.toHaveBeenCalled();
    expect(adapter.transaction).not.toHaveBeenCalled();
    expect(adapter.connect).toHaveBeenCalledTimes(1);
  });

  it('版本记录无法解析：问题是 corrupt，不连接', async () => {
    const { data, connect } = setup({ probe: PROBES.garbled });
    await settled(data);

    expect(data.problem()).toEqual({ kind: 'corrupt', reason: '库里的版本记录无法解析', missing: [] });
    expect(data.state()).toBe('failed');
    expect(connect).not.toHaveBeenCalled();
  });

  it('版本与本构建一致却缺表缺列：问题是 corrupt，列出缺的东西，不静默修补', async () => {
    const { data, connect } = setup({ probe: PROBES.missingColumn });
    await settled(data);

    expect(data.problem()).toMatchObject({ kind: 'corrupt', missing: ['note.title'] });
    expect(connect).not.toHaveBeenCalled();
  });

  it('没有迁移路径的旧版本：问题是 incompatible', async () => {
    const { data, connect } = setup({ probe: PROBES.incompatible });
    await settled(data);

    expect(data.problem()).toEqual({ kind: 'incompatible', from: 5 });
    expect(connect).not.toHaveBeenCalled();
  });

  it('available() 在库不可用时为 false，并且不抛拒绝', async () => {
    const { data } = setup({ probe: PROBES.tooNew });
    await expect(data.available()).resolves.toBe(false);
  });

  it('repository() 与 transaction() 等库就绪；库起不来时拒绝并带上同一个原因', async () => {
    const { data } = setup({ probe: PROBES.tooNew });
    await expect(data.repository(WeatherCity)).rejects.toBeInstanceOf(DesktopDataProblemError);
    await expect(data.transaction(async () => 1)).rejects.toBeInstanceOf(DesktopDataProblemError);
  });
});

describe('DesktopData 其余打不开的情况', () => {
  it('存储连不上：问题是 unavailable，带原因，不连接', async () => {
    const { data, connect } = setup({ connectError: new Error('OPFS is unavailable') });
    await settled(data);

    expect(data.problem()).toEqual({ kind: 'unavailable', message: 'OPFS is unavailable' });
    expect(data.error()).toBe('OPFS is unavailable');
    expect(data.state()).toBe('failed');
    expect(connect).not.toHaveBeenCalled();
  });

  it('探测本身出错、或抛出的不是 Error 时，同样归为 unavailable', async () => {
    const probing = setup({ probeError: new Error('disk I/O error') });
    await settled(probing.data);
    expect(probing.data.problem()).toEqual({ kind: 'unavailable', message: 'disk I/O error' });

    const plain = setup({ connectError: 'boom' });
    await settled(plain.data);
    expect(plain.data.problem()).toEqual({ kind: 'unavailable', message: 'boom' });
  });

  it('适配器不是 sqlite-wasm：报错，归为 unavailable', async () => {
    const { data } = setup({ notSqlite: true });
    await settled(data);
    expect(data.problem()).toEqual({ kind: 'unavailable', message: '桌面的本地适配器不是 sqlite-wasm' });
  });

  it('启动写库时撞上写前守卫（另一个标签页已升级）：问题是 stale', async () => {
    const { data, adapter } = setup({ probe: PROBES.legacy });
    adapter.transaction = vi.fn(async () => {
      throw new DesktopSchemaStaleError(NEWER, DESKTOP_SCHEMA_VERSION);
    }) as never;
    await settled(data);

    expect(data.problem()).toEqual({ kind: 'stale', found: NEWER, current: DESKTOP_SCHEMA_VERSION });
  });
});

describe('DesktopData 写前守卫', () => {
  it('启动成功后启用守卫：之后每次写库前读版本记录', async () => {
    const { data, rxdb, inspector } = setup();
    await settled(data);

    expect(inspector.readRecord).not.toHaveBeenCalled();
    await schemaGuardOf(rxdb).assertWritable();
    expect(inspector.readRecord).toHaveBeenCalledTimes(1);
  });

  it('启动失败时守卫保持未启用', async () => {
    const { data, rxdb, inspector } = setup({ probe: PROBES.tooNew });
    await settled(data);

    await schemaGuardOf(rxdb).assertWritable();
    expect(inspector.readRecord).not.toHaveBeenCalled();
  });

  it('运行期间另一个标签页把库升级了：守卫拒绝写入，问题变成 stale', async () => {
    const { data, rxdb, inspector } = setup();
    await settled(data);
    expect(data.problem()).toBeNull();

    inspector.readRecord.mockResolvedValue(record(NEWER));
    await expect(schemaGuardOf(rxdb).assertWritable()).rejects.toBeInstanceOf(DesktopSchemaStaleError);
    expect(data.problem()).toEqual({ kind: 'stale', found: NEWER, current: DESKTOP_SCHEMA_VERSION });
    expect(data.state()).toBe('ready');
  });
});

describe('DesktopData 读写入口', () => {
  it('repository() 等库就绪后，经连上的适配器取仓储', async () => {
    const { data, db, connect } = setup();
    const repository = await data.repository(WeatherCity);
    expect(repository).toBe(db.table(WeatherCity));
    expect(connect).toHaveBeenLastCalledWith('sqlite-wasm');
  });

  it('库还没就绪时 repository() 先等着，就绪后再取仓储', async () => {
    let open: () => void = () => undefined;
    const gate = new Promise<void>(resolve => (open = resolve));
    const { data, db } = setup({ gate });
    let arrived = false;
    const pending = data.repository(WeatherCity).then(repository => {
      arrived = true;
      return repository;
    });

    await new Promise(resolve => setTimeout(resolve));
    expect(data.state()).toBe('connecting');
    expect(arrived).toBe(false);
    open();
    expect(await pending).toBe(db.table(WeatherCity));
  });

  it('transaction() 在适配器的事务里执行回调并返回结果', async () => {
    const { data, order } = setup({ probe: PROBES.current });
    await settled(data);
    const result = await data.transaction(async executor => {
      expect(executor).toBeDefined();
      return 'done';
    });
    expect(result).toBe('done');
    expect(order.at(-1)).toBe('transaction');
  });

  it('instantiate 交给 RxDB 的实体管理器，database 暴露底层 RxDB', async () => {
    const { data, rxdb, instantiate } = setup();
    expect(data.database).toBe(rxdb);
    expect(data.instantiate(WeatherCity, { name: 'Oslo' })).toEqual({ name: 'Oslo' });
    expect(instantiate).toHaveBeenLastCalledWith(WeatherCity, { name: 'Oslo' });
  });
});

describe('DesktopData.eraseLocalData', () => {
  function eraseHost() {
    const host = {
      listFiles: vi.fn(async () => ['aiao-desktop@0_1.sqlite', 'aiao-desktop-files']),
      removeFile: vi.fn<(name: string) => Promise<void>>(async () => undefined),
      listDatabases: vi.fn(async () => []),
      removeDatabase: vi.fn<(name: string) => Promise<void>>(async () => undefined)
    };
    vi.mocked(browserEraseHost).mockReturnValue(host);
    return host;
  }

  it('断开后清理全部桌面代际，日志完成后删除', async () => {
    const { data, order } = setup();
    await settled(data);
    const host = eraseHost();
    host.removeFile.mockImplementation(async () => {
      order.push('removeEntry');
    });
    order.length = 0;
    await data.eraseLocalData();
    expect(order).toEqual(['adapter.disconnect', 'removeEntry', 'removeEntry']);
    expect(host.removeFile.mock.calls).toEqual([['aiao-desktop@0_1.sqlite'], ['aiao-desktop-files']]);
    expect(localStorage.getItem(ERASE_PENDING_KEY)).toBeNull();
  });

  it('删除失败保留意图，启动时先继续清理再连接数据库', async () => {
    const { data } = setup();
    await settled(data);
    const host = eraseHost();
    host.removeFile.mockRejectedValueOnce(new Error('busy'));
    await expect(data.eraseLocalData()).rejects.toThrow('busy');
    expect(localStorage.getItem(ERASE_PENDING_KEY)).not.toBeNull();
    const reopened = setup();
    host.removeFile.mockImplementation(async () => {
      reopened.order.push('removeEntry');
    });
    await settled(reopened.data);
    expect(reopened.order.slice(0, 3)).toEqual(['removeEntry', 'removeEntry', 'adapter.connect']);
    expect(localStorage.getItem(ERASE_PENDING_KEY)).toBeNull();
  });

  it('断开失败不删除仍被占用的数据，留下可重试的意图', async () => {
    const { data, adapter } = setup();
    await settled(data);
    const host = eraseHost();
    vi.mocked(adapter.disconnect).mockRejectedValueOnce(new Error('still busy'));
    await expect(data.eraseLocalData()).rejects.toThrow('still busy');
    expect(host.removeFile).not.toHaveBeenCalled();
    expect(localStorage.getItem(ERASE_PENDING_KEY)).not.toBeNull();
    await data.eraseLocalData();
    expect(localStorage.getItem(ERASE_PENDING_KEY)).toBeNull();
  });

  it('适配器错误不删除数据，坏活动指针允许用户重新确认抹除', async () => {
    const { data } = setup({ notSqlite: true });
    await settled(data);
    const host = eraseHost();
    await expect(data.eraseLocalData()).rejects.toThrow('桌面的本地适配器不是 sqlite-wasm');
    expect(host.removeFile).not.toHaveBeenCalled();
  });

  it('localStorage 不可用也能抹掉：记不了意图就强制删除本产品数据', async () => {
    const { data } = setup();
    await settled(data);
    const host = eraseHost();
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('denied');
      },
      setItem: () => {
        throw new Error('denied');
      },
      removeItem: () => {
        throw new Error('denied');
      }
    });
    try {
      await data.eraseLocalData();
    } finally {
      vi.unstubAllGlobals();
    }
    expect(host.removeFile.mock.calls).toEqual([['aiao-desktop@0_1.sqlite'], ['aiao-desktop-files']]);
    expect(host.listDatabases).toHaveBeenCalled();
  });
});

describe('DesktopData 多标签页（ADESK-US-105）', () => {
  /**
   * 记录进出锁的 Web Locks 替身：只数桌面自己的锁（`aiao-desktop-` 开头），任务一进锁加一，出锁减一。
   * RxDB 的主标签页选举也用 Web Locks 且整个页面生命周期都占着，不在统计里。
   */
  function trackLocks() {
    const state = { held: 0, requests: [] as string[] };
    vi.stubGlobal('navigator', {
      locks: {
        request: async (name: string, task: () => Promise<unknown>) => {
          if (!name.startsWith('aiao-desktop-')) return task();
          state.requests.push(name);
          state.held++;
          try {
            return await task();
          } finally {
            state.held--;
          }
        }
      }
    });
    return state;
  }

  it('tabs 是 createDesktopDatabase 给这个库配的跨标签页协调，每个库一份', async () => {
    const { data, rxdb } = setup({ probe: PROBES.current });
    await settled(data);
    expect(data.tabs).toBe(tabSyncOf(rxdb));
    expect(data.tabs).toBeInstanceOf(TabSync);
  });

  it('启动持有启动锁，改动旧库时再持有磁盘锁，避免与正在存盘的旧标签页交错', async () => {
    const lock = trackLocks();
    const { data, order, adapter } = setup({ probe: PROBES.fresh });
    const held: Record<string, number> = {};
    const connect = adapter.connect;
    adapter.connect = vi.fn(async () => {
      held['connect'] = lock.held;
      await connect();
    }) as never;
    const transaction = adapter.transaction;
    adapter.transaction = vi.fn(async (...args: Parameters<typeof transaction>) => {
      held['upgrade'] = lock.held;
      return transaction(...args);
    }) as never;
    await settled(data);

    expect(lock.requests).toEqual(['aiao-desktop-start', 'aiao-desktop-disk']);
    expect(held).toEqual({ connect: 1, upgrade: 2 });
    expect(order.slice(0, 4)).toEqual(['adapter.connect', 'probe', 'rxdb.connect', 'storage.init']);
    expect(lock.held).toBe(0);
  });

  it('启动失败时照样放锁，原因原样交给 ready', async () => {
    const lock = trackLocks();
    const { data } = setup({ connectError: new Error('OPFS busy') });
    await expect(data.ready).rejects.toThrow('OPFS busy');
    await settled(data);
    expect(lock.held).toBe(0);
    expect(data.problem()).toEqual({ kind: 'unavailable', message: 'OPFS busy' });
  });

  it('种子在这个数据域自己的锁里「查标记再写」：两个标签页同时第一次读同一个域，后到的看到标记就跳过', async () => {
    const { data, db, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    const lock = trackLocks();
    const transaction = adapter.transaction;
    const held: number[] = [];
    adapter.transaction = vi.fn(async (...args: Parameters<typeof transaction>) => {
      held.push(lock.held);
      return transaction(...args);
    }) as never;

    await data.ensureSeeded(Note);
    expect(lock.requests).toEqual(['aiao-desktop-seed:notes']);
    expect(held).toEqual([1]);
    expect(valueOf(db, seedMarkerKey('notes'))).toMatchObject({ version: 1 });

    /* 另一个标签页（同一个库）随后也第一次读 notes：标记已在，不再开事务。 */
    const second = setup({
      probe: PROBES.current,
      existing: [{ key: seedMarkerKey('notes'), value: { version: 1, seededAt: 1 } }]
    });
    await settled(second.data);
    await second.data.ensureSeeded(Note);
    expect(second.adapter.transaction).not.toHaveBeenCalled();
  });

  it('不同数据域的种子用不同的锁，互不排队', async () => {
    const lock = trackLocks();
    const { data } = setup({ probe: PROBES.current });
    await settled(data);
    lock.requests.length = 0;
    await Promise.all([data.ensureSeeded(Note), data.ensureSeeded(WeatherCity)]);
    expect(lock.requests.sort()).toEqual(['aiao-desktop-seed:notes', 'aiao-desktop-seed:weather']);
  });

  it('dataVersion 读适配器连接的 PRAGMA data_version：别的标签页提交写入时它才变', async () => {
    const { data, adapter } = setup({ probe: PROBES.current });
    await settled(data);
    adapter.internalQuery = vi.fn(async () => ({ results: [{ rows: [[7]] }] })) as never;
    await expect(data.dataVersion()).resolves.toBe(7);
    expect(adapter.internalQuery).toHaveBeenCalledExactlyOnceWith('PRAGMA data_version');

    adapter.internalQuery = vi.fn(async () => ({ results: [{ rows: [] }] })) as never;
    await expect(data.dataVersion()).rejects.toThrow('PRAGMA data_version 应该返回数字');
  });
});
