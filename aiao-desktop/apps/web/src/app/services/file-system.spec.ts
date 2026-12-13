import { ErrorHandler } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DESKTOP_APP_MANIFESTS } from '../apps/app-manifests';
import { DesktopData } from '../data/desktop-data';
import { Preferences } from '../data/preferences';
import { SystemPreference } from '../data/system-preference.entity';
import { TabSync } from '../data/tab-sync';
import { LEGACY_APP_IDS, bundleDirName } from '../disk/application-projection';
import { DesktopFile } from '../disk/desktop-file.entity';
import { DESKTOP, DISK_ROOTS, DiskPath, HOME, TRASH } from '../disk/disk-path';
import { DiskError } from '../disk/disk-store';
import { SEED_VERSION } from '../disk/disk-volume';
import { infoPlist, parseInfoPlist } from '../disk/formats/plist';
import { AiaoRxDiskStore } from '../disk/rx-disk-store';
import { configureServices } from '../testing/angular';
import { stubLocks } from '../testing/browser';
import {
  FakeDesktopData,
  enforceDesktopFileIndex,
  restoreEntityStubs,
  stubFindAll
} from '../testing/fake-desktop-data';
import { FakeChannelHub, FakeLifecycle } from '../testing/fake-tab-sync';
import { ApplicationCatalog } from './application-catalog';
import { DESKTOP_APPS, applicationManifests } from './desktop-apps';
import { FileSystem, HOME_PATH, PLACES, describeDiskError } from './file-system';
import { ImageThumbnailCache } from './image-thumbnail-cache';

/** 种子里的图片要在浏览器里渲染；Node 里换成固定的字节。 */
vi.mock('./photo-encoder', () => ({ photoEncoder: () => async () => new Uint8Array([0x89, 0x50, 0x4e, 0x47]) }));

const zipLoaded = vi.hoisted(() => vi.fn());
vi.mock('../disk/zip', async importOriginal => {
  zipLoaded();
  return importOriginal<typeof import('../disk/zip')>();
});

const NOW = new Date('2026-07-27T16:34:00Z');
const RECENTS_KEY = 'finder:recents';

interface Options {
  readonly data?: FakeDesktopData;
  readonly readyError?: Error;
  readonly recents?: unknown;
}

function setup({ data = new FakeDesktopData(), readyError, recents }: Options = {}) {
  const locks = stubLocks();
  const files = data.table<DesktopFile>(DesktopFile);
  /* 和生产一样带着 desktop_file_parent_name：同级重名（含只差大小写的）会撞上唯一索引，磁盘层必须在这之前拦下。 */
  enforceDesktopFileIndex(files);
  stubFindAll(DesktopFile, files.rows$);
  if (readyError) data.ready = Promise.reject(readyError);
  const stored = new Map<string, unknown>(recents === undefined ? [] : [[RECENTS_KEY, recents]]);
  const preferences = {
    get: vi.fn((key: string, guard: (value: unknown) => boolean) =>
      guard(stored.get(key)) ? stored.get(key) : undefined
    ),
    set: vi.fn(async (key: string, value: unknown) => {
      stored.set(key, value);
    }),
    update: vi.fn(async (key: string, guard: (value: unknown) => boolean, updater: (current: unknown) => unknown) => {
      const current = stored.get(key);
      stored.set(key, updater(guard(current) ? current : undefined));
    })
  };
  const errors = { handleError: vi.fn() };
  const thumbnails = {
    remove: vi.fn<(id: string) => Promise<void>>().mockResolvedValue(undefined),
    clear: vi.fn<() => Promise<void>>().mockResolvedValue(undefined)
  };
  configureServices([
    FileSystem,
    { provide: ImageThumbnailCache, useValue: thumbnails },
    ApplicationCatalog,
    { provide: DESKTOP_APPS, useValue: DESKTOP_APP_MANIFESTS },
    { provide: DesktopData, useValue: data },
    { provide: Preferences, useValue: preferences },
    { provide: ErrorHandler, useValue: errors }
  ]);
  const fs = TestBed.inject(FileSystem);
  const catalog = TestBed.inject(ApplicationCatalog);
  const changes: (readonly DiskPath[])[] = [];
  fs.changes.subscribe(({ paths }) => changes.push(paths));
  return { fs, catalog, data, files, preferences, locks, changes, errors, thumbnails };
}

/** 推进假时钟：活查询合并同一批写入的 30ms 窗口过去，树才会刷新。 */
const flush = async (): Promise<void> => {
  await vi.advanceTimersByTimeAsync(0);
  await vi.dynamicImportSettled();
  await vi.advanceTimersByTimeAsync(40);
};

/** 挂载并等到目录树就绪。 */
async function mounted(options?: Options) {
  const context = setup(options);
  await flush();
  await context.fs.whenReady();
  return context;
}

const folderNames = (fs: FileSystem, path: DiskPath): string[] =>
  (fs.nodeAt(path)?.children ?? []).map(child => child.name);

describe('首次建立媒体资料库', () => {
  const directory = [...HOME, 'Movies', 'TV'];
  const sample = { name: 'TV Sample.mp4', data: new Uint8Array([1, 2, 3]) };
  const samplePath = [...directory, sample.name];

  it('并发初始化只创建一次，已删除的样片不会被补回', async () => {
    const { fs, changes } = await mounted();
    await Promise.all([fs.initializeFolder(directory, sample), fs.initializeFolder(directory, sample)]);
    await flush();
    expect(folderNames(fs, directory)).toEqual([sample.name]);
    expect(await fs.read(samplePath)).toEqual(sample.data);
    expect(changes).toContainEqual([directory]);

    await fs.moveToTrash(samplePath);
    await fs.initializeFolder(directory, sample);
    await flush();
    expect(folderNames(fs, directory)).toEqual([]);
  });

  it('保留重名文件，允许清理冲突后重新初始化', async () => {
    const { fs } = await mounted();
    await fs.writeText(directory, 'existing');
    await expect(fs.initializeFolder(directory, sample)).rejects.toMatchObject({ code: 'ENOTDIR' });
    expect(await fs.readText(directory)).toBe('existing');
    await fs.moveToTrash(directory);
    await fs.initializeFolder(directory, sample);
    expect(await fs.read(samplePath)).toEqual(sample.data);
  });
});

const infoOf = (dir: string): DiskPath => ['Applications', dir, 'Contents', 'Info.plist'];

/** 预装包的目录名，按清单。 */
const bundleDirs = (): string[] =>
  applicationManifests(DESKTOP_APP_MANIFESTS)
    .map(app => bundleDirName(app))
    .sort((a, b) => a.localeCompare(b));

/**
 * 在 FileSystem 挂载之前，往库里放一块「旧版种子建成」的磁盘：已有完成标记（所以不会重新复制内置内容），
 * /Applications 里是旧的手写包（没有 AiaoAppId），另有用户自己的文件。
 */
async function seedLegacyDisk(data: FakeDesktopData, names: readonly string[]): Promise<AiaoRxDiskStore> {
  const store = new AiaoRxDiskStore({
    repository: () => data.repository(DesktopFile) as never,
    writeEntries: task => task(row => data.table<DesktopFile>(DesktopFile).create(row)),
    instantiate: fields => data.instantiate(DesktopFile, fields) as never,
    storage: () => data.storage as never,
    contentReleased: async () => undefined,
    now: Date.now,
    dataVersion: () => data.dataVersion()
  });
  const encode = (value: string): Uint8Array => new TextEncoder().encode(value);
  for (const name of names) {
    const identifier = `io.aiao.desktop.${name.toLowerCase().replace(/\s+/g, '-')}`;
    await store.write(infoOf(`${name}.app`), encode(infoPlist({ name, identifier, version: '26.0' })));
    await store.write(['Applications', `${name}.app`, 'Contents', 'PkgInfo'], encode('APPL????'));
  }
  data.table(SystemPreference).seed([{ key: 'seed:disk', value: { version: SEED_VERSION, seededAt: NOW.getTime() } }]);
  return store;
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  restoreEntityStubs();
  vi.useRealTimers();
});

describe('FileSystem 挂载', () => {
  it('首次挂载复制内置磁盘并写完成标记，目录树就绪后状态变为 ready', async () => {
    const { fs, data, locks } = setup();
    expect(fs.state()).toBe('mounting');
    expect(fs.root().children).toEqual([]);

    await flush();
    await fs.whenReady();
    expect(fs.state()).toBe('ready');
    expect(fs.error()).toBeNull();
    expect(fs.nodeAt([...DESKTOP, 'prasenx.txt'])).toMatchObject({ name: 'prasenx.txt', kind: 'file' });
    expect(folderNames(fs, ['Applications']).length).toBeGreaterThan(10);
    expect(data.storage.upload).toHaveBeenCalled();
    expect(locks).toHaveBeenCalledWith('aiao-desktop-disk', expect.any(Function));

    const marker = data.table(SystemPreference).rows.find(row => row['key'] === 'seed:disk');
    expect(marker?.['value']).toEqual({ version: SEED_VERSION, seededAt: NOW.getTime() });
  });

  it.each(['首次挂载', '抹掉'])('%s 写入预装包中断，重启重新完成初始化', async phase => {
    const data = new FakeDesktopData();
    const previous = phase === '抹掉' ? await mounted({ data }) : null;
    const original = AiaoRxDiskStore.prototype.createFiles;
    const write = vi.spyOn(AiaoRxDiskStore.prototype, 'createFiles').mockImplementationOnce(async function (
      this: AiaoRxDiskStore,
      files
    ) {
      await original.call(this, files);
      throw new Error('interrupted package write');
    });
    try {
      if (previous) await expect(previous.fs.erase()).rejects.toThrow('interrupted package write');
      else expect((await mounted({ data })).fs.state()).toBe('failed');
      expect(data.table(SystemPreference).rows.some(row => row['key'] === 'seed:disk')).toBe(false);
    } finally {
      write.mockRestore();
    }
    const reopened = await mounted({ data });
    expect(reopened.fs.state()).toBe('ready');
    expect(reopened.catalog.owned().size).toBe(bundleDirs().length);
    expect(data.table(SystemPreference).rows.some(row => row['key'] === 'seed:disk')).toBe(true);
  });

  it('再次挂载同一个库：保留用户的改动，不重新复制内置内容', async () => {
    const first = await mounted();
    await first.fs.newFolder(DESKTOP);
    await first.fs.moveToTrash([...DESKTOP, 'prasenx.txt']);
    await flush();
    const uploads = first.data.storage.upload.mock.calls.length;

    const second = await mounted({ data: first.data });
    expect(folderNames(second.fs, DESKTOP)).toContain('untitled folder');
    expect(folderNames(second.fs, DESKTOP)).not.toContain('prasenx.txt');
    expect(first.data.storage.upload.mock.calls.length).toBe(uploads);
  });

  it('库连不上时状态为 failed 并带原因，whenReady 照样完成；之后的磁盘操作报「不可用」', async () => {
    const { fs } = setup({ readyError: new Error('OPFS is unavailable') });
    await flush();
    await fs.whenReady();
    expect(fs.state()).toBe('failed');
    expect(fs.error()).toBe('OPFS is unavailable');

    await expect(fs.newFolder(DESKTOP)).rejects.toThrow('Macintosh HD is unavailable: OPFS is unavailable');
    await expect(fs.readText([...DESKTOP, 'prasenx.txt'])).rejects.toThrow('Macintosh HD is unavailable');
    await expect(fs.erase()).rejects.toThrow('Macintosh HD is unavailable: OPFS is unavailable');
  });

  it('活查询出错时状态变为 failed', async () => {
    const { fs, files } = await mounted();
    files.fail(new Error('query broke'));
    expect(fs.state()).toBe('failed');
    expect(fs.error()).toBe('query broke');
  });

  it('宿主销毁后不再跟随文件行的变化', async () => {
    const { fs, files } = await mounted();
    const desktop = files.rows.find(row => row.name === 'Desktop');
    const add = (name: string): void =>
      files.seed([{ name, type: 'file', parentId: desktop?.id, size: 0, modifiedAt: NOW }]);

    add('before.txt');
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'before.txt'])).not.toBeNull();

    TestBed.resetTestingModule();
    add('after.txt');
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'after.txt'])).toBeNull();
  });
});

describe('FileSystem 预装应用（Applications 是应用清单的系统投影）', () => {
  it('挂载后 /Applications 与清单一一对应：每个包带 Info.plist，应用目录服务知道哪些包归系统', async () => {
    const { fs, catalog, data } = await mounted();
    expect(folderNames(fs, ['Applications'])).toEqual(bundleDirs());
    expect(catalog.owned().size).toBe(bundleDirs().length);
    const info = parseInfoPlist(await fs.readText(infoOf('Safari.app')));
    expect(info).toMatchObject({ appId: 'safari', identifier: 'io.aiao.desktop.safari' });
    expect(catalog.appIdAt(['Applications', '几猫3A大作.app'])).toBe('saltline');
    expect(data.table(SystemPreference).rows.some(row => row['key'] === 'seed:disk')).toBe(true);
  });

  it('再次挂载同一个库：对账幂等，不重复补写', async () => {
    const first = await mounted();
    const uploads = first.data.storage.upload.mock.calls.length;
    const second = await mounted({ data: first.data });
    expect(first.data.storage.upload.mock.calls.length).toBe(uploads);
    expect(second.catalog.owned().size).toBe(bundleDirs().length);
  });

  it('旧种子建成的库：缺的预装包补出来、旧包补上标识，用户放进包里的文件和同名的非包条目原样保留', async () => {
    const data = new FakeDesktopData();
    const names = Object.keys(LEGACY_APP_IDS).filter(name => name !== 'Maps' && name !== 'Mail');
    const store = await seedLegacyDisk(data, names);
    const mine = new TextEncoder().encode('mine');
    await store.write(['Applications', 'Safari.app', 'Contents', 'Resources', 'mine.txt'], mine);
    await store.write(['Applications', 'Mail.app'], new TextEncoder().encode('a file, not a bundle'));

    const { fs, catalog } = await mounted({ data });
    expect(await fs.readText(['Applications', 'Safari.app', 'Contents', 'Resources', 'mine.txt'])).toBe('mine');
    expect(parseInfoPlist(await fs.readText(infoOf('Safari.app'))).appId).toBe('safari');
    expect(fs.nodeAt(['Applications', 'Maps.app'])).not.toBeNull();
    expect(await fs.readText(['Applications', 'Mail.app'])).toBe('a file, not a bundle');
    expect(catalog.conflicts()).toContainEqual({ appId: 'mail', dir: 'Mail.app', reason: 'occupied' });
    expect(catalog.conflictNote()).toContain('Mail.app can’t be shown here');
    expect(catalog.packageOf('mail')).toBeNull();
    expect(catalog.packageOf('maps')).toBe('Maps.app');
  });

  it('moveToTrash 拒绝预装包：说明是「不能移进废纸篓」，包还在 Applications，也没有通知终端', async () => {
    const { fs, changes } = await mounted();
    await expect(fs.moveToTrash(['Applications', 'Safari.app'])).rejects.toMatchObject({
      code: 'EACCES',
      message: 'The item “Safari.app” can’t be moved to the Trash because it’s part of a preinstalled application.'
    });
    await flush();
    expect(fs.nodeAt(['Applications', 'Safari.app'])).not.toBeNull();
    expect(fs.nodeAt([...TRASH, 'Safari.app'])).toBeNull();
    expect(changes).toEqual([]);
  });

  it('包里系统写入的子项同样不能移进废纸篓；用户放进包里的文件可以', async () => {
    const { fs } = await mounted();
    await expect(fs.moveToTrash(['Applications', 'Safari.app', 'Contents'])).rejects.toMatchObject({ code: 'EACCES' });

    const mine = ['Applications', 'Safari.app', 'readme.md'];
    await fs.writeText(mine, 'my notes');
    await fs.moveToTrash(mine);
    await flush();
    expect(fs.nodeAt(mine)).toBeNull();
    expect(await fs.readText([...TRASH, 'readme.md'])).toBe('my notes');
    expect(fs.nodeAt(['Applications', 'Safari.app'])).not.toBeNull();
  });

  it('同名的非包条目不受保护：可以移进废纸篓', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'Safari.app'], 'a copy, not a bundle');
    await fs.moveToTrash([...DESKTOP, 'Safari.app']);
    await flush();
    expect(fs.nodeAt([...TRASH, 'Safari.app'])).not.toBeNull();
  });

  it('交给外部任务的存储带着保护：Finder、TextEdit、终端回写的写入、删除、移动都被预装包拒绝', async () => {
    const { fs } = await mounted();
    const safari = ['Applications', 'Safari.app'];
    await expect(fs.run(store => store.remove(safari))).rejects.toMatchObject({ code: 'EACCES' });
    await expect(fs.run(store => store.write(infoOf('Safari.app'), new Uint8Array(1)))).rejects.toMatchObject({
      code: 'EACCES'
    });
    await expect(fs.run(store => store.move(safari, ['Applications', 'Renamed.app']))).rejects.toMatchObject({
      code: 'EACCES'
    });
    await expect(fs.run(store => store.remove(['Applications']))).rejects.toMatchObject({ code: 'EACCES' });
    await expect(fs.writeText(infoOf('Safari.app'), 'overwritten')).rejects.toMatchObject({ code: 'EACCES' });

    await fs.run(store => store.write([...safari, 'mine.txt'], new Uint8Array(1)));
    expect(await fs.run(store => store.kindOf([...safari, 'mine.txt']))).toBe('file');
    expect(parseInfoPlist(await fs.readText(infoOf('Safari.app'))).appId).toBe('safari');
  });

  it('erase 后由清单重新生成 /Applications：用户的改动清掉，预装包原样回来', async () => {
    const { fs, catalog } = await mounted();
    await fs.writeText(['Applications', 'Safari.app', 'mine.txt'], 'mine');
    await fs.writeText(['Applications', 'Extra.txt'], 'extra');

    await fs.erase();
    await flush();
    expect(folderNames(fs, ['Applications'])).toEqual(bundleDirs());
    expect(fs.nodeAt(['Applications', 'Safari.app', 'mine.txt'])).toBeNull();
    expect(catalog.owned().size).toBe(bundleDirs().length);
    expect(parseInfoPlist(await fs.readText(infoOf('Safari.app'))).appId).toBe('safari');
  });
});

async function addTrashFixture(fs: FileSystem): Promise<void> {
  const path = [...DESKTOP, 'old-draft.md'];
  await fs.writeText(path, '# Draft');
  await fs.moveToTrash(path);
  await flush();
}

describe('FileSystem 查询', () => {
  it('get 按 Finder 路径取节点：磁盘路径、废纸篓；虚拟位置与不存在的路径为 null', async () => {
    const { fs } = await mounted();
    expect(fs.get(['Macintosh HD', ...DESKTOP])?.name).toBe('Desktop');
    expect(fs.get(['Macintosh HD'])?.name).toBe('Macintosh HD');
    expect(fs.get(['Trash'])?.name).toBe('.Trash');
    expect(folderNames(fs, TRASH)).toEqual([]);
    await addTrashFixture(fs);
    expect(fs.get(['Trash', 'old-draft.md'])?.kind).toBe('file');
    expect(fs.get(['Macintosh HD', 'nope'])).toBeNull();
    expect(fs.get(['AirDrop'])).toBeNull();
  });

  it('findPath 把节点的磁盘路径转成 Finder 路径；废纸篓里的条目以 Trash 开头', async () => {
    const { fs } = await mounted();
    await addTrashFixture(fs);
    const note = fs.nodeAt([...DESKTOP, 'prasenx.txt']);
    const trashed = fs.nodeAt([...TRASH, 'old-draft.md']);
    expect(note && fs.findPath(note)).toEqual(['Macintosh HD', ...DESKTOP, 'prasenx.txt']);
    expect(trashed && fs.findPath(trashed)).toEqual(['Trash', 'old-draft.md']);
    expect(fs.findPath({ ...(note ?? fs.root()), path: null })).toBeNull();
  });

  it('deepSearch 递归查名字，不区分大小写', async () => {
    const { fs } = await mounted();
    const names = fs.deepSearch(fs.nodeAt(HOME), 'ON-RESTRAINT').map(node => node.name);
    expect(names).toEqual(['on-restraint.md']);
    expect(fs.deepSearch(null, 'x')).toEqual([]);
  });

  it('建好后的快捷位置指向各自的 Finder 路径', () => {
    expect(PLACES['Desktop']).toEqual(['Macintosh HD', ...DESKTOP]);
    expect(PLACES['Trash']).toEqual(['Trash']);
    expect(PLACES['AirDrop']).toBeNull();
    expect(PLACES['Macintosh HD']).toEqual(['Macintosh HD']);
    expect(HOME_PATH).toEqual(['Macintosh HD', ...HOME]);
  });

  it('describeDiskError 取错误自带的说明，其他值转成字符串', () => {
    expect(describeDiskError(new DiskError('ENOENT', ['a']))).toBe('ENOENT: /a');
    expect(describeDiskError(new Error('boom'))).toBe('boom');
    expect(describeDiskError('plain')).toBe('plain');
  });
});

describe('FileSystem 最近使用', () => {
  it('存进系统偏好失败：交给 ErrorHandler 报告，不吞掉，也不影响打开文件', async () => {
    const { fs, preferences, errors } = await mounted();
    const failure = new Error('disk full');
    preferences.set.mockRejectedValueOnce(failure);
    fs.noteOpened([...DESKTOP, 'prasenx.txt']);
    await flush();
    expect(errors.handleError).toHaveBeenCalledExactlyOnceWith(failure);
  });

  it('没有记录时用初始的五个文件', async () => {
    const { fs } = await mounted();
    expect(fs.recents().map(node => node.name)).toEqual([
      'index.html',
      'prasenx.txt',
      'on-restraint.md',
      'lofi-loop.mp3',
      'Interface Guidelines.pdf'
    ]);
  });

  it('有记录时按记录排列，跳过已经不存在的路径和文件夹', async () => {
    const { fs } = await mounted({
      recents: [
        [...DESKTOP, 'todo-gone.md'],
        DESKTOP,
        [...DESKTOP, 'prasenx.txt'],
        [...HOME, 'Documents', 'Writing', 'on-restraint.md']
      ]
    });
    expect(fs.recents().map(node => node.name)).toEqual(['prasenx.txt', 'on-restraint.md']);
  });

  it('记录格式不合规时回到初始的五个文件', async () => {
    const { fs } = await mounted({ recents: [['ok', 1]] });
    expect(fs.recents()).toHaveLength(5);
  });

  it('noteOpened 把刚打开的文件排到最前，去重，最多保留 20 个，存进系统偏好', async () => {
    const { fs, preferences } = await mounted();
    const interface_ = [...DESKTOP, 'Interface Guidelines.pdf'];
    fs.noteOpened(interface_);
    const [key, saved] = preferences.set.mock.calls[0] as unknown as [string, DiskPath[]];
    expect(key).toBe(RECENTS_KEY);
    expect(saved[0]).toEqual(interface_);
    expect(saved.filter(path => path.join('/') === interface_.join('/'))).toHaveLength(1);
    expect(saved).toHaveLength(5);

    for (let index = 0; index < 25; index++) fs.noteOpened([...DESKTOP, `file-${index}.txt`]);
    const last = preferences.set.mock.calls.at(-1)?.[1] as DiskPath[];
    expect(last).toHaveLength(20);
    expect(last[0]).toEqual([...DESKTOP, 'file-24.txt']);
  });

  it('偏好写不进去时 noteOpened 不报错', async () => {
    const { fs, preferences } = await mounted();
    preferences.set.mockRejectedValueOnce(new Error('库写入失败'));
    expect(() => fs.noteOpened([...DESKTOP, 'prasenx.txt'])).not.toThrow();
    await flush();
  });
});

describe('FileSystem 新建文件夹', () => {
  it('在目录里新建「untitled folder」，重名时追加序号，并通知终端同步', async () => {
    const { fs, changes } = await mounted();
    expect(await fs.newFolder(DESKTOP)).toBe('untitled folder');
    expect(await fs.newFolder(DESKTOP)).toBe('untitled folder 2');
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'untitled folder 2'])?.kind).toBe('folder');
    expect(changes).toEqual([[[...DESKTOP, 'untitled folder']], [[...DESKTOP, 'untitled folder 2']]]);
  });

  it('保存面板按用户给出的名称新建文件夹，不会重用同名目录或重建已删除的父目录', async () => {
    const { fs } = await mounted();
    expect(await fs.newFolder(DESKTOP, 'Drafts')).toBe('Drafts');
    await expect(fs.newFolder(DESKTOP, 'drafts')).rejects.toMatchObject({ code: 'EEXIST' });
    await expect(fs.newFolder([...DESKTOP, 'Missing'], 'child')).rejects.toMatchObject({ code: 'ENOENT' });
    expect(await fs.run(store => store.kindOf([...DESKTOP, 'Missing']))).toBeNull();
  });

  it('卷根与 System 里不允许新建，不通知也不改磁盘', async () => {
    const { fs, changes } = await mounted();
    for (const dir of [[], ['System'], ['System', 'Library']]) {
      await expect(fs.newFolder(dir)).rejects.toMatchObject({
        code: 'EACCES',
        message: 'The folder “untitled folder” can’t be created because you don’t have permission.'
      });
    }
    expect(changes).toEqual([]);
    expect(folderNames(fs, ['System']).includes('untitled folder')).toBe(false);
  });
});

describe('FileSystem 废纸篓', () => {
  it('moveToTrash 把条目移进 ~/.Trash，通知终端同步旧路径和新路径，废纸篓变满', async () => {
    const { fs, changes } = await mounted();
    await fs.emptyTrash();
    await flush();
    expect(fs.trashFull()).toBe(false);

    await fs.moveToTrash([...DESKTOP, 'prasenx.txt']);
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'prasenx.txt'])).toBeNull();
    expect(fs.nodeAt([...TRASH, 'prasenx.txt'])?.kind).toBe('file');
    expect(fs.trashFull()).toBe(true);
    expect(changes.at(-1)).toEqual([
      [...DESKTOP, 'prasenx.txt'],
      [...TRASH, 'prasenx.txt']
    ]);
  });

  it('废纸篓里已有同名条目时追加序号', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'a.txt'], 'one');
    await fs.writeText([...HOME, 'Documents', 'a.txt'], 'two');
    await fs.moveToTrash([...DESKTOP, 'a.txt']);
    await fs.moveToTrash([...HOME, 'Documents', 'a.txt']);
    await flush();
    expect(await fs.readText([...TRASH, 'a.txt'])).toBe('one');
    expect(await fs.readText([...TRASH, 'a 2.txt'])).toBe('two');
  });

  it('撤销排在刚发起的删除之后，恢复同一 AiaoRx 行和文件体，并通知终端', async () => {
    const { fs, files, changes } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    const trashed = [...TRASH, 'undo.txt'];
    await fs.writeText(original, 'keep');
    const row = files.rows.find(file => file.name === 'undo.txt');

    const move = fs.moveToTrash(original);
    expect(fs.canUndoTrash()).toBe(true);
    const undo = fs.undoTrash();
    await Promise.all([move, undo]);
    await flush();

    expect(await fs.readText(original)).toBe('keep');
    expect(fs.nodeAt(trashed)).toBeNull();
    expect(files.rows.find(file => file.name === 'undo.txt')).toMatchObject({
      id: row?.id,
      contentId: row?.contentId,
      originalPath: null
    });
    expect(changes.slice(-2)).toEqual([
      [original, trashed],
      [trashed, original]
    ]);
    expect(fs.canUndoTrash()).toBe(false);
  });

  it('一次撤销还原整批，较早的删除留给下一次撤销，重名不覆盖', async () => {
    const { fs } = await mounted();
    const older = [...DESKTOP, 'older.txt'];
    const first = [...DESKTOP, 'undo.txt'];
    const child = [...DESKTOP, 'undo-folder', 'child.txt'];
    await fs.writeText(older, 'older');
    await fs.writeText(first, 'original');
    await fs.writeText(child, 'child');
    await fs.moveToTrash(older);
    await fs.moveToTrashBatch([first, child.slice(0, -1)]);
    await fs.writeText(first, 'replacement');

    await fs.undoTrash();
    expect(await fs.readText(first)).toBe('replacement');
    expect(await fs.readText([...DESKTOP, 'undo 2.txt'])).toBe('original');
    expect(await fs.readText(child)).toBe('child');
    expect(await fs.readText([...TRASH, 'older.txt'])).toBe('older');
    await fs.undoTrash();
    expect(await fs.readText(older)).toBe('older');
  });

  it('跟随废纸篓中的改名，但不把后来占用同一路径的条目当作原文件', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    const trashed = [...TRASH, 'undo.txt'];
    await fs.writeText(original, 'original');
    await fs.moveToTrash(original);
    await fs.rename(trashed, 'renamed.txt');
    await fs.undoTrash();
    expect(await fs.readText(original)).toBe('original');

    await fs.moveToTrash(original);
    await fs.run(async store => {
      await store.remove(trashed);
      await store.write(original, new TextEncoder().encode('replacement'));
      await store.move(original, trashed);
    });
    await fs.undoTrash();
    expect(await fs.readText(trashed)).toBe('replacement');
    await expect(fs.readText(original)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('macOS 必需的条目不能移走：卷根、顶层目录、System、主目录及其标准文件夹', async () => {
    const { fs, changes } = await mounted();
    const required: [DiskPath, string][] = [
      [[], 'Macintosh HD'],
      [['Users'], 'Users'],
      [['System', 'Library'], 'Library'],
      [HOME, 'stevejobs'],
      [[...HOME, 'Documents'], 'Documents'],
      [[...HOME, '.Trash'], '.Trash']
    ];
    for (const [path, name] of required) {
      await expect(fs.moveToTrash(path)).rejects.toMatchObject({
        code: 'EACCES',
        message: `The item “${name}” can’t be moved to the Trash because it’s required by macOS.`
      });
    }
    expect(changes).toEqual([]);
  });

  it('主目录里自己建的文件夹可以移走', async () => {
    const { fs } = await mounted();
    await fs.writeText([...HOME, 'Mine', 'x.txt'], 'x');
    await fs.moveToTrash([...HOME, 'Mine']);
    await flush();
    expect(fs.nodeAt([...TRASH, 'Mine', 'x.txt'])).not.toBeNull();
  });

  it('已经在废纸篓里的条目不能再移进去', async () => {
    const { fs } = await mounted();
    await addTrashFixture(fs);
    await expect(fs.moveToTrash([...TRASH, 'old-draft.md'])).rejects.toMatchObject({
      code: 'EEXIST',
      message: '“old-draft.md” is already in the Trash.'
    });
  });

  it('要移走的条目不存在时报 ENOENT，不通知', async () => {
    const { fs, changes } = await mounted();
    await expect(fs.moveToTrash([...DESKTOP, 'ghost.txt'])).rejects.toMatchObject({ code: 'ENOENT' });
    expect(changes).toEqual([]);
  });

  it('emptyTrash 删光废纸篓并释放文件体，通知被删的路径', async () => {
    const { fs, data, changes } = await mounted();
    await addTrashFixture(fs);
    const blobs = data.storage.blobs.size;
    await fs.emptyTrash();
    await flush();
    expect(folderNames(fs, TRASH)).toEqual([]);
    expect(fs.trashFull()).toBe(false);
    expect(changes.at(-1)).toEqual([[...TRASH, 'old-draft.md']]);
    expect(data.storage.blobs.size).toBe(blobs - 1);
  });

  it('废纸篓不存在或本来就是空的：emptyTrash 照常完成，通知空列表', async () => {
    const { fs, changes } = await mounted();
    await fs.run(store => store.remove(TRASH));
    await fs.emptyTrash();
    await fs.emptyTrash();
    expect(changes).toEqual([[], []]);
  });
});

describe('FileSystem 读写', () => {
  it('writeText 写入后可以读回文本和字节，并通知终端同步该路径', async () => {
    const { fs, changes } = await mounted();
    const path = [...DESKTOP, 'hello.txt'];
    await fs.writeText(path, '你好，world');
    expect(await fs.readText(path)).toBe('你好，world');
    expect(new TextDecoder().decode(await fs.read(path))).toBe('你好，world');
    expect(changes).toEqual([[path]]);
  });

  it('改名与移进废纸篓保留同一个缩略图键，覆盖与永久删除清除旧缓存', async () => {
    const { fs, data, thumbnails } = await mounted();
    const path = [...DESKTOP, 'draft.png'];
    await fs.writeText(path, 'v1');
    await flush();
    const first = fs.nodeAt(path)?.contentId;
    expect(first).toEqual(expect.any(String));

    await fs.rename(path, 'renamed.png');
    const renamed = [...DESKTOP, 'renamed.png'];
    await flush();
    expect(fs.nodeAt(renamed)?.contentId).toBe(first);
    expect(thumbnails.remove).not.toHaveBeenCalled();
    const blobs = data.storage.blobs.size;
    await fs.writeText(renamed, 'v2');
    await flush();
    const next = fs.nodeAt(renamed)?.contentId;
    expect(next).toEqual(expect.any(String));
    expect(next).not.toBe(first);
    expect(await fs.readText(renamed)).toBe('v2');
    expect(data.storage.blobs.size).toBe(blobs);
    expect(thumbnails.remove).toHaveBeenCalledExactlyOnceWith(first);

    await fs.moveToTrash(renamed);
    await flush();
    expect(fs.nodeAt([...TRASH, 'renamed.png'])?.contentId).toBe(next);
    expect(thumbnails.remove).toHaveBeenCalledTimes(1);
    await fs.emptyTrash();
    expect(thumbnails.remove).toHaveBeenCalledWith(next);
  });

  it('读不存在的文件报 ENOENT', async () => {
    const { fs } = await mounted();
    await expect(fs.readText([...DESKTOP, 'ghost.txt'])).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('树随写入刷新：新文件出现在 Finder 能读到的目录树里', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'fresh.txt'], 'new');
    expect(fs.nodeAt([...DESKTOP, 'fresh.txt'])).toBeNull();
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'fresh.txt'])).toMatchObject({ kind: 'file', bytes: 3 });
  });
});

describe('FileSystem 抹掉磁盘', () => {
  it('erase 清掉所有改动，恢复内置内容，更新完成标记，并通知四个顶层目录', async () => {
    const { fs, data, changes, thumbnails } = await mounted();
    await fs.writeText([...DESKTOP, 'mine.txt'], 'x');
    await fs.moveToTrash([...DESKTOP, 'prasenx.txt']);
    const later = new Date(NOW.getTime() + 60_000);
    vi.setSystemTime(later);

    thumbnails.clear.mockClear();
    await fs.erase();
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'mine.txt'])).toBeNull();
    expect(fs.nodeAt([...DESKTOP, 'prasenx.txt'])?.kind).toBe('file');
    expect(await fs.readText([...DESKTOP, 'prasenx.txt'])).toContain('prasenx');
    expect(changes.at(-1)).toEqual(DISK_ROOTS.map(root => [root]));
    expect(data.storage.clear).toHaveBeenCalledWith('blobs');
    expect(thumbnails.clear).toHaveBeenCalledExactlyOnceWith();
    const marker = data.table(SystemPreference).rows.find(row => row['key'] === 'seed:disk');
    expect(marker?.['value']).toEqual({ version: SEED_VERSION, seededAt: later.getTime() });
  });
});

describe('FileSystem 串行队列', () => {
  it('run 里的任务按调用顺序一个接一个执行', async () => {
    const { fs } = await mounted();
    const order: string[] = [];
    let release: () => void = () => undefined;
    const gate = new Promise<void>(resolve => (release = resolve));
    const first = fs.run(async () => {
      order.push('first:start');
      await gate;
      order.push('first:end');
    });
    const second = fs.run(async () => {
      order.push('second');
    });

    await flush();
    expect(order).toEqual(['first:start']);
    release();
    await Promise.all([first, second]);
    expect(order).toEqual(['first:start', 'first:end', 'second']);
  });

  it('一个任务失败不会卡住后面的任务', async () => {
    const { fs } = await mounted();
    const failed = fs.run(() => Promise.reject(new Error('boom')));
    const next = fs.run(async () => 'still works');
    await expect(failed).rejects.toThrow('boom');
    await expect(next).resolves.toBe('still works');
  });

  it('同一路径上并发的写入不会交错：最后一次调用的内容胜出', async () => {
    const { fs } = await mounted();
    const path = [...DESKTOP, 'race.txt'];
    await Promise.all([fs.writeText(path, 'one'), fs.writeText(path, 'two'), fs.writeText(path, 'three')]);
    expect(await fs.readText(path)).toBe('three');
  });

  it('挂载完成之前提交的读写会排队等挂载结束', async () => {
    const { fs } = setup();
    const read = fs.readText([...DESKTOP, 'prasenx.txt']);
    await flush();
    expect(await read).toContain('prasenx');
  });
});

/** 记录「现在有几个任务在独占锁里」的 Web Locks 替身：任务一进锁加一，出锁减一。 */
function trackLocks() {
  const state = { held: 0, requests: [] as string[] };
  vi.stubGlobal('navigator', {
    locks: {
      request: async (name: string, task: () => Promise<unknown>) => {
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

describe('FileSystem 多标签页（ADESK-US-105）', () => {
  it('挂载时的复制内置内容与应用目录对账都在磁盘锁里：两个标签页同时打开只有一个在写', async () => {
    const data = new FakeDesktopData();
    const heldDuring: Record<string, number[]> = { upload: [], reconcile: [] };
    const { catalog, fs } = setup({ data });
    /* 挂载是异步的，第一次进锁之前装上能记录进出锁的替身（setup 装的是不排队的那个）。 */
    const lock = trackLocks();
    const upload = data.storage.upload.getMockImplementation();
    data.storage.upload.mockImplementation(async (file: File, options: { path: string }) => {
      heldDuring['upload'].push(lock.held);
      return upload?.(file, options) ?? { id: file.name };
    });
    const reconcile = catalog.reconcile.bind(catalog);
    vi.spyOn(catalog, 'reconcile').mockImplementation(store => {
      heldDuring['reconcile'].push(lock.held);
      return reconcile(store);
    });
    await flush();
    await fs.whenReady();
    expect(fs.state()).toBe('ready');
    expect(heldDuring['upload'].length).toBeGreaterThan(30);
    expect(new Set(heldDuring['upload'])).toEqual(new Set([1]));
    expect(heldDuring['reconcile']).toEqual([1]);
    expect(lock.held).toBe(0);
  });

  it('之后的每一次磁盘操作（读、写、run）都在磁盘锁里，出锁时锁已释放', async () => {
    const { fs } = await mounted();
    const lock = trackLocks();
    const before = lock.requests.length;
    const heldDuring: number[] = [];
    await fs.run(async store => void heldDuring.push(lock.held, (await store.list(DESKTOP)).length));
    await fs.readText([...DESKTOP, 'prasenx.txt']);
    await fs.newFolder(DESKTOP);
    await fs.writeText([...DESKTOP, 'mine.txt'], 'x');
    await fs.moveToTrash([...DESKTOP, 'mine.txt']);
    expect(heldDuring[0]).toBe(1);
    expect(lock.requests.slice(before)).toEqual(Array(5).fill('aiao-desktop-disk'));
    expect(lock.held).toBe(0);
  });

  it('每次操作之前先对一遍库：别的标签页提交过写入（data_version 变了），新建的文件才读得到', async () => {
    const { fs, data, files } = await mounted();
    const desktop = files.rows.find(row => row.name === 'Desktop');
    files.seed([{ name: 'from-other-tab.txt', type: 'file', parentId: desktop?.id, size: 0, modifiedAt: NOW }]);
    const path = [...DESKTOP, 'from-other-tab.txt'];
    /* 库的 data_version 没变：索引还是旧的，不知道这个文件。 */
    await expect(fs.readText(path)).rejects.toMatchObject({ code: 'ENOENT' });

    data.foreignCommit();
    expect(await fs.readText(path)).toBe('');
  });

  it('别的标签页的 disk 通知让索引失效，不必等下一次对库', async () => {
    const hub = new FakeChannelHub();
    const data = new FakeDesktopData();
    data.tabs = new TabSync({ channel: hub.open() });
    const other = new TabSync({ channel: hub.open() });
    const { fs, files } = await mounted({ data });
    const desktop = files.rows.find(row => row.name === 'Desktop');
    files.seed([{ name: 'notified.txt', type: 'file', parentId: desktop?.id, size: 0, modifiedAt: NOW }]);
    const path = [...DESKTOP, 'notified.txt'];
    await expect(fs.readText(path)).rejects.toMatchObject({ code: 'ENOENT' });

    other.notify('disk');
    expect(await fs.readText(path)).toBe('');
  });

  it('写盘的操作之后通知别的标签页，只读的操作与失败的写不通知', async () => {
    const { fs, data } = await mounted();
    const notify = vi.spyOn(data.tabs, 'notify');
    await fs.readText([...DESKTOP, 'prasenx.txt']);
    await fs.run(store => store.list(DESKTOP));
    await expect(fs.saveText([...DESKTOP, 'ghost.txt'], 'x')).rejects.toBeInstanceOf(DiskError);
    expect(notify).not.toHaveBeenCalled();

    await fs.newFolder(DESKTOP);
    await fs.writeText([...DESKTOP, 'a.txt'], 'a');
    await fs.saveText([...DESKTOP, 'a.txt'], 'b');
    await fs.moveToTrash([...DESKTOP, 'a.txt']);
    await fs.emptyTrash();
    await fs.erase();
    expect(notify.mock.calls.map(call => call[0])).toEqual(Array(6).fill('disk'));
  });

  it('挂载时改过磁盘（首次复制、对账）也通知别的标签页；再次挂载同一个库没有改动就不通知', async () => {
    const first = new FakeDesktopData();
    const notify = vi.spyOn(first.tabs, 'notify');
    await mounted({ data: first });
    expect(notify).toHaveBeenCalledExactlyOnceWith('disk');

    const quiet = vi.spyOn(first.tabs, 'notify');
    quiet.mockClear();
    await mounted({ data: first });
    expect(quiet).not.toHaveBeenCalled();
  });

  it('后台标签页回到前台：重读一次库里的目录树，活查询漏掉的变化补回来', async () => {
    const lifecycle = new FakeLifecycle();
    const data = new FakeDesktopData();
    data.tabs = new TabSync({ channel: new FakeChannelHub().open(), lifecycle });
    const { fs, files } = await mounted({ data });
    const desktop = files.rows.find(row => row.name === 'Desktop');
    const missed = { id: 'missed', name: 'missed.txt', type: 'file', parentId: desktop?.id, size: 7, modifiedAt: NOW };
    const rows = [...files.rows, missed];
    vi.spyOn(files, 'find').mockResolvedValueOnce(rows as never);
    expect(fs.nodeAt([...DESKTOP, 'missed.txt'])).toBeNull();

    lifecycle.visibilityState = 'visible';
    lifecycle.fire('visibilitychange');
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'missed.txt'])).toMatchObject({ kind: 'file', bytes: 7 });
  });

  it('回到前台时重读的结果晚于活查询的新结果到达，就不覆盖它', async () => {
    const lifecycle = new FakeLifecycle();
    const data = new FakeDesktopData();
    data.tabs = new TabSync({ channel: new FakeChannelHub().open(), lifecycle });
    const { fs, files } = await mounted({ data });
    const desktop = files.rows.find(row => row.name === 'Desktop');
    const stale = [...files.rows];
    let release: (rows: never) => void = () => undefined;
    vi.spyOn(files, 'find').mockReturnValueOnce(new Promise(resolve => (release = resolve)));

    lifecycle.fire('resume');
    files.seed([{ name: 'newer.txt', type: 'file', parentId: desktop?.id, size: 1, modifiedAt: NOW }]);
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'newer.txt'])).not.toBeNull();

    release(stale as never);
    await flush();
    expect(fs.nodeAt([...DESKTOP, 'newer.txt'])).not.toBeNull();
  });

  it('宿主销毁后不再响应回到前台与别的标签页的通知', async () => {
    const hub = new FakeChannelHub();
    const lifecycle = new FakeLifecycle();
    const data = new FakeDesktopData();
    data.tabs = new TabSync({ channel: hub.open(), lifecycle });
    await mounted({ data });
    expect(lifecycle.count('visibilitychange')).toBe(1);
    TestBed.resetTestingModule();
    expect(lifecycle.count('visibilitychange')).toBe(0);
  });
});

describe('FileSystem 保存已打开的文件（目标消失时失败，不在原路径悄悄新建）', () => {
  it('saveText 覆盖已有文件：内容更新、通知终端同步该路径，文件行与文件体都不重复', async () => {
    const { fs, changes, data, files } = await mounted();
    const path = [...DESKTOP, 'prasenx.txt'];
    const rows = files.rows.length;
    const blobs = data.storage.blobs.size;

    await fs.saveText(path, 'saved');
    expect(await fs.readText(path)).toBe('saved');
    expect(changes).toEqual([[path]]);
    expect(files.rows).toHaveLength(rows);
    expect(data.storage.blobs.size).toBe(blobs);
  });

  it('文件已被移进废纸篓：保存失败并说明原因，原路径没有新文件，废纸篓里的文件内容不变', async () => {
    const { fs, changes } = await mounted();
    const path = [...DESKTOP, 'prasenx.txt'];
    const original = await fs.readText(path);
    await fs.moveToTrash(path);
    changes.length = 0;

    await expect(fs.saveText(path, 'late edit')).rejects.toMatchObject({
      code: 'ENOENT',
      path,
      message:
        '“prasenx.txt” can’t be saved because it was moved, renamed or deleted. Your changes are still in this window.'
    });
    await flush();
    expect(fs.nodeAt(path)).toBeNull();
    expect(await fs.readText([...TRASH, 'prasenx.txt'])).toBe(original);
    expect(changes).toEqual([]);
  });

  it('文件被别的标签页改名：保存失败，改名后的文件不受影响', async () => {
    const { fs, data } = await mounted();
    const path = [...DESKTOP, 'prasenx.txt'];
    await fs.run(store => store.move(path, [...DESKTOP, 'renamed.txt']));
    data.foreignCommit();
    await expect(fs.saveText(path, 'late edit')).rejects.toMatchObject({ code: 'ENOENT' });
    expect(await fs.readText([...DESKTOP, 'renamed.txt'])).toContain('prasenx');
    expect(await fs.run(store => store.kindOf(path))).toBeNull();
  });

  it('磁盘被抹掉：用户建的文件没了，保存失败，不把它建回来', async () => {
    const { fs } = await mounted();
    const path = [...DESKTOP, 'mine.txt'];
    await fs.writeText(path, 'mine');
    await fs.erase();
    await expect(fs.saveText(path, 'late edit')).rejects.toMatchObject({ code: 'ENOENT' });
    expect(await fs.run(store => store.kindOf(path))).toBeNull();
  });

  it('目标变成了文件夹：保存失败（EISDIR），不动它；写预装包的文件仍被保护拦下', async () => {
    const { fs } = await mounted();
    await expect(fs.saveText([...DESKTOP, 'Projects'], 'x')).rejects.toMatchObject({ code: 'EISDIR' });
    await expect(fs.saveText(infoOf('Safari.app'), 'tampered')).rejects.toMatchObject({ code: 'EACCES' });
  });

  it('writeText 仍是显式的新建入口：路径不存在就创建它与缺失的父目录', async () => {
    const { fs } = await mounted();
    const path = [...HOME, 'Fresh', 'Deep', 'new.txt'];
    await fs.writeText(path, 'created');
    expect(await fs.readText(path)).toBe('created');
  });

  it('moveToTrash 的目标已被别的标签页删除：说明原因，不抛内部错误码', async () => {
    const { fs, data } = await mounted();
    const path = [...DESKTOP, 'prasenx.txt'];
    await fs.run(store => store.remove(path));
    data.foreignCommit();
    await expect(fs.moveToTrash(path)).rejects.toMatchObject({
      code: 'ENOENT',
      message: 'The item “prasenx.txt” can’t be moved to the Trash because it no longer exists.'
    });
  });
});

describe('Finder 文件管理入口', () => {
  it('重命名、复制、导入和恢复都广播实际路径，保护系统目录', async () => {
    const { fs, changes } = await mounted();
    const path = [...DESKTOP, 'test.txt'];
    await fs.writeText(path, 'keep');
    const renamed = await fs.rename(path, 'renamed.txt');
    expect(changes.at(-1)).toEqual([path, renamed]);
    const copied = await fs.duplicate(renamed);
    expect(await fs.readText(copied)).toBe('keep');
    expect(changes.at(-1)).toEqual([copied]);
    const imported = await fs.importFiles(DESKTOP, [{ name: 'renamed.txt', data: new TextEncoder().encode('import') }]);
    expect(imported[0]).toEqual([...DESKTOP, 'renamed 2.txt']);
    await fs.moveToTrash(renamed);
    const restored = await fs.restore([...TRASH, 'renamed.txt']);
    expect(restored).toEqual(renamed);
    expect(await fs.readText(restored)).toBe('keep');
    expect(changes.at(-1)).toEqual([[...TRASH, 'renamed.txt'], restored]);
    await expect(fs.rename(DESKTOP, 'renamed')).rejects.toMatchObject({ code: 'EACCES' });
    await expect(fs.importFiles(['System'], [])).rejects.toMatchObject({ code: 'EACCES' });
    await expect(fs.rename(['Applications', 'Safari.app'], 'Renamed.app')).rejects.toMatchObject({ code: 'EACCES' });
    await fs.moveToTrash(restored);
    await expect(fs.restore([...TRASH, 'renamed.txt'], ['System'])).rejects.toMatchObject({ code: 'EACCES' });
  });
});

describe('FileSystem 只差大小写的名字（库的唯一索引不区分大小写）', () => {
  const encode = (value: string): Uint8Array => new TextEncoder().encode(value);
  const taken = (existing: string) => ({ code: 'EEXIST', message: expect.stringContaining(`“${existing}”`) });

  it('导入、新建文件夹、移进废纸篓、复制与移动：和已有名字只差大小写就追加序号，不再撞上唯一索引', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'Report.txt'], 'original');
    const imported = await fs.importFiles(DESKTOP, [
      { name: 'report.txt', data: encode('dropped') },
      { name: 'REPORT.TXT', data: encode('dropped too') }
    ]);
    expect(imported.map(path => path.at(-1))).toEqual(['report 2.txt', 'REPORT 3.TXT']);
    expect(await fs.readText([...DESKTOP, 'Report.txt'])).toBe('original');
    expect(await fs.readText(imported[1])).toBe('dropped too');

    await fs.run(store => store.mkdir([...DESKTOP, 'Untitled Folder']));
    expect(await fs.newFolder(DESKTOP)).toBe('untitled folder 2');

    await fs.writeText([...DESKTOP, 'a.txt'], 'desktop');
    await fs.writeText([...HOME, 'Documents', 'A.txt'], 'documents');
    await fs.moveToTrash([...DESKTOP, 'a.txt']);
    await fs.moveToTrash([...HOME, 'Documents', 'A.txt']);
    await flush();
    expect(await fs.readText([...TRASH, 'a.txt'])).toBe('desktop');
    expect(await fs.readText([...TRASH, 'A 2.txt'])).toBe('documents');

    await fs.writeText([...DESKTOP, 'doc.txt'], 'desktop doc');
    await fs.writeText([...HOME, 'Documents', 'Doc.TXT'], 'documents doc');
    expect(await fs.copyTo([...HOME, 'Documents', 'Doc.TXT'], DESKTOP)).toEqual([...DESKTOP, 'Doc 2.TXT']);
    expect(await fs.moveTo([...HOME, 'Documents', 'Doc.TXT'], DESKTOP)).toEqual([...DESKTOP, 'Doc 3.TXT']);
    expect(await fs.readText([...DESKTOP, 'doc.txt'])).toBe('desktop doc');
  });

  it('改名：改成同级另一个节点只差大小写的名字抛 EEXIST 并说清占用的是谁；纯大小写改名可以，广播实际路径', async () => {
    const { fs, changes } = await mounted();
    await fs.writeText([...DESKTOP, 'Report.txt'], 'report');
    await fs.writeText([...DESKTOP, 'notes.txt'], 'notes');

    await expect(fs.rename([...DESKTOP, 'notes.txt'], 'REPORT.txt')).rejects.toMatchObject(taken('Report.txt'));
    expect(await fs.readText([...DESKTOP, 'notes.txt'])).toBe('notes');

    const renamed = await fs.rename([...DESKTOP, 'Report.txt'], 'report.txt');
    expect(renamed).toEqual([...DESKTOP, 'report.txt']);
    expect(changes.at(-1)).toEqual([[...DESKTOP, 'Report.txt'], renamed]);
    expect(await fs.readText(renamed)).toBe('report');
    await flush();
    expect(folderNames(fs, DESKTOP)).toContain('report.txt');
    expect(folderNames(fs, DESKTOP)).not.toContain('Report.txt');
  });

  it('显式新建（writeText）与终端回写（run）撞上只差大小写的名字：EEXIST，不覆盖也不新建，不通知', async () => {
    const { fs, changes } = await mounted();
    await fs.writeText([...DESKTOP, 'Report.txt'], 'original');
    const notified = changes.length;

    await expect(fs.writeText([...DESKTOP, 'report.txt'], 'new')).rejects.toMatchObject(taken('Report.txt'));
    await expect(fs.run(store => store.write([...DESKTOP, 'REPORT.TXT'], encode('new')))).rejects.toMatchObject(
      taken('Report.txt')
    );
    await expect(fs.run(store => store.mkdir([...DESKTOP, 'report.txt']))).rejects.toMatchObject(taken('Report.txt'));
    await flush();
    expect(changes).toHaveLength(notified);
    expect(await fs.readText([...DESKTOP, 'Report.txt'])).toBe('original');
    expect(folderNames(fs, DESKTOP).filter(name => name.toLowerCase() === 'report.txt')).toEqual(['Report.txt']);
  });

  it('保存已打开的文件只认精确的路径：换一种大小写就是另一个文件，不覆盖它', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'Report.txt'], 'original');
    await expect(fs.saveText([...DESKTOP, 'report.txt'], 'late')).rejects.toMatchObject({ code: 'ENOENT' });
    expect(await fs.readText([...DESKTOP, 'Report.txt'])).toBe('original');
  });
});

describe('批准目录的文件投影提交', () => {
  const release = {
    id: 'catalog:editor' as const,
    name: 'Approved Editor',
    bundleId: 'io.example.editor',
    version: '1.0.0',
    url: 'https://apps.example/releases/1.0.0/editor/',
    summary: 'Edit text.',
    capabilities: [],
    allow: [],
    readyTimeout: 10000
  };

  it('确认持久化前先准备应用包，失败回退投影且保留用户文件', async () => {
    const { fs } = await mounted();
    await fs.writeText([...DESKTOP, 'keep.txt'], 'user content');
    await expect(
      fs.projectApplications([release], async () => {
        throw new Error('quota');
      })
    ).rejects.toThrow('quota');
    expect(await fs.run(store => store.kindOf(['Applications', 'Approved Editor.app']))).toBeNull();
    expect(await fs.readText([...DESKTOP, 'keep.txt'])).toBe('user content');
    const commit = vi.fn(async () => undefined);
    await fs.projectApplications([release], commit);
    expect(commit).toHaveBeenCalledOnce();
    expect(await fs.readText(['Applications', 'Approved Editor.app', 'Contents', 'Info.plist'])).toContain('1.0.0');
  });
});

describe('FileSystem 命令栈（撤销/重做）', () => {
  it('改名压栈：撤销还原、重做再改名，undoLabel 给出动作名', async () => {
    const { fs, changes } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    const renamed = [...DESKTOP, 'renamed.txt'];
    await fs.writeText(original, 'keep');
    expect(fs.canUndo()).toBe(false);

    await fs.rename(original, 'renamed.txt');
    expect(fs.undoLabel()).toBe('Rename');
    expect(fs.canUndo()).toBe(true);
    expect(fs.canRedo()).toBe(false);

    await fs.undo();
    expect(await fs.readText(original)).toBe('keep');
    expect(fs.canUndo()).toBe(false);
    expect(fs.canRedo()).toBe(true);
    expect(changes.at(-1)).toEqual([original, renamed]);

    await fs.redo();
    expect(await fs.readText(renamed)).toBe('keep');
    expect(fs.canRedo()).toBe(false);
    expect(changes.at(-1)).toEqual([original, renamed]);
  });

  it('newFolder 撤销删掉空文件夹、重做建回；文件夹里已有东西时不动它', async () => {
    const { fs } = await mounted();
    const name = await fs.newFolder(DESKTOP);
    const path = [...DESKTOP, name];
    await fs.undo();
    await flush();
    expect(fs.nodeAt(path)).toBeNull();
    await fs.redo();
    await flush();
    expect(fs.nodeAt(path)?.kind).toBe('folder');
    expect(fs.canRedo()).toBe(false);

    await fs.writeText([...path, 'mine.txt'], 'x');
    await fs.undo();
    await flush();
    expect(fs.nodeAt([...path, 'mine.txt'])).not.toBeNull();
    expect(fs.canUndo()).toBe(false);
  });

  it('duplicate 与 copyTo 撤销删掉副本、重做重新复制', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    await fs.writeText(original, 'keep');

    const copy = await fs.duplicate(original);
    expect(await fs.readText(copy)).toBe('keep');
    await fs.undo();
    await expect(fs.readText(copy)).rejects.toMatchObject({ code: 'ENOENT' });
    await fs.redo();
    expect(await fs.readText(copy)).toBe('keep');

    const docs = [...HOME, 'Documents'];
    const moved = await fs.copyTo(original, docs);
    expect(await fs.readText(moved)).toBe('keep');
    await fs.undo();
    await expect(fs.readText(moved)).rejects.toMatchObject({ code: 'ENOENT' });
  });

  it('moveTo 撤销移回原处、重做再移走', async () => {
    const { fs } = await mounted();
    const docs = [...HOME, 'Documents'];
    const original = [...docs, 'undo.txt'];
    await fs.writeText(original, 'keep');
    const moved = await fs.moveTo(original, DESKTOP);
    expect(moved).toEqual([...DESKTOP, 'undo.txt']);
    await fs.undo();
    expect(await fs.readText(original)).toBe('keep');
    await fs.redo();
    expect(await fs.readText([...DESKTOP, 'undo.txt'])).toBe('keep');
  });

  it('废纸篓并入命令栈：undo/redo 还原与再移回，canUndoTrash 保持废纸篓口径', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    await fs.writeText(original, 'keep');
    await fs.moveToTrash(original);
    expect(fs.canUndo()).toBe(true);
    expect(fs.canUndoTrash()).toBe(true);
    expect(fs.undoLabel()).toBe('Move to Trash');

    await fs.undo();
    expect(await fs.readText(original)).toBe('keep');
    expect(fs.canUndoTrash()).toBe(false);
    expect(fs.canRedo()).toBe(true);

    await fs.redo();
    expect(await fs.readText([...TRASH, 'undo.txt'])).toBe('keep');
    expect(fs.canUndoTrash()).toBe(true);
  });

  it('undoTrash 只撤销废纸篓命令，夹在中间的改名留在栈里', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    const trashed = [...TRASH, 'undo.txt'];
    await fs.writeText(original, 'keep');
    await fs.moveToTrash(original);
    await fs.rename(trashed, 'renamed.txt');
    await fs.undoTrash();
    expect(await fs.readText(original)).toBe('keep');
    expect(fs.undoLabel()).toBe('Rename');
    expect(fs.canUndoTrash()).toBe(false);
  });

  it('新命令清空重做栈；emptyTrash 清掉废纸篓命令；erase 清空整条栈', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    await fs.writeText(original, 'keep');
    await fs.rename(original, 'renamed.txt');
    await fs.undo();
    expect(fs.canRedo()).toBe(true);
    await fs.newFolder(DESKTOP);
    expect(fs.canRedo()).toBe(false);

    await fs.moveToTrash(original);
    await fs.emptyTrash();
    expect(fs.canUndoTrash()).toBe(false);
    expect(fs.canUndo()).toBe(true);

    await fs.erase();
    expect(fs.canUndo()).toBe(false);
    expect(fs.canRedo()).toBe(false);
  });

  it('撤销失败命令保留：旧名字被占用时 rename 撤销抛 EEXIST，腾出后可以撤销', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'undo.txt'];
    await fs.writeText(original, 'keep');
    await fs.rename(original, 'renamed.txt');
    await fs.writeText(original, 'blocker');
    await expect(fs.undo()).rejects.toMatchObject({ code: 'EEXIST' });
    expect(fs.canUndo()).toBe(true);
    await fs.run(store => store.remove(original));
    await fs.undo();
    expect(await fs.readText(original)).toBe('keep');
  });

  it('renameWith：replace 覆盖不记撤销，keepBoth 追加序号并记撤销', async () => {
    const { fs } = await mounted();
    const first = [...DESKTOP, 'a.txt'];
    const second = [...DESKTOP, 'b.txt'];
    await fs.writeText(first, 'one');
    await fs.writeText(second, 'two');

    await fs.renameWith(first, 'b.txt', 'replace');
    expect(await fs.readText(second)).toBe('one');
    expect(fs.canUndo()).toBe(false);

    await fs.writeText(first, 'three');
    const kept = await fs.renameWith(first, 'b.txt', 'keepBoth');
    expect(kept).toEqual([...DESKTOP, 'b 2.txt']);
    expect(await fs.readText(kept)).toBe('three');
    expect(await fs.readText(second)).toBe('one');
    expect(fs.undoLabel()).toBe('Rename');
    await fs.undo();
    expect(await fs.readText(first)).toBe('three');
  });

  it('setTags/tagsOf 存进偏好；改名迁移键、撤销迁回', async () => {
    const { fs } = await mounted();
    const original = [...DESKTOP, 'tagged.txt'];
    await fs.writeText(original, 'x');
    await flush();
    const node = fs.nodeAt(original);
    expect(fs.tagsOf(node ?? fs.root())).toEqual([]);

    await fs.setTags(original, ['red', 'blue', 'red']);
    expect(fs.tagsOf(node ?? fs.root())).toEqual(['red', 'blue']);

    await fs.rename(original, 'renamed.txt');
    await flush();
    const renamed = fs.nodeAt([...DESKTOP, 'renamed.txt']);
    expect(fs.tagsOf(renamed ?? fs.root())).toEqual(['red', 'blue']);
    expect(fs.tagsOf(node ?? fs.root())).toEqual([]);

    await fs.undo();
    await flush();
    expect(fs.tagsOf(fs.nodeAt(original) ?? fs.root())).toEqual(['red', 'blue']);
  });

  it('makeAlias 生成别名文件，aliasTarget 解析出目标；别名损坏时为 null', async () => {
    const { fs } = await mounted();
    const target = [...DESKTOP, 'prasenx.txt'];
    const alias = await fs.makeAlias(target);
    expect(alias).toEqual([...DESKTOP, 'prasenx.txt alias']);
    expect(await fs.readText(alias)).toBe('{"target":["Users","stevejobs","Desktop","prasenx.txt"]}');
    await flush();
    const node = fs.nodeAt(alias);
    expect(node).not.toBeNull();
    const resolved = await fs.aliasTarget(node ?? fs.root());
    expect(resolved?.path).toEqual(target);

    await fs.writeText(alias, 'not json');
    expect(await fs.aliasTarget(node ?? fs.root())).toBeNull();
  });

  it('首次压缩时才加载 ZIP 实现，归档重名追加序号', async () => {
    const { fs } = await mounted();
    expect(zipLoaded).not.toHaveBeenCalled();
    const target = await fs.compressToZip([[...DESKTOP, 'prasenx.txt']], DESKTOP);
    expect(zipLoaded).toHaveBeenCalledTimes(1);
    expect(target).toEqual([...DESKTOP, 'prasenx.txt.zip']);
    const bytes = await fs.read(target);
    expect(bytes.byteLength).toBeGreaterThan(40);
    expect(Array.from(bytes.slice(-22, -18))).toEqual([0x50, 0x4b, 0x05, 0x06]);
    expect(await fs.compressToZip([[...DESKTOP, 'prasenx.txt']], DESKTOP)).toEqual([...DESKTOP, 'prasenx.txt 2.zip']);
  });
});
