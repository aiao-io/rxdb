import type { GenerationJobSummary } from '@aiao-media/api-contracts';
import { TestBed } from '@angular/core/testing';
import { webcrypto } from 'node:crypto';
import type { EventEmitter } from 'node:events';
import { BehaviorSubject, Subject } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { ImageDeleteReview } from '../local-data/image-delete';
import { ImageUploadQueue } from '../local-data/image-upload-queue';
import { LocalMediaStore, type LocalWorkSummary } from '../local-data/index';
import type { WorkspaceRegistryState } from '../local-data/workspace-registry';
import { WorkspaceRegistryStore } from '../local-data/workspace-registry-store';
import { readBackupSelection, readBackupWorkspaces, rememberBackupSelection } from './backup-workspaces';
import { LocalImageMvp } from './local-image-mvp';
import type { LocalProvider } from './local-provider';
import * as providerApi from './local-provider';
import { ProductClient } from './product-client';
import { plainPrompt } from './prompts/prompt-state';
import * as relayApi from './relay-task-client';
import { SupabaseAuthClient } from './supabase-auth';
import type { LibraryWork } from './work-library-session';

const cleanup: (() => void)[] = [];
const initialize = LocalImageMvp.prototype.ngOnInit;
const backupApi = vi.hoisted(() => ({
  createLocalBackup: vi.fn<(typeof import('./local-backup'))['createLocalBackup']>(),
  readLocalBackup: vi.fn<(typeof import('./local-backup'))['readLocalBackup']>()
}));
vi.mock('./local-backup', () => backupApi);

type LocalPreferenceChange = Parameters<LocalMediaStore['savePreferences']>[0][number];
type LockCallback = (lock: Lock | null) => unknown;

const profileId = '10000000-0000-4000-8000-000000000001';
const nextProfileId = '10000000-0000-4000-8000-000000000002';
const provider: LocalProvider = {
  id: '10000000-0000-4000-8000-000000000003',
  name: '测试供应商',
  baseUrl: 'https://provider.example',
  model: 'fixture-model',
  mode: 'direct',
  rememberKey: false
};
const job: GenerationJobSummary = {
  id: '10000000-0000-4000-8000-000000000004',
  request: {
    kind: 'image',
    operation: 'text-to-image',
    providerInstanceId: provider.id,
    providerRevision: 1,
    modelId: provider.model,
    prompt: '测试图片',
    aspectRatio: 'square'
  },
  status: 'completed',
  createdAt: '2026-10-25T00:00:00Z',
  updatedAt: '2026-10-25T00:00:00Z',
  delivery: { status: 'available', expiresAt: null, acknowledgedAt: null },
  failure: null
};
const work: LibraryWork = {
  jobId: job.id,
  prompt: job.request.prompt,
  modelId: provider.model,
  bytes: 10,
  status: 'saved',
  viewKey: 'fixture-file',
  url: null,
  previewStatus: 'idle'
};

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (error: Error) => void;
  const promise = new Promise<T>((yes, no) => {
    resolve = yes;
    reject = no;
  });
  return { promise, resolve, reject };
}

function memoryStore() {
  const preferences = new Map<string, { payload: string; revision: number }>();
  preferences.set('providers-v1', {
    payload: JSON.stringify({ providers: [provider], defaultId: provider.id }),
    revision: 1
  });
  const works = new BehaviorSubject<LocalWorkSummary[]>([]);
  const count = new BehaviorSubject(0);
  const updates = new Subject<{ payload: string; revision: number } | null>();
  const draftUpdates = new Subject<null>();
  const syncedWorks = new Subject<[]>();
  const preference = vi.fn(async (key: string) => preferences.get(key) ?? null);
  const savePreferences = vi.fn(async (changes: readonly LocalPreferenceChange[]) =>
    changes.map(change => {
      const revision = (preferences.get(change.key)?.revision ?? 0) + 1;
      preferences.set(change.key, { payload: change.payload, revision });
      return revision;
    })
  );
  const store = {
    preference,
    preferences: vi.fn(async (prefix: string, after = '', limit = 100) =>
      [...preferences]
        .filter(([key]) => key.startsWith(prefix) && key > after)
        .sort(([a], [b]) => a.localeCompare(b))
        .slice(0, limit)
        .map(([key, value]) => ({ key, ...value }))
    ),
    savePreferences,
    ensurePreference: vi.fn(async (key: string, payload: string) => {
      if (!preferences.has(key)) preferences.set(key, { payload, revision: 1 });
      return preferences.get(key)!;
    }),
    savePreference: vi.fn(
      async (key: string, payload: string, revision: number | null) =>
        (await savePreferences([{ key, payload, revision }]))[0]
    ),
    collection: vi.fn(async (name: string) => {
      const value = preferences.get(name === 'providers' ? 'providers-v1' : 'tasks-v1');
      const rows: { id: string }[] =
        value ?
          name === 'providers' ?
            JSON.parse(value.payload).providers
          : JSON.parse(value.payload)
        : [];
      return rows.map(row => ({ sourceId: row.id, payload: JSON.stringify(row), status: 'ready' }));
    }),
    preference$: vi.fn(() => updates),
    studioDraft: vi.fn(async () => null),
    studioDraft$: vi.fn(() => draftUpdates),
    saveStudioDraft: vi.fn(async (state: Parameters<LocalMediaStore['saveStudioDraft']>[0]) => ({
      state,
      revision: 1
    })),
    works$: vi.fn(() => works),
    list: vi.fn(async () => works.value),
    workCount$: vi.fn(() => count),
    syncedWorks$: vi.fn(() => syncedWorks),
    saveResult: vi.fn<() => Promise<void>>(async () => undefined),
    delete: vi.fn<() => Promise<void>>(async () => undefined),
    imageInfo: vi.fn<LocalMediaStore['imageInfo']>(async () => ({
      sha256: 'a'.repeat(64),
      bytes: 10,
      mimeType: 'image/png',
      width: 1,
      height: 1,
      providerInstanceId: provider.id
    })),
    close: vi.fn(async () => undefined),
    activateDevTools: vi.fn(),
    release: vi.fn(),
    previewImage: vi.fn(async () => ({ url: 'blob:preview', mimeType: 'image/png' as const }))
  };
  return { store, preferences, works, count, updates, syncedWorks };
}

function rig() {
  const fixture = TestBed.createComponent(LocalImageMvp);
  fixture.changeDetectorRef.detach();
  const component = fixture.componentInstance;
  const memory = memoryStore();
  Object.assign(component, {
    store: memory.store,
    profileId,
    imageSyncDestination: () => ({ account: 'creator@example.test', workspaceId: nextProfileId }),
    imageUploadQueue: (signal: AbortSignal) =>
      ImageUploadQueue.open(
        memory.store as unknown as LocalMediaStore,
        {
          origin: 'https://platform.example',
          userId: profileId,
          workspaceId: nextProfileId,
          profileId
        },
        signal
      )
  });
  component.localStatus.set('ready');
  component.models.set([{ id: 'standard', name: '平台生图', credits: 3, protocol: 'openai' }]);
  component.modelId.set('standard');
  component.editorReady.set(true);
  component.promptState.set(plainPrompt('测试图片'));
  return { fixture, component, ...memory };
}

describe('sync interaction boundaries', () => {
  it('停止同步后丢弃迟到的远端配额并清除旧范围的统计', async () => {
    const { component } = rig();
    const response = deferred<unknown>();
    vi.spyOn(component.adminApi, 'manageSync').mockReturnValue(response.promise);
    component.remoteQuota.set('旧范围');
    const pending = component.inspectRemoteQuota();
    component.stopSync();
    response.resolve({ records: 7, active: 7, bytes: 8, recordLimit: 20000, byteLimit: 67108864 });
    await pending;
    expect(component.remoteQuota()).toBe('');
  });

  it('其他标签页停止同步后，迟到的导出错误不覆盖新范围的状态', async () => {
    const { component } = rig();
    const response = deferred<unknown>();
    vi.spyOn(component.adminApi, 'manageSync').mockReturnValue(response.promise);
    const pending = component.exportRemoteMetadata();
    component.onWorkspaceChanged(
      new StorageEvent('storage', {
        key: `aiao-media-sync-paused-v1:::${profileId}`,
        newValue: '1'
      })
    );
    component.authMessage.set('当前范围');
    response.reject(new Error('旧范围的请求失败'));
    await pending;
    expect(component.authMessage()).toBe('当前范围');
  });

  it('另一标签页停止图片同步时中止原图传输，元数据同步继续', () => {
    const r = rig();
    const scope = new AbortController();
    const pause = vi.fn();
    r.component.imageSyncEnabled.set(true);
    Object.assign(r.component, { imageSyncScope: scope, product: { pause, close: vi.fn() } });

    r.component.onWorkspaceChanged(
      new StorageEvent('storage', {
        key: `aiao-media-image-sync-v1:::${profileId}`,
        newValue: null
      })
    );

    expect(r.component.imageSyncEnabled()).toBe(false);
    expect(scope.signal.aborted).toBe(true);
    expect(pause).not.toHaveBeenCalled();
    expect(r.component.syncPaused()).toBe(false);
  });

  it('另一标签页停止同步时同时停止原图上传并中止在途传输', () => {
    const r = rig();
    const scope = new AbortController();
    r.component.imageSyncEnabled.set(true);
    Object.assign(r.component, { imageSyncScope: scope });

    r.component.onWorkspaceChanged(
      new StorageEvent('storage', {
        key: `aiao-media-sync-paused-v1:::${profileId}`,
        newValue: '1'
      })
    );

    expect(r.component.syncPaused()).toBe(true);
    expect(r.component.imageSyncEnabled()).toBe(false);
    expect(scope.signal.aborted).toBe(true);
  });

  it('手动恢复平台同步时恢复本账号已确认的原图范围', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.authStatus.set('signed-in');
    r.component.syncInitialized.set(true);
    localStorage.setItem(`aiao-media-image-sync-v1:::${profileId}`, 'future');
    Object.assign(r.component, { product: { synchronize: vi.fn(), pause: vi.fn(), close: vi.fn() } });

    r.component.stopSync();
    expect(r.component.imageSyncEnabled()).toBe(false);
    await r.component.synchronize();

    expect(r.component.syncPaused()).toBe(false);
    expect(r.component.imageSyncEnabled()).toBe(true);
  });

  it('defers manual image writes while metadata is syncing', async () => {
    const r = rig();
    Object.assign(r.component, { resultBlob: new Blob(['image'], { type: 'image/png' }) });
    r.component.job.set(job);
    r.component.sync.update(state => ({ ...state, busy: true }));

    await r.component.saveResult();

    expect(r.store.saveResult).not.toHaveBeenCalled();
    r.component.sync.update(state => ({ ...state, busy: false }));
    await r.component.saveResult();
    expect(r.store.saveResult).toHaveBeenCalledOnce();
  });

  it('preserves draft conflict choices until syncing stops', async () => {
    const r = rig();
    const studio = { reload: vi.fn(), keepCurrent: vi.fn(), close: vi.fn() };
    Object.assign(r.component, { studio });
    r.component.sync.update(state => ({ ...state, busy: true }));

    await r.component.reloadDraft();
    await r.component.overwriteDraft();

    expect(studio.reload).not.toHaveBeenCalled();
    expect(studio.keepCurrent).not.toHaveBeenCalled();
  });

  it('keeps an uncertain task locked while syncing its metadata', async () => {
    const r = rig();
    r.component.job.set({ ...job, status: 'needs_review' });
    r.component.uncertain.set(true);
    r.component.sync.update(state => ({ ...state, busy: true }));
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);

    await r.component.acknowledgeUnknown();

    expect(confirm).not.toHaveBeenCalled();
    expect(r.component.uncertain()).toBe(true);
    expect(r.store.savePreferences).not.toHaveBeenCalled();
  });

  it('defers remote original retrieval until syncing stops', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.sync.update(state => ({ ...state, busy: true }));
    const controller = vi.fn();
    Object.assign(r.component, { imageSyncController: controller });

    await r.component.restoreRemoteWork({
      version: 1,
      jobId: job.id,
      providerInstanceId: provider.id,
      modelId: provider.model,
      prompt: job.request.prompt,
      width: 1,
      height: 1,
      bytes: 10,
      sha256: 'fixture-sha',
      mimeType: 'image/png',
      createdAt: job.createdAt
    });

    expect(controller).not.toHaveBeenCalled();
    expect(r.component.imageSyncBusy()).toBe(false);
  });
});

async function boot(
  prepare: (r: ReturnType<typeof rig>) => void = () => undefined,
  options: {
    rootOf?: WorkspaceRegistryStore['rootOf'];
    waitReady?: boolean;
    registryState?: WorkspaceRegistryState;
  } = {}
) {
  const r = rig();
  prepare(r);
  const state: WorkspaceRegistryState = options.registryState ?? {
    version: 1,
    generation: 0,
    selectedId: profileId,
    profiles: [
      { id: profileId, account: null, binding: null },
      { id: nextProfileId, account: null, binding: null }
    ]
  };
  let row = { payload: JSON.stringify(state), revision: 1 };
  const changes = new Subject<string | null>();
  const metadata = {
    rootOf: vi.fn(options.rootOf ?? (async () => profileId)),
    read: vi.fn(async () => row),
    write: vi.fn(async (_id: string, payload: string) => {
      row = { payload, revision: row.revision + 1 };
    }),
    watch: vi.fn(() => changes),
    close: vi.fn(async () => undefined)
  };
  vi.spyOn(LocalMediaStore, 'open').mockResolvedValue(r.store as unknown as LocalMediaStore);
  vi.spyOn(WorkspaceRegistryStore, 'open').mockResolvedValue(metadata as unknown as WorkspaceRegistryStore);
  initialize.call(r.component);
  if (options.waitReady !== false) {
    await vi.waitFor(() => expect(r.component.localStatus()).toBe('ready'));
    await vi.waitFor(() => expect(metadata.watch).toHaveBeenCalled());
  }
  return { ...r, metadata, changes };
}

beforeEach(() => {
  TestBed.overrideComponent(LocalImageMvp, { set: { template: '', imports: [] } });
  vi.spyOn(LocalImageMvp.prototype, 'ngOnInit').mockImplementation(() => undefined);
  vi.stubGlobal('crypto', webcrypto);
  localStorage.clear();
  sessionStorage.clear();
  backupApi.createLocalBackup.mockReset();
  backupApi.readLocalBackup.mockReset();
  history.replaceState(null, '', '/');
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new Error('测试禁止真实网络')))
  );
  vi.stubGlobal('navigator', {
    userAgent: navigator.userAgent,
    locks: {
      request: vi.fn(async (name: string, options: LockOptions | LockCallback, callback?: LockCallback) =>
        (typeof options === 'function' ? options : callback!)({ name, mode: 'exclusive' })
      )
    },
    storage: { estimate: vi.fn(async () => ({ usage: 1048576, quota: 10485760 })), persist: vi.fn(async () => true) },
    clipboard: { writeText: vi.fn(async () => undefined) }
  });
  vi.stubGlobal('scrollTo', vi.fn());
  Object.defineProperty(URL, 'createObjectURL', {
    value: vi.fn(() => 'blob:result'),
    writable: true,
    configurable: true
  });
  Object.defineProperty(URL, 'revokeObjectURL', { value: vi.fn(), writable: true, configurable: true });
});
afterEach(() => {
  TestBed.resetTestingModule();
  for (const restore of cleanup.splice(0)) restore();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('平台账号同步入口', () => {
  const config = { url: 'https://platform.supabase.co', anonKey: 'sb_publishable_fixture' };
  const access = { config, userId: profileId, session: { access_token: 'platform-session' } };

  it('连接平台后直接打开账号窗口，不请求用户项目授权或初始化', async () => {
    const r = rig();
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', config);
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    vi.spyOn(SupabaseAuthClient.prototype, 'subscribe').mockReturnValue(() => undefined);
    const confirm = vi.spyOn(window, 'confirm');
    Object.assign(r.component, { checkpoint: vi.fn(), reconcileIdentity: vi.fn() });

    await r.component.changeSyncTarget('platform');

    expect(confirm).not.toHaveBeenCalled();
    expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('/api/supabase/'))).toBe(false);
    expect(r.component.targetKind()).toBe('platform');
    expect(r.component.authOpen()).toBe(true);
    expect(JSON.parse(localStorage.getItem('aiao-media-sync-target-v1')!)).toEqual({ kind: 'platform' });
  });

  it('平台服务未配置时保持断开，不调用用户项目', async () => {
    const r = rig();
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', null);
    await r.component.changeSyncTarget('platform');
    expect(r.component.targetKind()).toBe('disconnected');
    expect(r.component.targetMessage()).toContain('尚未启用');
    expect(fetch).not.toHaveBeenCalled();
  });

  it('首次同步检查平台协议，通过后才展示上传范围', async () => {
    const r = rig();
    const requestEnable = vi.fn();
    r.component.targetKind.set('platform');
    r.component.syncReady.set(true);
    Object.assign(r.component, {
      product: { requestEnable, pause: vi.fn(), close: vi.fn() },
      adminApi: { authorization: vi.fn(async () => access) }
    });
    vi.mocked(fetch).mockResolvedValue(Response.json({ protocol: 1, rls: true, metadataOnly: true }));

    await r.component.enableSync();

    expect(fetch).toHaveBeenCalledWith(`${config.url}/rest/v1/rpc/media_sync_capabilities`, expect.any(Object));
    expect(requestEnable).toHaveBeenCalledOnce();
  });

  it('平台协议不可用时不进入同步确认，保留本机数据', async () => {
    const r = rig();
    const requestEnable = vi.fn();
    r.component.targetKind.set('platform');
    r.component.syncReady.set(true);
    Object.assign(r.component, {
      product: { requestEnable, pause: vi.fn(), close: vi.fn() },
      adminApi: { authorization: vi.fn(async () => access) }
    });
    vi.mocked(fetch).mockResolvedValue(new Response('', { status: 503 }));

    await r.component.enableSync();

    expect(requestEnable).not.toHaveBeenCalled();
    expect(r.component.authMessage()).toContain('平台');
    expect(r.store.saveResult).not.toHaveBeenCalled();
  });

  it('预览图片范围不默认选中、不请求远端或写队列，取消保持原有开关', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.component.imageSyncEnabled.set(true);
    r.works.next([work]);

    await r.component.prepareImageSync();

    expect(r.component.imageSyncChoice()).toBeNull();
    expect(r.component.imageSyncSelection()?.eligibleCount).toBe(1);
    expect(fetch).not.toHaveBeenCalled();
    expect(r.store.savePreferences).not.toHaveBeenCalled();
    r.component.cancelImageSyncSelection();
    expect(r.component.imageSyncSelection()).toBeNull();
    expect(r.component.imageSyncEnabled()).toBe(true);
    expect([...r.preferences.keys()].filter(key => key.startsWith('iq-'))).toHaveLength(0);
  });
  it('预览图片范围期间取消后，迟到的文件核对结果不能重新打开确认', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    const info = deferred<Awaited<ReturnType<LocalMediaStore['imageInfo']>>>();
    r.store.imageInfo.mockReturnValue(info.promise);
    const preparing = r.component.prepareImageSync();
    await vi.waitFor(() => expect(r.store.imageInfo).toHaveBeenCalledOnce());
    r.component.cancelImageSyncSelection();
    info.resolve({
      sha256: 'a'.repeat(64),
      bytes: 10,
      mimeType: 'image/png',
      width: 1,
      height: 1,
      providerInstanceId: provider.id
    });
    await preparing;
    expect(r.component.imageSyncSelection()).toBeNull();
    expect(r.component.imageSyncSelectionTarget()).toBeNull();
    expect(r.store.savePreferences).not.toHaveBeenCalled();
  });
  it('确认只使用预览名单与摘要，后来新增和变更的源不能替换授权', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    const upload = vi.fn(async () => ({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' }));
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    await r.component.prepareImageSync();
    r.works.next([work, { ...work, jobId: nextProfileId }]);
    r.store.imageInfo.mockResolvedValue({
      sha256: 'b'.repeat(64),
      bytes: 11,
      mimeType: 'image/png',
      width: 1,
      height: 1,
      providerInstanceId: provider.id
    });
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );
    r.component.imageSyncChoice.set('existing');
    await r.component.enableImageSync();
    expect(r.store.list).toHaveBeenCalledOnce();
    expect(upload).not.toHaveBeenCalled();
    const entries = [...r.preferences]
      .filter(([key]) => key.startsWith('iq-'))
      .map(([, row]) => JSON.parse(row.payload));
    expect(entries).toHaveLength(1);
    expect(entries[0]).toMatchObject({ sourceId: job.id, sha256: 'a'.repeat(64), bytes: 10, status: 'failed' });
  });
  it('范围写入失败保留预览，不启用新开关或派发上传', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    const upload = vi.fn();
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('existing');
    r.store.savePreferences.mockRejectedValue(new Error('设备磁盘已满'));
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );
    await r.component.enableImageSync();
    expect(r.component.imageSyncEnabled()).toBe(false);
    expect(localStorage.getItem(`aiao-media-image-sync-v1:::${profileId}`)).toBeNull();
    expect(r.component.imageSyncSelection()?.count).toBe(1);
    expect(r.component.imageSyncMessage()).toContain('磁盘已满');
    expect(upload).not.toHaveBeenCalled();
  });
  it('停止当前同步范围会清理尚未确认的预览', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    await r.component.prepareImageSync();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await r.component.stopImageSync();
    expect(r.component.imageSyncSelection()).toBeNull();
    expect(r.component.imageSyncSelectionTarget()).toBeNull();
    expect(r.component.imageSyncChoice()).toBeNull();
  });
  it('当前文件分片进度与完整原图确认独立，完成后清理当前文件进度', async () => {
    const r = rig();
    const done = deferred<void>();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({
        upload: async (_id: string, _identity: unknown, report: (bytes: number) => void) => {
          report(5);
          await done.promise;
          return { sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' };
        }
      }))
    });
    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('existing');
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );
    const uploading = r.component.enableImageSync();
    try {
      await vi.waitFor(() =>
        expect(r.component.imageSyncFileProgress()).toMatchObject({ sourceId: job.id, uploadedBytes: 5, bytes: 10 })
      );
      expect(r.component.imageSyncProgress()).toContain('已确认 0 字节');
    } finally {
      done.resolve();
      await uploading;
    }
    expect(r.component.imageSyncFileProgress()).toBeNull();
    expect(r.component.imageSyncProgress()).toContain('已确认 10 字节');
  });
  it('恢复已确认开关后自动调度持久队列，不扫描或补传未选历史作品', async () => {
    const r = rig();
    const queue = await ImageUploadQueue.open(
      r.store as unknown as LocalMediaStore,
      {
        origin: 'https://platform.example',
        userId: profileId,
        workspaceId: nextProfileId,
        profileId
      },
      new AbortController().signal
    );
    await queue.enqueue(job.id, 'future');
    const upload = vi.fn(async () => ({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' }));
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ upload })) });
    r.works.next([work, { ...work, jobId: nextProfileId }]);
    r.component.targetKind.set('platform');
    r.component.authStatus.set('signed-in');
    r.component.syncInitialized.set(true);
    localStorage.setItem(`aiao-media-image-sync-v1:::${profileId}`, 'future');

    const restore = Reflect.get(r.component, 'restoreImageSyncPreference') as () => void;
    restore.call(r.component);
    await vi.waitFor(() => expect(r.component.imageSyncMessage()).toBe('已同步 1 张原图。'));

    expect(upload).toHaveBeenCalledExactlyOnceWith(job.id, { sha256: 'a'.repeat(64), bytes: 10 }, expect.any(Function));
    expect(r.store.list).not.toHaveBeenCalled();
    expect(r.component.imageSyncProgress()).toContain('已确认 10 字节');
    expect([...r.preferences.keys()].filter(key => key.startsWith('iq-'))).toHaveLength(1);
  });

  it('图片范围先全部持久入队，第一张失败仍调度第二张', async () => {
    const r = rig();
    const upload = vi
      .fn()
      .mockRejectedValueOnce(new Error('原图未确认'))
      .mockResolvedValue({
        sha256: 'a'.repeat(64),
        bytes: 10,
        status: 'uploaded'
      });
    r.store.imageInfo.mockResolvedValue({
      sha256: 'a'.repeat(64),
      bytes: 10,
      mimeType: 'image/png',
      width: 1,
      height: 1,
      providerInstanceId: provider.id
    });
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work, { ...work, jobId: nextProfileId }]);
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );

    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('existing');
    await r.component.enableImageSync();

    expect(upload).toHaveBeenCalledTimes(2);
    expect([...r.preferences.keys()].filter(key => key.startsWith('iq-'))).toHaveLength(2);
    expect(r.component.imageSyncMessage()).toContain('失败 1');
  });

  it.each([false, true])('没有任务历史时仍上传已保存原图，跳过损坏作品；已启用状态=%s', async enabled => {
    const r = rig();
    const upload = vi.fn(async () => ({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' }));
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.component.imageSyncEnabled.set(enabled);
    r.component.history.set([]);
    r.works.next([work, { ...work, jobId: 'broken-file', status: 'broken' }]);
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );

    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('existing');
    await r.component.enableImageSync();

    expect(r.store.list).toHaveBeenCalledOnce();
    expect(upload).toHaveBeenCalledExactlyOnceWith(job.id, { sha256: 'a'.repeat(64), bytes: 10 }, expect.any(Function));
    expect(r.component.imageSyncEnabled()).toBe(true);
    expect(r.component.imageSyncMessage()).toBe('已同步 1 张原图。');
  });

  it('已有原图范围没有候选时明确说明零张，不报告同步成功', async () => {
    const r = rig();
    const upload = vi.fn(async () => ({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' }));
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.component.history.set([job]);
    r.works.next([{ ...work, status: 'broken' }]);
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(fetch).mockResolvedValue(
      Response.json({
        protocol: 1,
        privateBucket: 'aiao-media-images',
        maxBytes: 16777216,
        resumable: true,
        lifecycle: 1,
        metadataOnly: false
      })
    );

    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('existing');
    await r.component.enableImageSync();

    expect(upload).not.toHaveBeenCalled();
    expect(r.component.imageSyncMessage()).toBe('当前没有可上传的本机原图，已开启以后保存图片的自动同步。');
    expect(r.component.imageSyncEnabled()).toBe(true);
  });

  it('原图范围取消或平台Storage不可用时不上传', async () => {
    const r = rig();
    const upload = vi.fn(async () => ({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' }));
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    Object.assign(r.component, {
      adminApi: { authorization: vi.fn(async () => access) },
      imageSyncController: vi.fn(async () => ({ upload }))
    });
    await r.component.prepareImageSync();
    await r.component.enableImageSync();
    r.component.cancelImageSyncSelection();
    expect(fetch).not.toHaveBeenCalled();
    await r.component.prepareImageSync();
    r.component.imageSyncChoice.set('future');
    vi.mocked(fetch).mockResolvedValue(new Response('', { status: 503 }));
    await r.component.enableImageSync();
    expect(upload).not.toHaveBeenCalled();
    expect(r.component.imageSyncEnabled()).toBe(false);
    expect(r.component.imageSyncMessage()).toContain('平台');
  });
});

describe('平台原图同步隔离', () => {
  const userId = '20000000-0000-4000-8000-000000000001';
  const projects = {
    a: {
      url: 'https://aaaaaaaaaaaaaaaaaaaa.supabase.co',
      token: 'token-a',
      workspace: '20000000-0000-4000-8000-00000000000a'
    },
    b: {
      url: 'https://bbbbbbbbbbbbbbbbbbbb.supabase.co',
      token: 'token-b',
      workspace: '20000000-0000-4000-8000-00000000000b'
    }
  };
  const png = Uint8Array.from(
    atob('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jV1kAAAAASUVORK5CYII='),
    char => char.charCodeAt(0)
  );
  // 直接给字节：jsdom 的 Blob 交给 Node 的 Response 会被当成字符串。
  const original = () => new Response(png.slice(), { headers: { 'content-type': 'image/png' } });
  // jsdom 的 crypto 没有 subtle，摘要校验用 Node 的 WebCrypto。
  beforeEach(() => vi.stubGlobal('crypto', webcrypto));
  async function remoteWork() {
    const sha256 = [...new Uint8Array(await crypto.subtle.digest('SHA-256', png))]
      .map(value => value.toString(16).padStart(2, '0'))
      .join('');
    return {
      version: 1 as const,
      jobId: '20000000-0000-4000-8000-000000000003',
      prompt: '远端作品',
      modelId: provider.model,
      providerInstanceId: provider.id,
      mimeType: 'image/png' as const,
      width: 1,
      height: 1,
      bytes: png.byteLength,
      sha256,
      createdAt: '2026-10-30T00:00:00Z'
    };
  }
  /** 接上一个已登录、已绑定工作区的平台账号，略过真实登录与工作区选择。 */
  function connect(component: LocalImageMvp, project: (typeof projects)['a']) {
    const config = { url: project.url, anonKey: 'sb_publishable_fixture' };
    component.targetKind.set('platform');
    Object.assign(component, {
      auth: {
        config,
        authorizeProduct: vi.fn(async () => ({ config, session: { access_token: project.token }, userId })),
        dispose: vi.fn()
      },
      registryState: {
        version: 1,
        generation: 0,
        selectedId: profileId,
        profiles: [
          {
            id: profileId,
            account: { userId, projectOrigin: project.url },
            binding: { initialized: true, remoteWorkspaceId: project.workspace }
          }
        ]
      }
    });
  }
  /** 文件记录按请求所属项目的工作区应答；原图字节可由用例推迟。 */
  function serve(
    work: Awaited<ReturnType<typeof remoteWork>>,
    object: () => Promise<Response> = async () => original()
  ) {
    vi.mocked(fetch).mockImplementation(async input => {
      const url = String(input);
      const project = Object.values(projects).find(item => url.startsWith(item.url));
      if (!project) return object();
      return Response.json([
        {
          id: '20000000-0000-4000-8000-000000000004',
          workspaceId: project.workspace,
          sourceId: work.jobId,
          version: work.sha256,
          path: `${userId}/${project.workspace}/${work.jobId}/${work.sha256}.png`,
          mimeType: 'image/png',
          width: 1,
          height: 1,
          bytes: work.bytes,
          sha256: work.sha256,
          status: 'uploaded',
          deleted: false,
          revision: 2,
          baseRevision: 1
        }
      ]);
    });
  }

  it('远端图库每页最多 24 张，翻页不下载原图，离开图库释放预览', async () => {
    const r = rig();
    const work = await remoteWork();
    const entries = Array.from({ length: 53 }, (_, index) => ({
      ...work,
      jobId: `remote-${index}`,
      createdAt: new Date(Date.UTC(2026, 10, 14, 0, 0, 53 - index)).toISOString()
    }));
    r.component.localWorksKnown.set(true);
    r.component.syncedWorks.set(entries);
    r.component.view.set('library');
    expect(r.component.remoteLibraryPage().works).toEqual(entries.slice(0, 24));
    r.component.remoteLibraryGo(2);
    expect(r.component.remoteLibraryPage().works).toEqual(entries.slice(24, 48));
    expect(fetch).not.toHaveBeenCalled();
    r.component.remoteLibraryGo(3);
    expect(r.component.remoteLibraryPage().works).toEqual(entries.slice(48));
    r.component.syncedWorks.set(entries.slice(0, 25));
    expect(r.component.remoteLibraryPage().page).toBe(2);
  });

  it('已确认删除的摘要出现新的有效远端版本时，预览核对后解除旧删除提示', async () => {
    const r = rig();
    const work = await remoteWork();
    const preview = vi.fn(async () => ({ url: 'blob:new-version', mimeType: 'image/png' as const }));
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ preview })) });
    connect(r.component, projects.a);
    r.component.authUser.set({ id: userId, email: 'creator@example.test' });
    r.component.syncInitialized.set(true);
    r.component.localWorksKnown.set(true);
    r.component.syncedWorks.set([work]);
    r.component.imageDeleteStates.set(new Map([[`${work.jobId}:${work.sha256}`, 'complete']]));
    r.component.view.set('library');
    r.fixture.detectChanges();
    r.component.remoteWorkVisible(work, true);
    await vi.waitFor(() => expect(preview).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect(r.component.remoteImagePreview(work)?.status).toBe('ready'));
    expect(r.component.remoteImageDeleteState(work.jobId, work.sha256)).toBeNull();
    expect(r.store.saveResult).not.toHaveBeenCalled();
  });

  it('删除期间取消的旧预览即使迟到成功，也不能解除已经完成的删除状态', async () => {
    const r = rig();
    const work = await remoteWork();
    const pending = deferred<{ url: string; mimeType: 'image/png' }>();
    const preview = vi.fn(() => pending.promise);
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ preview })) });
    connect(r.component, projects.a);
    r.component.authUser.set({ id: userId, email: 'creator@example.test' });
    r.component.syncInitialized.set(true);
    r.component.localWorksKnown.set(true);
    r.component.syncedWorks.set([work]);
    r.component.view.set('library');
    r.fixture.detectChanges();
    r.component.remoteWorkVisible(work, true);
    await vi.waitFor(() => expect(preview).toHaveBeenCalledOnce());
    const key = `${work.jobId}:${work.sha256}`;
    r.component.imageDeleteStates.set(new Map([[key, 'pending']]));
    r.fixture.detectChanges();
    r.component.imageDeleteStates.set(new Map([[key, 'complete']]));
    r.fixture.detectChanges();
    pending.resolve({ url: 'blob:deleted-old-version', mimeType: 'image/png' });
    await vi.waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:deleted-old-version'));
    expect(r.component.remoteImageDeleteState(work.jobId, work.sha256)).toBe('complete');
    expect(r.component.remoteImagePreview(work)?.status).not.toBe('ready');
  });

  it('可见远端预览只占内存，停止同步后旧预览取消并释放迟到 URL', async () => {
    const r = rig();
    const work = await remoteWork();
    const pending = deferred<{ url: string; mimeType: 'image/png' }>();
    const preview = vi.fn(() => pending.promise);
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ preview })) });
    connect(r.component, projects.a);
    r.component.authUser.set({ id: userId, email: 'creator@example.test' });
    r.component.syncInitialized.set(true);
    r.component.localWorksKnown.set(true);
    r.component.syncedWorks.set([work]);
    r.component.view.set('library');
    r.fixture.detectChanges();
    expect(preview).not.toHaveBeenCalled();
    r.component.remoteWorkVisible(work, true);
    await vi.waitFor(() => expect(preview).toHaveBeenCalledOnce());
    expect(r.component.remoteImagePreview(work)?.status).toBe('loading');
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await r.component.stopImageSync();
    pending.resolve({ url: 'blob:stale-preview', mimeType: 'image/png' });
    await vi.waitFor(() => expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:stale-preview'));
    expect(r.store.saveResult).not.toHaveBeenCalled();
    expect(r.component.remoteImagePreview(work)?.status).not.toBe('ready');
  });

  it('自动上传顺序执行，全部结束后清除同步状态并保留失败计数', async () => {
    const r = rig();
    const first = deferred<{ sha256: string; bytes: number; status: string }>();
    const second = deferred<{ sha256: string; bytes: number; status: string }>();
    const upload = vi.fn().mockReturnValueOnce(first.promise).mockReturnValueOnce(second.promise);
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ upload })) });
    r.component.targetKind.set('platform');
    r.component.imageSyncEnabled.set(true);
    const syncSavedImage = Reflect.get(r.component, 'syncSavedImage') as (task: GenerationJobSummary) => Promise<void>;

    const firstUpload = syncSavedImage.call(r.component, job);
    const secondUpload = syncSavedImage.call(r.component, { ...job, id: nextProfileId });
    await vi.waitFor(() => expect(upload).toHaveBeenCalledOnce());
    expect(r.component.syncActive()).toBe(true);
    first.resolve({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' });
    await vi.waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
    expect(r.component.syncActive()).toBe(true);
    second.reject(new Error('原图上传未完成'));
    await Promise.all([firstUpload, secondUpload]);

    expect(r.component.syncActive()).toBe(false);
    expect(r.component.imageSyncMessage()).toContain('失败 1');
  });

  it('旧作用域自动上传结束时不清除新作用域的同步状态', async () => {
    const r = rig();
    const previous = deferred<void>();
    const current = deferred<{ sha256: string; bytes: number; status: string }>();
    const upload = vi.fn().mockReturnValueOnce(previous.promise).mockReturnValueOnce(current.promise);
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ upload })) });
    r.component.targetKind.set('platform');
    r.component.imageSyncEnabled.set(true);
    const syncSavedImage = Reflect.get(r.component, 'syncSavedImage') as (task: GenerationJobSummary) => Promise<void>;
    const previousUpload = syncSavedImage.call(r.component, job);
    await vi.waitFor(() => expect(upload).toHaveBeenCalledOnce());
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    await r.component.stopImageSync();
    expect(r.component.syncActive()).toBe(false);
    Object.assign(r.component, {
      imageUploadQueue: (signal: AbortSignal) =>
        ImageUploadQueue.open(
          r.store as unknown as LocalMediaStore,
          { origin: 'https://other.example', userId: profileId, workspaceId: nextProfileId, profileId },
          signal
        )
    });
    r.component.imageSyncEnabled.set(true);
    const currentUpload = syncSavedImage.call(r.component, { ...job, id: nextProfileId });
    await vi.waitFor(() => expect(upload).toHaveBeenCalledTimes(2));
    previous.resolve();
    await previousUpload;

    expect(r.component.syncActive()).toBe(true);
    expect(r.component.imageSyncMessage()).not.toBe('新作品原图已同步到平台账号。');
    current.resolve({ sha256: 'a'.repeat(64), bytes: 10, status: 'uploaded' });
    await currentUpload;
    expect(r.component.syncActive()).toBe(false);
  });

  it('取回进度按作品摘要隔离，不覆盖图片上传提示，成功后明确确认保存', async () => {
    const r = rig();
    const work = await remoteWork();
    const object = deferred<Response>();
    serve(work, () => object.promise);
    connect(r.component, projects.a);
    r.component.imageSyncMessage.set('已有图片上传提示');

    const restoring = r.component.restoreRemoteWork(work);
    await vi.waitFor(() =>
      expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('.storage.supabase.co'))).toBe(true)
    );

    expect(r.component.imageDownloadState(work)).toEqual({ status: 'loading', message: '正在从平台账号取回原图…' });
    expect(r.component.imageDownloadState({ ...work, sha256: 'b'.repeat(64) })).toBeNull();
    expect(r.component.imageSyncMessage()).toBe('已有图片上传提示');
    object.resolve(original());
    await restoring;

    expect(r.component.imageDownloadState(work)).toEqual({ status: 'saved', message: '原图已校验并保存到本机。' });
    expect(r.component.toast()).toBe('原图已校验并保存到本机。');
    expect(r.component.imageSyncMessage()).toBe('已有图片上传提示');
    expect(r.component.imageSyncBusy()).toBe(false);
  });

  it.each(['未上传', '记录读取失败', 'Storage读取失败'])(
    '取回%s时记录该作品失败状态，不产生本机原图',
    async failure => {
      const r = rig();
      const work = await remoteWork();
      connect(r.component, projects.a);
      if (failure === 'Storage读取失败') serve(work, async () => new Response('', { status: 403 }));
      else
        vi.mocked(fetch).mockResolvedValue(
          failure === '未上传' ? Response.json([]) : new Response('', { status: 403 })
        );

      await r.component.restoreRemoteWork(work);

      expect(r.component.imageDownloadState(work)).toEqual({ status: 'failed', message: expect.any(String) });
      expect(r.component.imageSyncBusy()).toBe(false);
      expect(r.store.saveResult).not.toHaveBeenCalled();
      expect(r.component.imageSyncMessage()).toBe('');
    }
  );

  it('切换身份清空下载反馈，旧请求迟到失败不覆盖新身份的卡片错误', async () => {
    const r = rig();
    const work = await remoteWork();
    const oldObject = deferred<Response>();
    serve(work, () => oldObject.promise);
    connect(r.component, projects.a);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const restoring = r.component.restoreRemoteWork(work);
    await vi.waitFor(() =>
      expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('.storage.supabase.co'))).toBe(true)
    );

    await r.component.changeSyncTarget('disconnected');
    expect(r.component.imageDownloadState(work)).toBeNull();
    connect(r.component, projects.b);
    serve(work, async () => new Response('', { status: 403 }));
    await r.component.restoreRemoteWork(work);
    const current = r.component.imageDownloadState(work);
    expect(current?.status).toBe('failed');
    oldObject.reject(new Error('旧身份下载失败'));
    await restoring;

    expect(r.component.imageDownloadState(work)).toEqual(current);
    expect(r.component.toast()).toBe('');
    expect(r.store.saveResult).not.toHaveBeenCalled();
  });

  it('drops a remote original that arrives after the user switched away from its project', async () => {
    const r = rig();
    const work = await remoteWork();
    const object = deferred<Response>();
    serve(work, () => object.promise);
    connect(r.component, projects.a);
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const restoring = r.component.restoreRemoteWork(work);
    await vi.waitFor(() =>
      expect(vi.mocked(fetch).mock.calls.some(([url]) => String(url).includes('.storage.supabase.co'))).toBe(true)
    );
    await r.component.changeSyncTarget('disconnected');
    r.component.imageSyncMessage.set('当前账号提示');
    object.resolve(original());
    await restoring;

    expect(r.store.saveResult).not.toHaveBeenCalled();
    expect(r.component.imageSyncMessage()).toBe('当前账号提示');
    expect(r.component.imageDownloadState(work)).toBeNull();
  });

  it('旧账号的原图落盘完成后不会刷新新账号列表或改写提示', async () => {
    const r = rig();
    const work = await remoteWork();
    const saved = deferred<void>();
    serve(work);
    connect(r.component, projects.a);
    r.store.saveResult.mockReturnValue(saved.promise);
    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const restoring = r.component.restoreRemoteWork(work);
    await vi.waitFor(() => expect(r.store.saveResult).toHaveBeenCalledOnce());
    await r.component.changeSyncTarget('disconnected');
    const readTasks = vi.fn(),
      retryLibrary = vi.fn();
    Object.assign(r.component, { readTasks, retryLibrary });
    r.component.imageSyncMessage.set('当前账号提示');
    saved.resolve();
    await restoring;

    expect(readTasks).not.toHaveBeenCalled();
    expect(retryLibrary).not.toHaveBeenCalled();
    expect(r.component.imageSyncMessage()).toBe('当前账号提示');
    expect(r.component.imageDownloadState(work)).toBeNull();
    expect(r.component.toast()).toBe('');
  });

  it('transfers with the newly selected project instead of reusing the previous project controller', async () => {
    const r = rig();
    const work = await remoteWork();
    serve(work);
    connect(r.component, projects.a);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await r.component.restoreRemoteWork(work);
    await r.component.changeSyncTarget('disconnected');
    connect(r.component, projects.b);
    vi.mocked(fetch).mockClear();

    await r.component.restoreRemoteWork(work);

    const requests = vi.mocked(fetch).mock.calls;
    expect(requests.length).toBeGreaterThan(1);
    for (const [url, init] of requests) {
      expect(String(url)).toContain('bbbbbbbbbbbbbbbbbbbb');
      expect(new Headers(init?.headers).get('authorization')).toBe('Bearer token-b');
    }
    expect(r.store.saveResult).toHaveBeenCalledTimes(2);
  });
});

describe('local result lifecycle', () => {
  it('首屏本机工作区就绪不等待远端同步请求结束', async () => {
    const config = { url: 'https://account.example', anonKey: 'sb_publishable_fixture' };
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', config);
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    vi.spyOn(SupabaseAuthClient.prototype, 'subscribe').mockImplementation(listener => {
      listener({ status: 'signed-in', user: { id: profileId, email: 'fixture@example.test' }, message: '' });
      return () => undefined;
    });
    const pending = deferred<Awaited<ReturnType<ProductClient['authorization']>>>();
    const authorization = vi.spyOn(ProductClient.prototype, 'authorization').mockReturnValue(pending.promise);
    const r = await boot(undefined, {
      waitReady: false,
      registryState: {
        version: 1,
        generation: 0,
        selectedId: profileId,
        profiles: [
          {
            id: profileId,
            account: { userId: profileId, projectOrigin: config.url },
            binding: {
              version: 1,
              state: 'active',
              requestId: nextProfileId,
              remoteWorkspaceId: nextProfileId,
              mode: 'create',
              initialized: true
            }
          }
        ]
      }
    });
    await vi.waitFor(() => expect(authorization).toHaveBeenCalledOnce());
    try {
      await vi.waitFor(() => expect(r.component.localStatus()).toBe('ready'));
      expect(r.component.sync().busy).toBe(true);
      expect(r.component.localWorksKnown()).toBe(true);
      expect(r.component.workspaceSwitching()).toBe(false);
      expect(r.component.identityBlocked()).toBe(false);
    } finally {
      pending.reject(new Error('远端离线'));
    }
    await vi.waitFor(() => expect(r.component.sync().busy).toBe(false));
    expect(r.component.localStatus()).toBe('ready');
  });

  it('重开应用时模型目录最后响应，已登录账号仍可启用同步', async () => {
    const catalog = deferred<Response>();
    vi.stubGlobal('fetch', (input: RequestInfo | URL) =>
      String(input).endsWith('/api/models') ? catalog.promise : Promise.reject(new Error('offline'))
    );
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'https://account.example', anonKey: 'sb_publishable_fixture' });
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    vi.spyOn(SupabaseAuthClient.prototype, 'subscribe').mockImplementation(listener => {
      listener({ status: 'signed-in', user: { id: profileId, email: 'fixture@example.test' }, message: '' });
      return () => undefined;
    });
    const r = await boot();
    expect(r.component.modelBusy()).toBe(true);
    expect(r.component.syncReady()).toBe(false);
    catalog.resolve(Response.json({ models: [] }));
    await vi.waitFor(() => expect(r.component.modelBusy()).toBe(false));
    await vi.waitFor(() => expect(r.component.syncReady()).toBe(true));
  });

  it('本机数据已打开但身份初始化未结束时不启动同步预览', async () => {
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'https://account.example', anonKey: 'sb_publishable_fixture' });
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    vi.spyOn(SupabaseAuthClient.prototype, 'subscribe').mockImplementation(listener => {
      listener({ status: 'signed-in', user: { id: profileId, email: 'fixture@example.test' }, message: '' });
      return () => undefined;
    });
    const authorization = vi.spyOn(ProductClient.prototype, 'authorization').mockRejectedValue(new Error('offline'));
    const pending = deferred<string>();
    let reads = 0;
    const rootOf = vi.fn(async () => (++reads === 2 ? pending.promise : profileId));
    const r = await boot(undefined, { rootOf, waitReady: false });
    await vi.waitFor(() => expect(rootOf).toHaveBeenCalledTimes(2));
    expect(r.component.localStatus()).toBe('opening');
    try {
      await r.component.enableSync();
      expect(authorization).not.toHaveBeenCalled();
      expect(r.component.authMessage()).toContain('尚未就绪');
    } finally {
      pending.resolve(profileId);
    }
    await vi.waitFor(() => expect(r.component.syncReady()).toBe(true));
    await r.component.enableSync();
    expect(authorization).toHaveBeenCalledOnce();
  });
  it('keeps a completed save in its original workspace when the user switches during the file write', async () => {
    const r = rig();
    const pending = deferred<void>();
    r.store.saveResult.mockReturnValue(pending.promise);
    r.component.job.set(job);
    Object.assign(r.component, { resultBlob: new Blob(['image']) });
    const saving = r.component.saveResult();
    const next = memoryStore();
    Object.assign(r.component, { store: next.store, epoch: 1 });
    r.component.job.set(null);
    pending.resolve();
    await saving;
    expect(next.store.savePreferences).not.toHaveBeenCalled();
    expect(r.component.job()).toBeNull();
    expect(r.component.saved()).toBe(false);
  });

  it('does not restore an old result after the user starts a new image during a save', async () => {
    const r = rig();
    const pending = deferred<void>();
    r.store.saveResult.mockReturnValue(pending.promise);
    r.component.job.set(job);
    Object.assign(r.component, { resultBlob: new Blob(['image']) });
    const saving = r.component.saveResult();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    r.component.newImage();
    pending.resolve();
    await saving;
    expect(r.component.job()).toBeNull();
    expect(r.component.saved()).toBe(false);
    expect(r.component.serialized().text).toBe('');
  });

  it('ignores a failed save from a workspace that has already closed', async () => {
    const r = rig();
    const pending = deferred<void>();
    r.store.saveResult.mockReturnValue(pending.promise);
    r.component.job.set(job);
    Object.assign(r.component, { resultBlob: new Blob(['image']) });
    const saving = r.component.saveResult();
    Object.assign(r.component, { store: memoryStore().store, epoch: 1 });
    r.component.storageMessage.set('当前工作区');
    pending.reject(new Error('old disk failed'));
    await saving;
    expect(r.component.storageMessage()).toBe('当前工作区');
  });
});

async function authorizeGeneration(r: ReturnType<typeof rig>) {
  r.component.models.set([{ id: 'standard', name: '平台生图', credits: 3, protocol: 'openai' }]);
  r.component.modelId.set('standard');
  r.component.authStatus.set('signed-in');
  r.component.authUser.set({ id: profileId, email: 'fixture@example.test' });
  r.component.targetKind.set('platform');
  vi.spyOn(r.component.adminApi, 'credits').mockResolvedValue({
    account: { balance: 10, reserved: 0, available: 10 },
    entries: []
  });
  vi.spyOn(r.component.adminApi, 'authorization').mockResolvedValue({
    config: { url: 'https://account.example', anonKey: 'sb_publishable_fixture' },
    userId: profileId,
    session: {
      access_token: 'fixture-platform-session',
      refresh_token: 'fixture-refresh',
      expires_in: 3600,
      token_type: 'bearer',
      user: {
        id: profileId,
        aud: 'authenticated',
        app_metadata: {},
        user_metadata: {},
        created_at: '2026-11-13T00:00:00Z'
      }
    }
  });
}

describe('workspace initialization and isolation', () => {
  it('opens registered local data, restores configuration and observes metadata without reading originals', async () => {
    const r = await boot();
    expect(r.component.currentProfileId()).toBe(profileId);
    expect(r.preferences.get('providers-v1')?.payload).toContain(provider.name);
    expect(r.component.localWorksKnown()).toBe(true);
    expect(r.component.availableProfiles()).toHaveLength(2);
    expect(r.component.storageInfo()).toContain('1 MiB');
    expect(r.store.previewImage).not.toHaveBeenCalled();
    r.works.next([{ ...work }]);
    expect(r.component.works()).toHaveLength(1);
    r.updates.error(new Error('preferences unavailable'));
    expect(r.component.storageMessage()).toContain('读取失败');
    r.syncedWorks.error(new Error('sync unavailable'));
    expect(r.component.storageMessage()).toBe('同步作品信息暂不可读。');
    r.changes.error(new Error('registry unavailable'));
    expect(r.component.storageMessage()).toContain('当前副本保留');
  });

  it('switches between registered workspaces and clears the previous session key and result', async () => {
    const r = await boot();
    expect(r.store.activateDevTools).toHaveBeenCalledOnce();
    await authorizeGeneration(r);
    r.component.job.set(job);
    r.component.resultUrl.set('blob:previous');
    await r.component.selectWorkspace(nextProfileId);
    expect(r.component.currentProfileId()).toBe(nextProfileId);
    expect(r.component.job()).toBeNull();
    expect(r.component.resultUrl()).toBeNull();
    expect(r.component.serialized().text).toBe('');
    expect(r.component.modelId()).toBe('standard');
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:previous');
    expect(r.store.activateDevTools).toHaveBeenCalledTimes(2);
  });

  it('preserves data and reports incompatible schema failures when opening a workspace', async () => {
    const r = rig();
    vi.spyOn(WorkspaceRegistryStore, 'open').mockRejectedValue(
      Object.assign(new Error('new schema'), { code: 'incompatible' })
    );
    initialize.call(r.component);
    await vi.waitFor(() => expect(r.component.localStatus()).toBe('unavailable'));
    expect(r.component.storageMessage()).toContain('原数据未更改');
  });

  it('rejects invalid stored profile identifiers before opening a database', async () => {
    const r = rig();
    localStorage.setItem('aiao-local-profile-v1', 'invalid');
    const open = vi.spyOn(LocalMediaStore, 'open');
    initialize.call(r.component);
    await vi.waitFor(() => expect(r.component.localStatus()).toBe('unavailable'));
    expect(open).not.toHaveBeenCalled();
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe('invalid');
  });

  it('reports a failed workspace switch while preserving the current copy', async () => {
    const r = await boot();
    await r.component.selectWorkspace('missing');
    expect(r.component.currentProfileId()).toBe(profileId);
    expect(r.component.storageMessage()).not.toBe('');
  });
});

describe('generation and uncertain requests', () => {
  it('journals a single request before sending, then saves the returned image and completed task', async () => {
    const r = rig();
    await authorizeGeneration(r);
    const generate = vi.spyOn(relayApi, 'runRelayTask').mockImplementation(async () => {
      const journal = JSON.parse(r.preferences.get('tasks-v1')!.payload);
      expect(journal[0].status).toBe('processing');
      return new Blob(['png'], { type: 'image/png' });
    });
    await r.component.generate();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(r.store.saveResult).toHaveBeenCalledTimes(1);
    expect(r.component.job()).toMatchObject({ status: 'completed', saved: true });
    expect(r.component.resultUrl()).toBe('blob:result');
    expect(r.component.saved()).toBe(true);
    expect(r.component.sending()).toBe(false);
    expect(r.preferences.get('tasks-v1')?.payload).not.toContain('fixture-key');
  });

  it.each([new Error('network failed'), new providerApi.ProviderFailure('HTTP 502')])(
    'locks uncertain results and never redispatches automatically',
    async failure => {
      const r = rig();
      await authorizeGeneration(r);
      const generate = vi.spyOn(relayApi, 'runRelayTask').mockRejectedValue(failure);
      await r.component.generate();
      await r.component.generate();
      expect(generate).toHaveBeenCalledTimes(1);
      expect(r.component.uncertain()).toBe(true);
      expect(r.component.job()?.status).toBe('needs_review');
      expect(r.component.canGenerate()).toBe(false);
    }
  );

  it('unlocks a definite rejection while preserving its failed journal', async () => {
    const r = rig();
    await authorizeGeneration(r);
    vi.spyOn(relayApi, 'runRelayTask').mockRejectedValue(new providerApi.ProviderFailure('HTTP 401', true));
    await r.component.generate();
    expect(r.component.uncertain()).toBe(false);
    expect(r.component.job()?.status).toBe('failed');
    expect(r.component.error()).toBe('HTTP 401');
    expect(r.component.canGenerate()).toBe(true);
  });

  it('does not send when the submission journal cannot be saved', async () => {
    const r = rig();
    await authorizeGeneration(r);
    r.store.savePreferences.mockRejectedValue(new Error('disk full'));
    const generate = vi.spyOn(relayApi, 'runRelayTask');
    await r.component.generate();
    expect(generate).not.toHaveBeenCalled();
    expect(r.component.error()).toBe('disk full');
  });

  it('does not send while another tab holds the generation lock', async () => {
    const r = rig();
    await authorizeGeneration(r);
    vi.mocked(navigator.locks.request).mockImplementation(async (_name, options, callback) =>
      (typeof options === 'function' ? options : callback!)(null)
    );
    const generate = vi.spyOn(relayApi, 'runRelayTask');
    await r.component.generate();
    expect(generate).not.toHaveBeenCalled();
    expect(r.component.error()).toContain('另一标签页');
  });

  it('restores an unresolved journal and prevents a new request after reopening', async () => {
    const r = rig();
    await authorizeGeneration(r);
    r.preferences.set('tasks-v1', { payload: JSON.stringify([{ ...job, status: 'processing' }]), revision: 1 });
    const generate = vi.spyOn(relayApi, 'runRelayTask');
    await r.component.generate();
    expect(generate).not.toHaveBeenCalled();
    expect(r.component.history()).toHaveLength(1);
    expect(r.component.uncertain()).toBe(true);
    expect(r.component.job()?.status).toBe('needs_review');
  });

  it('retains received bytes for download if local saving fails', async () => {
    const r = rig();
    await authorizeGeneration(r);
    const generate = vi.spyOn(relayApi, 'runRelayTask').mockResolvedValue(new Blob(['png']));
    r.store.saveResult.mockRejectedValue(new Error('disk full'));
    await r.component.generate();
    expect(generate).toHaveBeenCalledTimes(1);
    expect(r.component.resultUrl()).toBe('blob:result');
    expect(r.component.saved()).toBe(false);
    expect(r.component.storageMessage()).toContain('请先下载');
  });

  it('ignores generation bytes that arrive after the component is destroyed', async () => {
    const r = rig();
    await authorizeGeneration(r);
    const pending = deferred<Blob>();
    const generate = vi.spyOn(relayApi, 'runRelayTask').mockReturnValue(pending.promise);
    const operation = r.component.generate();
    await vi.waitFor(() => expect(generate).toHaveBeenCalled());
    r.component.ngOnDestroy();
    expect(generate.mock.calls[0][0].signal.aborted).toBe(true);
    pending.resolve(new Blob(['late']));
    await operation;
    expect(r.store.saveResult).not.toHaveBeenCalled();
    expect(r.component.resultUrl()).toBeNull();
  });

  it('requires explicit acknowledgement before clearing an uncertain request', async () => {
    const r = rig();
    r.component.job.set({ ...job, status: 'needs_review' });
    r.component.uncertain.set(true);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await r.component.acknowledgeUnknown();
    expect(r.component.uncertain()).toBe(true);
    confirm.mockReturnValue(true);
    await r.component.acknowledgeUnknown();
    expect(r.component.uncertain()).toBe(false);
    expect(r.component.job()).toBeNull();
    expect(JSON.parse(r.preferences.get('tasks-v1')!.payload)[0].acknowledged).toBe(true);
  });
});

const proxyProvider: LocalProvider = { ...provider, mode: 'proxy' };
const relayToken = 'A'.repeat(43);
const relayJob = { ...job, id: '10000000-0000-4000-8000-000000000031', channel: 'proxy', status: 'processing' };
function proxyRig() {
  const r = rig();
  r.preferences.set('providers-v1', {
    payload: JSON.stringify({ providers: [proxyProvider], defaultId: proxyProvider.id }),
    revision: 1
  });
  return r;
}
async function authorizeProxy(r: ReturnType<typeof rig>) {
  await authorizeGeneration(r);
}
function pendingRelay(r: ReturnType<typeof rig>, accepted = true) {
  r.preferences.set('tasks-v1', { payload: JSON.stringify([relayJob]), revision: 1 });
  r.preferences.set('relay-tasks-v1', {
    payload: JSON.stringify({ [relayJob.id]: { token: relayToken, accepted, baseUrl: proxyProvider.baseUrl } }),
    revision: 1
  });
}
type LocalTaskRow = GenerationJobSummary & { channel?: string };
const tickets = (r: ReturnType<typeof rig>) => JSON.parse(r.preferences.get('relay-tasks-v1')?.payload ?? '{}');
const journal = (r: ReturnType<typeof rig>) => JSON.parse(r.preferences.get('tasks-v1')!.payload) as LocalTaskRow[];
/** Reading the journal is what a reload, another tab's write or a new generation does first. */
const readTasks = (r: ReturnType<typeof rig>) => (r.component as unknown as { readTasks(): Promise<void> }).readTasks();

describe('relay tasks', () => {
  it('journals the task with a device-only ticket before dispatch and releases the relay copy after saving', async () => {
    const r = proxyRig();
    await authorizeProxy(r);
    const release = vi.spyOn(relayApi, 'deleteRelayTask').mockResolvedValue();
    const run = vi.spyOn(relayApi, 'runRelayTask').mockImplementation(async options => {
      expect(journal(r)[0]).toMatchObject({ id: options.id, status: 'processing', channel: 'platform' });
      expect(tickets(r)[options.id]).toEqual({ ...options.ticket, accepted: false });
      expect(options.dispatch).toMatchObject({
        accessToken: 'fixture-platform-session',
        modelId: 'standard',
        prompt: '测试图片'
      });
      await options.accepted();
      expect(tickets(r)[options.id].accepted).toBe(true);
      return new Blob(['png'], { type: 'image/png' });
    });
    await r.component.generate();
    expect(run).toHaveBeenCalledTimes(1);
    expect(r.component.saved()).toBe(true);
    await vi.waitFor(() => expect(tickets(r)).toEqual({}));
    expect(release).toHaveBeenCalledTimes(1);
    const { token } = run.mock.calls[0][0].ticket;
    expect(r.preferences.get('tasks-v1')!.payload).not.toContain(token);
    expect(r.preferences.get('tasks-v1')!.payload).not.toContain('fixture-key');
  });

  it('resumes an unsettled relay task after reopening instead of locking it for review', async () => {
    const r = proxyRig();
    pendingRelay(r);
    vi.spyOn(relayApi, 'deleteRelayTask').mockResolvedValue();
    const run = vi.spyOn(relayApi, 'runRelayTask').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    await readTasks(r);
    await vi.waitFor(() => expect(r.component.saved()).toBe(true));
    expect(run).toHaveBeenCalledTimes(1);
    expect(run.mock.calls[0][0]).toMatchObject({
      id: relayJob.id,
      dispatch: null,
      ticket: { token: relayToken, accepted: true }
    });
    expect(r.component.uncertain()).toBe(false);
    expect(journal(r)[0]).toMatchObject({ id: relayJob.id, status: 'completed' });
    await vi.waitFor(() => expect(tickets(r)).toEqual({}));
  });

  it('重开后的任务结清时恢复账号同步入口并刷新余额', async () => {
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'https://account.example', anonKey: 'sb_publishable_fixture' });
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    vi.spyOn(SupabaseAuthClient.prototype, 'subscribe').mockImplementation(listener => {
      listener({ status: 'signed-in', user: { id: profileId, email: 'fixture@example.test' }, message: '' });
      return () => undefined;
    });
    const result = deferred<Blob>();
    vi.spyOn(relayApi, 'runRelayTask').mockReturnValue(result.promise);
    vi.spyOn(relayApi, 'deleteRelayTask').mockResolvedValue();
    const r = await boot(pendingRelay);
    await vi.waitFor(() => expect(r.component.sending()).toBe(true));
    const refresh = vi.spyOn(r.component, 'refreshCredits');
    result.resolve(new Blob(['png'], { type: 'image/png' }));
    await vi.waitFor(() => expect(r.component.saved()).toBe(true));
    await vi.waitFor(() => expect(r.component.syncReady()).toBe(true));
    expect(refresh).toHaveBeenCalled();
  });

  it('blocks a new generation while a relay task is unsettled and waits for the tab that holds it', async () => {
    const r = proxyRig();
    await authorizeProxy(r);
    pendingRelay(r);
    const held = deferred<void>();
    vi.mocked(navigator.locks.request).mockImplementation(async (name, options, callback) => {
      await held.promise;
      return (typeof options === 'function' ? options : callback!)({ name, mode: 'exclusive' });
    });
    const run = vi.spyOn(relayApi, 'runRelayTask').mockResolvedValue(new Blob(['png'], { type: 'image/png' }));
    vi.spyOn(relayApi, 'deleteRelayTask').mockResolvedValue();
    await readTasks(r);
    expect(r.component.job()).toMatchObject({ id: relayJob.id, status: 'processing' });
    expect(r.component.canGenerate()).toBe(false);
    expect(run).not.toHaveBeenCalled();
    held.resolve();
    await vi.waitFor(() => expect(r.component.saved()).toBe(true));
    expect(run).toHaveBeenCalledTimes(1);
  });

  it.each([
    [new providerApi.ProviderFailure('请求没有送达本站', true), 'failed', false],
    [new providerApi.ProviderFailure('代理没有拿到确定结果', false), 'needs_review', true]
  ] as const)('settles a resumed task as %s', async (failure, status, uncertain) => {
    const r = proxyRig();
    pendingRelay(r, false);
    vi.spyOn(relayApi, 'deleteRelayTask').mockResolvedValue();
    vi.spyOn(relayApi, 'runRelayTask').mockRejectedValue(failure);
    await readTasks(r);
    await vi.waitFor(() => expect(r.component.job()?.status).toBe(status));
    expect(r.component.uncertain()).toBe(uncertain);
    expect(r.component.error()).toBe(failure.message);
    if (uncertain) {
      expect(Object.keys(tickets(r))).toEqual([relayJob.id]);
      vi.spyOn(window, 'confirm').mockReturnValue(true);
      await r.component.acknowledgeUnknown();
    }
    await vi.waitFor(() => expect(tickets(r)).toEqual({}));
  });

  it('keeps the ticket when the relay copy cannot be removed yet and retries on the next journal read', async () => {
    const r = proxyRig();
    r.preferences.set('tasks-v1', {
      payload: JSON.stringify([{ ...relayJob, status: 'completed', saved: true }]),
      revision: 1
    });
    r.preferences.set('relay-tasks-v1', {
      payload: JSON.stringify({ [relayJob.id]: { token: relayToken, accepted: true, baseUrl: proxyProvider.baseUrl } }),
      revision: 1
    });
    const release = vi.spyOn(relayApi, 'deleteRelayTask').mockRejectedValueOnce(new Error('offline'));
    await readTasks(r);
    await vi.waitFor(() => expect(release).toHaveBeenCalledTimes(1));
    expect(Object.keys(tickets(r))).toEqual([relayJob.id]);
    release.mockResolvedValue();
    await readTasks(r);
    await vi.waitFor(() => expect(tickets(r)).toEqual({}));
  });

  it('stops waiting when the page closes but keeps the task and its ticket for the next visit', async () => {
    const r = proxyRig();
    await authorizeProxy(r);
    const pending = deferred<Blob>();
    const release = vi.spyOn(relayApi, 'deleteRelayTask');
    const run = vi.spyOn(relayApi, 'runRelayTask').mockReturnValue(pending.promise);
    const operation = r.component.generate();
    await vi.waitFor(() => expect(run).toHaveBeenCalled());
    r.component.ngOnDestroy();
    expect(run.mock.calls[0][0].signal.aborted).toBe(true);
    pending.reject(new DOMException('aborted', 'AbortError'));
    await operation;
    expect(journal(r)[0]).toMatchObject({ status: 'processing', channel: 'platform' });
    expect(Object.keys(tickets(r))).toHaveLength(1);
    expect(release).not.toHaveBeenCalled();
  });

  it('rejects a malformed ticket record instead of guessing which task it belongs to', async () => {
    const r = proxyRig();
    pendingRelay(r);
    r.preferences.set('relay-tasks-v1', {
      payload: JSON.stringify({ [relayJob.id]: { token: 'short' } }),
      revision: 2
    });
    const run = vi.spyOn(relayApi, 'runRelayTask');
    await expect(readTasks(r)).rejects.toThrow('本机平台任务记录无效');
    expect(run).not.toHaveBeenCalled();
  });
});

describe('drafts and browsing', () => {
  it('filters inspiration by category and all search words without changing the draft', () => {
    const { component } = rig();
    const template = component.templates()[0];
    component.search.set(template.title);
    expect(component.filtered()).toContain(template);
    component.search.set('nonexistent fixture');
    component.category.set('人像头像');
    expect(component.filtered()).toEqual([]);
    expect(component.serialized().text).toBe('测试图片');
    component.resetGallery();
    expect(component.filtered()).toEqual(component.templates());
  });

  it('replaces edited text with a template directly and blocks it during generation', () => {
    const { component } = rig();
    component.onPromptChanged(plainPrompt('未保存的创作'));
    const template = component.templates()[0];
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    component.applyTemplate(template);
    expect(confirm).not.toHaveBeenCalled();
    expect(component.serialized().text).toContain('手冲咖啡');
    expect(component.selected()).toBe(template);
    expect(component.view()).toBe('studio');
    component.sending.set(true);
    component.applyTemplate(component.templates()[1]);
    expect(component.selected()).toBe(template);
    expect(component.toast()).toContain('当前图片任务');
  });

  it('replaces a restored draft with a template without confirmation', () => {
    const { component } = rig();
    const original = plainPrompt('刷新后恢复的草稿');
    component.promptState.set(original);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const template = component.templates()[0];
    component.applyTemplate(template);
    expect(confirm).not.toHaveBeenCalled();
    expect(component.serialized().text).toContain('手冲咖啡');
    expect(component.selected()).toBe(template);
    expect(component.view()).toBe('studio');
  });

  it('replaces empty template fields without confirmation', () => {
    const { component } = rig();
    const original = {
      document: {
        type: 'doc' as const,
        content: [
          { type: 'paragraph' as const, content: [{ type: 'templateField' as const, attrs: { fieldId: 'subject' } }] }
        ]
      },
      fields: [{ id: 'subject', label: '主体', defaultValue: '', required: true }],
      values: { subject: '' }
    };
    component.onPromptChanged(original);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    const template = component.templates()[0];
    component.applyTemplate(template);
    expect(confirm).not.toHaveBeenCalled();
    expect(component.serialized().text).toContain('手冲咖啡');
    expect(component.selected()).toBe(template);
  });

  it('rejects a structurally invalid template before changing the existing draft', () => {
    const { component } = rig();
    const original = component.promptState();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(true);
    component.applyTemplate({
      ...component.templates()[0],
      templateDocument: {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'templateField', attrs: { fieldId: 'unknown' } }] }]
      },
      fields: []
    });
    expect(component.promptState()).toBe(original);
    expect(component.selected()).toBeNull();
    expect(component.toast()).toContain('未知字段');
    expect(confirm).not.toHaveBeenCalled();
  });

  it('applies a valid empty parameter template for editing while keeping generation blocked', () => {
    const { component } = rig();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const template = {
      ...component.templates()[0],
      templateDocument: {
        type: 'doc' as const,
        content: [
          { type: 'paragraph' as const, content: [{ type: 'templateField' as const, attrs: { fieldId: 'subject' } }] }
        ]
      },
      fields: [{ id: 'subject', label: '主体', defaultValue: '', required: true }]
    };
    component.applyTemplate(template);
    expect(component.selected()).toBe(template);
    expect(component.promptState().values).toEqual({ subject: '' });
    expect(component.canGenerate()).toBe(false);
    expect(component.view()).toBe('studio');
  });

  it('keeps aspect ratio and reused prompt unchanged while a request is active', () => {
    const { component } = rig();
    component.setRatio('landscape');
    expect(component.ratio()).toBe('landscape');
    component.sending.set(true);
    component.setRatio('portrait');
    component.reuseWork(work);
    component.newImage();
    expect(component.ratio()).toBe('landscape');
    expect(component.serialized().text).toBe('测试图片');
  });

  it('reuses a saved prompt after confirmation without generating or deleting data', async () => {
    const { component, store } = rig();
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await component.reuseWork({ ...work, prompt: '作品提示词' });
    expect(component.serialized().text).toBe('测试图片');
    confirm.mockReturnValue(true);
    await component.reuseWork({ ...work, prompt: '作品提示词' });
    expect(component.serialized().text).toBe('作品提示词');
    expect(component.selected()).toBeNull();
    expect(store.delete).not.toHaveBeenCalled();
  });

  it('validates library dates before replacing the current query and resets filters explicitly', async () => {
    const r = await boot();
    r.component.librarySearch.set('猫');
    r.component.libraryModel.set('fixture');
    r.component.filterLibrary(new Event('submit', { cancelable: true }));
    expect(r.store.works$.mock.calls.length).toBeGreaterThan(1);
    r.component.libraryFrom.set('2026-02-30');
    const before = r.store.works$.mock.calls.length;
    r.component.filterLibrary(new Event('submit'));
    expect(r.component.libraryFilterError()).not.toBe('');
    expect(r.store.works$).toHaveBeenCalledTimes(before);
    r.component.clearLibraryFilters();
    expect(r.component.librarySearch()).toBe('');
    expect(r.component.libraryFrom()).toBe('');
    expect(r.component.libraryFilterError()).toBe('');
    r.component.retryLibrary();
    expect(r.component.localWorksKnown()).toBe(true);
  });

  it('removes the current result only after deletion completes in the same workspace', async () => {
    const r = rig();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    r.component.job.set(job);
    r.component.saved.set(true);
    r.component.resultUrl.set('blob:saved');
    await r.component.deleteWork(work);
    expect(r.store.delete).toHaveBeenCalledWith(job.id);
    expect(r.component.job()).toBeNull();
    expect(r.component.saved()).toBe(false);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:saved');
  });

  it('does not clear the new workspace after a delayed delete', async () => {
    const r = rig();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const pending = deferred<void>();
    r.store.delete.mockReturnValue(pending.promise);
    const deleting = r.component.deleteWork(work);
    await vi.waitFor(() => expect(r.store.delete).toHaveBeenCalledWith(work.jobId));
    Object.assign(r.component, { epoch: 1 });
    r.component.job.set(job);
    pending.resolve();
    await deleting;
    expect(r.component.job()).toBe(job);
    expect(r.component.toast()).toBe('');
  });

  it('reports an unsuccessful explicit deletion while preserving the current result', async () => {
    const r = rig();
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    r.store.delete.mockRejectedValue(new Error('disk busy'));
    r.component.job.set(job);
    await r.component.deleteWork(work);
    expect(r.component.job()).toBe(job);
    expect(r.component.storageMessage()).toContain('删除未完成');
  });

  it('reports persistence permission outcomes without clearing local data', async () => {
    const { component, store } = rig();
    await component.requestPersistence();
    expect(component.dataMessage()).toContain('已允许');
    vi.mocked(navigator.storage.persist).mockResolvedValue(false);
    await component.requestPersistence();
    expect(component.dataMessage()).toContain('暂未允许');
    vi.mocked(navigator.storage.persist).mockRejectedValue(new Error('unsupported'));
    await component.requestPersistence();
    expect(component.dataMessage()).toContain('不支持');
    expect(store.delete).not.toHaveBeenCalled();
  });

  it('handles feedback dialogs, clipboard failure and toast expiry', async () => {
    vi.useFakeTimers();
    const { component } = rig();
    component.authOpen.set(true);
    component.authPassword.set('secret');
    component.openFeedback();
    expect(component.authOpen()).toBe(false);
    expect(component.authPassword()).toBe('');
    await component.copyFeedback('反馈');
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('反馈');
    expect(component.toast()).toBe('反馈已复制');
    vi.mocked(navigator.clipboard.writeText).mockRejectedValue(new Error('denied'));
    await component.copyFeedback('反馈');
    expect(component.toast()).toContain('手动复制');
    vi.advanceTimersByTime(3500);
    expect(component.toast()).toBe('');
    component.onEscape();
    expect(component.feedbackOpen()).toBe(false);
  });
});

function authRig() {
  const r = rig();
  const auth = {
    restore: vi.fn(async () => undefined),
    signIn: vi.fn<(email: string, password: string) => Promise<undefined>>(async () => undefined),
    signUp: vi.fn<(email: string, password: string) => Promise<undefined>>(async () => undefined),
    signOut: vi.fn(async () => undefined),
    dispose: vi.fn()
  };
  Object.assign(r.component, { auth });
  return { ...r, auth };
}

describe('account form and credential lifetime', () => {
  it('clears the password before awaiting authentication and blocks duplicate submissions', async () => {
    const r = authRig();
    const pending = deferred<undefined>();
    r.auth.signIn.mockReturnValue(pending.promise);
    r.component.authEmail.set(' fixture@example.test ');
    r.component.authPassword.set('fixture-password');
    r.component.authUser.set({ id: profileId, email: 'fixture@example.test' });
    const submitting = r.component.submitAuth();
    expect(r.component.authPassword()).toBe('');
    expect(r.component.authBusy()).toBe(true);
    await r.component.submitAuth();
    expect(r.auth.signIn).toHaveBeenCalledTimes(1);
    expect(r.auth.signIn).toHaveBeenCalledWith('fixture@example.test', 'fixture-password');
    pending.resolve(undefined);
    await submitting;
    expect(r.component.toast()).toBe('账号已登录');
    expect(r.component.authBusy()).toBe(false);
    expect(r.preferences.get('provider-keys-v1')).toBeUndefined();
  });

  it('switches between sign-in and sign-up while clearing password and old errors', async () => {
    const r = authRig();
    r.component.authPassword.set('old');
    r.component.authMessage.set('old error');
    r.component.toggleAuthMode();
    expect(r.component.authMode()).toBe('sign-up');
    expect(r.component.authPassword()).toBe('');
    expect(r.component.authMessage()).toBe('');
    await r.component.submitAuth();
    expect(r.auth.signUp).toHaveBeenCalledTimes(1);
    r.component.authBusy.set(true);
    r.component.toggleAuthMode();
    expect(r.component.authMode()).toBe('sign-up');
    r.component.authBusy.set(false);
    r.component.toggleAuthMode();
    expect(r.component.authMode()).toBe('sign-in');
  });

  it.each([new Error('账号不可用'), 'unknown'])(
    'preserves the local workspace on an authentication failure',
    async error => {
      const r = authRig();
      r.auth.signIn.mockRejectedValue(error);
      await r.component.submitAuth();
      expect(r.component.authMessage()).toContain(error instanceof Error ? '账号不可用' : '账号操作失败');
      expect(r.component.authBusy()).toBe(false);
      expect(r.store.delete).not.toHaveBeenCalled();
    }
  );

  it('signs out without deleting local data and reports an unconfirmed remote logout separately', async () => {
    const r = authRig();
    r.component.authPassword.set('secret');
    await r.component.signOut();
    expect(r.component.authPassword()).toBe('');
    expect(r.component.authMessage()).toContain('本机数据保留');
    r.auth.signOut.mockRejectedValue(new Error('offline'));
    await r.component.signOut();
    expect(r.component.authMessage()).toContain('远程退出未确认');
    expect(r.store.delete).not.toHaveBeenCalled();
  });

  it('opens only one account dialog and rechecks only an unverified session', async () => {
    const r = authRig();
    r.component.feedbackOpen.set(true);
    r.component.detail.set(r.component.templates()[0]);
    r.component.openAuth(new Event('click'));
    expect(r.component.authOpen()).toBe(true);
    expect(r.component.feedbackOpen()).toBe(false);
    expect(r.component.detail()).toBeNull();
    r.component.recheckAuth();
    expect(r.auth.restore).not.toHaveBeenCalled();
    r.component.authStatus.set('unverified');
    r.component.recheckAuth();
    expect(r.auth.restore).toHaveBeenCalledTimes(1);
    await r.component.restoreAuth();
    expect(r.auth.restore).toHaveBeenCalledTimes(2);
    r.component.onEscape();
    expect(r.component.authOpen()).toBe(false);
  });

  it('does not open or submit account forms when no account service is configured', async () => {
    const { component } = rig();
    component.openAuth();
    await component.submitAuth();
    await component.signOut();
    expect(() => component.adminApi.authorization()).toThrow('账号服务不可用');
    expect(component.authOpen()).toBe(false);
    expect(component.authBusy()).toBe(false);
  });

  it('keeps local creation available when deployment account configuration is invalid', async () => {
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'invalid', anonKey: 'invalid' });
    const r = await boot();
    expect(r.component.authConfigured()).toBe(false);
    expect(r.component.authConfigError()).toContain('本机创作仍可继续');
    expect(r.component.localStatus()).toBe('ready');
  });
});

describe('published catalog selection', () => {
  it('merges published templates with built-in inspiration and retains the selected revision', async () => {
    vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'https://account.example', anonKey: 'sb_publishable_fixture' });
    vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
    const published = { ...rig().component.templates()[0], id: 'published-fixture', title: '在线模板' };
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ templates: [{ template: published, revision: 7 }] }))
    );
    const r = await boot();
    await vi.waitFor(() => expect(r.component.templates().some(template => template.id === published.id)).toBe(true));
    expect(r.component.templates().length).toBeGreaterThan(1);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    r.component.applyTemplate(published);
    expect(r.component.selectedVersion()).toBe(7);
  });

  it.each([{ templates: null }, { templates: [{ template: null, revision: 1 }] }])(
    'retains built-in inspiration when the published catalog is invalid',
    async data => {
      vi.stubGlobal('__AIAO_SUPABASE_CONFIG__', { url: 'https://account.example', anonKey: 'sb_publishable_fixture' });
      vi.spyOn(SupabaseAuthClient.prototype, 'restore').mockResolvedValue(undefined);
      vi.mocked(fetch).mockResolvedValue(new Response(JSON.stringify(data)));
      const r = await boot();
      await vi.waitFor(() => expect(r.component.catalogMessage()).toContain('内置灵感'));
      expect(r.component.templates().length).toBeGreaterThan(0);
    }
  );
});

describe('late task journal updates', () => {
  it('does not publish an old journal or saved result after switching workspaces during the journal write', async () => {
    const r = rig();
    const pending = deferred<number[]>();
    r.store.savePreferences.mockReturnValue(pending.promise);
    r.component.job.set(job);
    Object.assign(r.component, { resultBlob: new Blob(['image']) });
    const saving = r.component.saveResult();
    await vi.waitFor(() => expect(r.store.savePreferences).toHaveBeenCalled());
    const next = memoryStore();
    Object.assign(r.component, { store: next.store, epoch: 1 });
    r.component.job.set(null);
    pending.resolve([1]);
    await saving;
    expect(r.component.history()).toEqual([]);
    expect(r.component.job()).toBeNull();
    expect(r.component.saved()).toBe(false);
    expect(next.store.savePreferences).not.toHaveBeenCalled();
  });

  it('keeps current errors untouched if a journal write fails after the old image was abandoned', async () => {
    const r = rig();
    const pending = deferred<number[]>();
    r.store.savePreferences.mockReturnValue(pending.promise);
    r.component.job.set(job);
    Object.assign(r.component, { resultBlob: new Blob(['image']) });
    const saving = r.component.saveResult();
    await vi.waitFor(() => expect(r.store.savePreferences).toHaveBeenCalled());
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    r.component.newImage();
    r.component.storageMessage.set('当前创作');
    pending.reject(new Error('old journal failed'));
    await saving;
    expect(r.component.storageMessage()).toBe('当前创作');
    expect(r.component.job()).toBeNull();
  });
});

describe('settings recovery and metadata details', () => {
  it('clears a resolved processing task without changing a completed current result', async () => {
    const r = await boot(r => {
      r.component.job.set({ ...job, status: 'needs_review' });
      r.preferences.set('tasks-v1', { payload: JSON.stringify([{ ...job, acknowledged: true }]), revision: 1 });
    });
    expect(r.component.uncertain()).toBe(false);
    expect(r.component.history()).toHaveLength(1);
    expect(r.component.job()).toBeNull();
    r.component.job.set(job);
    r.updates.next(null);
    await vi.waitFor(() => expect(r.component.history()).toHaveLength(1));
    expect(r.component.job()).toBe(job);
  });

  it('reads file details only when an existing current card is expanded and retains verified details across preview updates', async () => {
    const r = await boot();
    r.works.next([work]);
    const current = r.component.libraryPage().works[0];
    const details = document.createElement('details');
    const event = new Event('toggle');
    Object.defineProperty(event, 'target', { value: details });
    await r.component.loadWorkInfo(current, event);
    expect(r.store.imageInfo).not.toHaveBeenCalled();
    const info = {
      mimeType: 'image/png' as const,
      width: 64,
      height: 64,
      bytes: 10,
      sha256: 'fixture',
      providerInstanceId: provider.id
    };
    r.store.imageInfo.mockResolvedValue(info);
    details.open = true;
    await r.component.loadWorkInfo(current, event);
    expect(r.component.libraryPage().works[0].info).toEqual(info);
    await r.component.loadWorkInfo(r.component.libraryPage().works[0], event);
    expect(r.store.imageInfo).toHaveBeenCalledTimes(1);
    r.component.view.set('library');
    r.component.libraryVisibility(current, true);
    await vi.waitFor(() => expect(r.component.libraryPage().works[0].url).toBe('blob:preview'));
    expect(r.component.libraryPage().works[0].info).toEqual(info);
    r.component.onPopState();
    expect(r.store.release).toHaveBeenCalledWith('blob:preview');
  });

  it.each(['studio', 'library'] as const)('在 %s 页按需加载图库预览，离开后释放并忽略迟到回调', async view => {
    const r = await boot();
    r.works.next([work]);
    r.component.view.set(view);
    const current = r.component.libraryPage().works[0];
    r.component.libraryVisibility(current, true);
    await vi.waitFor(() => expect(r.component.libraryPage().works[0].url).toBe('blob:preview'));
    expect(r.store.previewImage).toHaveBeenCalledExactlyOnceWith(work.jobId);

    r.component.navigate('providers');
    expect(r.store.release).toHaveBeenCalledWith('blob:preview');
    r.component.libraryVisibility(current, true);
    expect(r.store.previewImage).toHaveBeenCalledOnce();
  });

  it('ignores file details that arrive after a workspace change', async () => {
    const r = rig();
    const pending = deferred<Awaited<ReturnType<LocalMediaStore['imageInfo']>>>();
    r.store.imageInfo.mockReturnValue(pending.promise);
    r.component.libraryPage.update(page => ({ ...page, works: [work] }));
    const event = new Event('toggle');
    Object.defineProperty(event, 'target', { value: { open: true } });
    const loading = r.component.loadWorkInfo(work, event);
    Object.assign(r.component, { epoch: 1 });
    pending.resolve({
      mimeType: 'image/png',
      width: 64,
      height: 64,
      bytes: 10,
      sha256: 'fixture',
      providerInstanceId: provider.id
    });
    await loading;
    expect(r.component.libraryPage().works[0].info).toBeUndefined();
  });

  it('reports an unreadable original only while its matching card still exists', async () => {
    const r = rig();
    r.component.libraryPage.update(page => ({ ...page, works: [work] }));
    r.store.imageInfo.mockRejectedValue(new Error('unreadable'));
    const event = new Event('toggle');
    Object.defineProperty(event, 'target', { value: { open: true } });
    await r.component.loadWorkInfo(work, event);
    expect(r.component.toast()).toContain('无法核验文件信息');
    r.component.toast.set('');
    r.component.libraryPage.update(page => ({ ...page, works: [] }));
    await r.component.loadWorkInfo(work, event);
    expect(r.component.toast()).toBe('');
  });

  it('rejects out-of-range or loading pages and ignores stale visibility callbacks', async () => {
    const r = await boot();
    r.count.next(50);
    expect(r.component.libraryPages()).toBe(3);
    const before = r.store.works$.mock.calls.length;
    r.component.libraryGo(0);
    r.component.libraryGo(4);
    expect(r.store.works$).toHaveBeenCalledTimes(before);
    r.component.libraryGo(2);
    expect(r.store.works$).toHaveBeenCalledTimes(before + 1);
    r.component.libraryPage.update(page => ({ ...page, loading: true }));
    r.component.libraryGo(1);
    expect(r.store.works$).toHaveBeenCalledTimes(before + 1);
    r.component.libraryVisibility(work, true);
    r.component.view.set('library');
    r.component.libraryVisibility(work, true);
    expect(r.store.previewImage).not.toHaveBeenCalled();
  });

  it('keeps a cancelled new-image action and rejects an acknowledgement that cannot be saved', async () => {
    const r = rig();
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    await r.component.newImage();
    expect(r.component.serialized().text).toBe('测试图片');
    vi.mocked(window.confirm).mockReturnValue(true);
    r.component.job.set({ ...job, status: 'needs_review' });
    r.component.uncertain.set(true);
    r.store.savePreferences.mockRejectedValue(new Error('journal unavailable'));
    await r.component.acknowledgeUnknown();
    expect(r.component.uncertain()).toBe(true);
    expect(r.component.error()).toContain('无法保存核对记录');
  });
});

function backupFile(name = 'backup.zip') {
  const input = document.createElement('input');
  input.type = 'file';
  Object.defineProperty(input, 'files', {
    value: [new File(['fixture'], name, { type: name.endsWith('.zip') ? 'application/zip' : 'application/json' })]
  });
  const event = new Event('change');
  Object.defineProperty(event, 'target', { value: input });
  return { event, input };
}
function verifiedBackup() {
  vi.spyOn(window, 'confirm').mockReturnValue(true);
  const backup = {
    format: 'aiao-local-backup' as const,
    version: 1 as const,
    createdAt: job.createdAt,
    providers: [provider],
    defaultId: provider.id,
    draft: plainPrompt('恢复草稿'),
    tasks: [job],
    images: [{ job, base64: 'Zml4dHVyZQ==', sha256: 'fixture' }]
  };
  const result = { backup, files: [new Blob(['image'])], digest: 'fixture-digest' };
  backupApi.readLocalBackup.mockResolvedValue(result);
  localStorage.setItem('aiao-local-profile-v1', profileId);
  const next = memoryStore();
  const open = vi.spyOn(LocalMediaStore, 'open').mockResolvedValue(next.store as unknown as LocalMediaStore);
  const reload = vi.fn();
  const { virtualConsole } = Reflect.get(globalThis, 'jsdom') as { virtualConsole: EventEmitter };
  const listeners = virtualConsole.listeners('jsdomError') as ((error: Error) => void)[];
  virtualConsole.removeAllListeners('jsdomError');
  virtualConsole.on('jsdomError', (error: Error) => {
    expect(error.message).toContain('Not implemented: navigation');
    reload();
  });
  cleanup.push(() => {
    virtualConsole.removeAllListeners('jsdomError');
    for (const listener of listeners) virtualConsole.on('jsdomError', listener);
  });
  return { next, open, reload, ...result };
}

describe('backup workspace handoff', () => {
  it('shows retained workspaces and the successful handoff after reload', async () => {
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    rememberBackupSelection(sessionStorage, profileId, 'signed-out::', '备份已导入当前工作区。');
    const r = await boot();
    expect(r.component.backupWorkspaces().map(workspace => workspace.id)).toEqual([nextProfileId]);
    expect(r.component.dataMessage()).toContain('已导入');
    expect(readBackupSelection(sessionStorage)).toBeNull();
  });

  it('allows cancelling a verified import before opening or switching workspaces', async () => {
    const r = rig();
    const verified = verifiedBackup();
    vi.mocked(window.confirm).mockReturnValue(false);
    await r.component.importBackup(backupFile().event);
    expect(verified.open).not.toHaveBeenCalled();
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(profileId);
    expect(r.component.dataMessage()).toContain('已取消导入');
    expect(verified.reload).not.toHaveBeenCalled();
  });

  it('returns to a known local workspace without requiring an account', async () => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    const state: WorkspaceRegistryState = {
      version: 1,
      generation: 0,
      selectedId: nextProfileId,
      profiles: [{ id: nextProfileId, account: null, binding: null }]
    };
    Object.assign(r.component, {
      registryStore: {
        rootOf: vi.fn(async () => nextProfileId),
        read: vi.fn(async () => ({ payload: JSON.stringify(state), revision: 1 })),
        close: vi.fn(async () => undefined)
      }
    });
    await r.component.restoreBackupWorkspace(nextProfileId);
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(nextProfileId);
    expect(readBackupWorkspaces(localStorage).map(workspace => workspace.id)).toEqual([nextProfileId, profileId]);
    expect(readBackupSelection(sessionStorage)?.profileId).toBe(nextProfileId);
    expect(location.hash).toBe('#data');
    expect(verified.reload).toHaveBeenCalledOnce();
  });

  it('refuses a recorded workspace bound to a different signed-in account', async () => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    r.component.authStatus.set('signed-in');
    r.component.authUser.set({ id: profileId, email: 'current@example.test' });
    Object.assign(r.component, {
      auth: { config: { url: 'https://account.example' }, dispose: vi.fn() },
      registryStore: {
        rootOf: vi.fn(async () => nextProfileId),
        close: vi.fn(async () => undefined),
        read: vi.fn(async () => ({
          payload: JSON.stringify({
            version: 1,
            generation: 0,
            selectedId: nextProfileId,
            profiles: [
              {
                id: nextProfileId,
                account: { userId: nextProfileId, projectOrigin: 'https://account.example' },
                binding: null
              }
            ]
          }),
          revision: 1
        }))
      }
    });
    await r.component.restoreBackupWorkspace(nextProfileId);
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(profileId);
    expect(r.component.dataMessage()).toContain('账号');
    expect(verified.open).not.toHaveBeenCalled();
    expect(verified.reload).not.toHaveBeenCalled();
  });

  it('does not return to another workspace while generation is active', async () => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    r.component.sending.set(true);
    await r.component.restoreBackupWorkspace(nextProfileId);
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(profileId);
    expect(verified.open).not.toHaveBeenCalled();
    expect(window.confirm).not.toHaveBeenCalled();
  });

  it('allows cancelling a return without changing either workspace', async () => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    vi.mocked(window.confirm).mockReturnValue(false);
    await r.component.restoreBackupWorkspace(nextProfileId);
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(profileId);
    expect(verified.open).not.toHaveBeenCalled();
    expect(verified.reload).not.toHaveBeenCalled();
  });

  it('preserves an explicitly restored unbound copy once instead of selecting the signed-in account copy', async () => {
    const r = rig();
    const identity = `signed-in:https://account.example:${profileId}`;
    rememberBackupSelection(sessionStorage, profileId, identity, '已切回所选本机工作区。');
    const select = vi.fn(async () => undefined),
      follow = vi.fn(async () => undefined);
    Object.assign(r.component, {
      workspaceSession: { select, follow, close: vi.fn() },
      auth: { config: { url: 'https://account.example' }, dispose: vi.fn() },
      registryState: {
        version: 1,
        generation: 0,
        selectedId: profileId,
        profiles: [
          { id: profileId, account: null, binding: null },
          { id: nextProfileId, account: { userId: profileId, projectOrigin: 'https://account.example' }, binding: null }
        ]
      }
    });
    r.component.authStatus.set('signed-in');
    r.component.authUser.set({ id: profileId, email: 'current@example.test' });
    const reconcile = Reflect.get(r.component, 'reconcileIdentity') as () => Promise<void>;
    await reconcile.call(r.component);
    expect(follow).toHaveBeenCalledOnce();
    expect(select).not.toHaveBeenCalled();
    expect(readBackupSelection(sessionStorage)).toBeNull();
    r.component.authUser.set({ id: nextProfileId, email: 'other@example.test' });
    await reconcile.call(r.component);
    expect(select).toHaveBeenCalledWith({ userId: nextProfileId, projectOrigin: 'https://account.example' });
  });
  it('exports a verified backup under the generation lock and eventually releases the download URL', async () => {
    vi.useFakeTimers();
    const r = rig();
    backupApi.createLocalBackup.mockResolvedValue(new Blob(['backup']));
    let download = '';
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
      download = this.download;
    });
    await r.component.exportBackup();
    expect(backupApi.createLocalBackup).toHaveBeenCalledWith(r.store, [provider], provider.id, []);
    expect(click).toHaveBeenCalledTimes(1);
    expect(download).toMatch(/^aiao-backup-\d{4}-\d{2}-\d{2}\.zip$/);
    expect(r.component.dataMessage()).toContain('ZIP');
    expect(r.component.dataMessage()).toContain('backup.json');
    expect(r.component.dataMessage()).toContain('不含 API Key');
    expect(r.component.dataBusy()).toBe(false);
    vi.advanceTimersByTime(60000);
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:result');
  });

  it('refuses export while another tab is generating', async () => {
    const r = rig();
    vi.mocked(navigator.locks.request).mockImplementation(async (_name, options, callback) =>
      (typeof options === 'function' ? options : callback!)(null)
    );
    await r.component.exportBackup();
    expect(backupApi.createLocalBackup).not.toHaveBeenCalled();
    expect(r.component.dataMessage()).toContain('另一标签页正在生成');
    expect(r.component.dataBusy()).toBe(false);
  });

  it('reports a failed export without modifying or deleting existing data', async () => {
    const r = rig();
    backupApi.createLocalBackup.mockRejectedValue(new Error('original unavailable'));
    await r.component.exportBackup();
    expect(r.component.dataMessage()).toBe('original unavailable');
    expect(r.store.delete).not.toHaveBeenCalled();
  });

  it('does not start backup operations while an image request is active', async () => {
    const r = rig();
    r.component.sending.set(true);
    await r.component.exportBackup();
    const file = backupFile();
    await r.component.importBackup(file.event);
    expect(file.input.value).toBe('');
    expect(backupApi.createLocalBackup).not.toHaveBeenCalled();
    expect(backupApi.readLocalBackup).not.toHaveBeenCalled();
  });

  it.each(['backup.zip', 'backup.json'])(
    'restores verified files and draft from %s into an isolated workspace before changing the selected profile',
    async name => {
      const r = rig();
      const verified = verifiedBackup();
      await r.component.importBackup(backupFile(name).event);
      expect(verified.next.store.saveResult).toHaveBeenCalledWith(job, verified.files[0]);
      expect(verified.next.store.saveStudioDraft).toHaveBeenCalledWith(verified.backup.draft, null);
      expect(verified.next.store.activateDevTools).not.toHaveBeenCalled();
      expect(JSON.parse(verified.next.preferences.get('tasks-v1')!.payload)[0].saved).toBe(true);
      expect(localStorage.getItem('aiao-local-previous-profile-v1')).toBe(profileId);
      expect(localStorage.getItem('aiao-local-profile-v1')).toBe(verified.open.mock.calls[0][0]);
      expect(localStorage.getItem('aiao-local-import-staging-v1')).toBeNull();
      expect(verified.reload).toHaveBeenCalledTimes(1);
      expect(r.store.saveResult).not.toHaveBeenCalled();
      expect(readBackupWorkspaces(localStorage).map(workspace => workspace.id)).toContain(profileId);
      expect(readBackupSelection(sessionStorage)?.message).toContain('已导入');
      expect(location.hash).toBe('#data');
    }
  );

  it('keeps the original selected workspace and resumes the same staging copy after a file write failure', async () => {
    const r = rig();
    const verified = verifiedBackup();
    verified.next.store.saveResult.mockRejectedValueOnce(new Error('disk full'));
    await r.component.importBackup(backupFile().event);
    const stagedId = JSON.parse(localStorage.getItem('aiao-local-import-staging-v1')!).id;
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(profileId);
    expect(verified.reload).not.toHaveBeenCalled();
    expect(verified.next.store.close).toHaveBeenCalledTimes(1);
    expect(r.component.dataMessage()).toBe('disk full');
    await r.component.importBackup(backupFile().event);
    expect(verified.open.mock.calls.map(([id]) => id)).toEqual([stagedId, stagedId]);
    expect(verified.reload).toHaveBeenCalledTimes(1);
  });

  it.each([profileId, 'invalid-id', nextProfileId])('does not reuse an unsafe staging identity %s', async stagedId => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-previous-profile-v1', nextProfileId);
    localStorage.setItem('aiao-local-import-staging-v1', JSON.stringify({ digest: verified.digest, id: stagedId }));
    await r.component.importBackup(backupFile().event);
    expect(verified.open.mock.calls[0][0]).not.toBe(stagedId);
  });

  it('stops importing if another window already changed the active workspace', async () => {
    const r = rig();
    const verified = verifiedBackup();
    localStorage.setItem('aiao-local-profile-v1', nextProfileId);
    await r.component.importBackup(backupFile().event);
    expect(verified.open).not.toHaveBeenCalled();
    expect(localStorage.getItem('aiao-local-profile-v1')).toBe(nextProfileId);
    expect(r.component.dataMessage()).toContain('工作区已变化');
  });

  it('rejects an unreadable backup before opening a staging database', async () => {
    const r = rig();
    const open = vi.spyOn(LocalMediaStore, 'open');
    backupApi.readLocalBackup.mockRejectedValue(new Error('invalid backup digest'));
    await r.component.importBackup(backupFile().event);
    expect(open).not.toHaveBeenCalled();
    expect(r.component.dataBusy()).toBe(false);
    expect(r.component.dataMessage()).toBe('invalid backup digest');
  });
});

describe('explicit remote mutations', () => {
  it('从图库移除需要独立确认，不删除本机文件，未确认远端时保留待同步提示', async () => {
    const r = rig();
    const product = {
      removeWork: vi.fn(async () => true),
      state: { message: '图库移除意图已保存，远端尚未确认。' },
      close: vi.fn()
    };
    Object.assign(r.component, { product });
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await r.component.removeSyncedWork(job.id, job.request.prompt);
    expect(product.removeWork).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    await r.component.removeSyncedWork(job.id, job.request.prompt);
    expect(confirm).toHaveBeenCalledWith(expect.stringContaining('各设备原图和云端对象都保留'));
    expect(product.removeWork).toHaveBeenCalledWith(job.id);
    expect(r.store.delete).not.toHaveBeenCalled();
    expect(r.component.imageSyncMessage()).toContain('远端尚未确认');
  });
  it('图库移除的迟到回复不改变新账号的图片消息', async () => {
    const r = rig();
    const deferredRemoval = deferred<boolean>();
    const product = {
      removeWork: vi.fn(() => deferredRemoval.promise),
      state: { message: '旧账号结果' },
      close: vi.fn()
    };
    Object.assign(r.component, { product });
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const removing = r.component.removeSyncedWork(job.id, job.request.prompt);
    r.component.authStatus.set('signed-in');
    r.component.imageSyncMessage.set('新账号消息');
    deferredRemoval.resolve(true);
    await removing;
    expect(r.component.imageSyncMessage()).toBe('新账号消息');
  });
  it('移除的本机原图仍保留，但不再次出现在已有图片上传范围中', async () => {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    r.works.next([work]);
    Object.assign(r.component, { removedImageSources: new Set([work.jobId]) });
    await r.component.prepareImageSync();
    expect(r.component.imageSyncSelection()?.count).toBe(0);
    expect(r.store.imageInfo).not.toHaveBeenCalled();
    expect(r.store.delete).not.toHaveBeenCalled();
  });
  it('requires confirmation before rescanning, task reporting or deleting the remote draft', async () => {
    const r = rig();
    const product = {
      synchronize: vi.fn(async () => undefined),
      reportTasks: vi.fn(async () => undefined),
      deleteDraft: vi.fn(async () => undefined),
      close: vi.fn()
    };
    Object.assign(r.component, { product });
    const confirm = vi.spyOn(window, 'confirm').mockReturnValue(false);
    await r.component.rescanSync();
    await r.component.reportTasks();
    await r.component.deleteSyncedDraft();
    expect(product.synchronize).not.toHaveBeenCalled();
    expect(product.reportTasks).not.toHaveBeenCalled();
    expect(product.deleteDraft).not.toHaveBeenCalled();
    confirm.mockReturnValue(true);
    await r.component.rescanSync();
    await r.component.reportTasks();
    await r.component.deleteSyncedDraft();
    expect(product.synchronize).toHaveBeenCalledWith({ rescan: true });
    expect(product.reportTasks).toHaveBeenCalledTimes(1);
    expect(product.deleteDraft).toHaveBeenCalledTimes(1);
    expect(r.store.delete).not.toHaveBeenCalled();
    expect(r.component.serialized().text).toBe('测试图片');
  });

  it('renders retained deletion, empty draft and public provider conflicts without private fields', () => {
    const { component } = rig();
    const record = {
      id: profileId,
      sourceId: 'main',
      workspaceId: profileId,
      revision: 1,
      deleted: false,
      kind: 'draft' as const,
      payload: { version: 1 as const, state: plainPrompt('本机草稿') }
    };
    expect(component.conflictPreview(null)).toBe('同步端记录暂不可读');
    expect(component.conflictPreview({ ...record, deleted: true })).toBe('已删除');
    expect(component.conflictPreview(record)).toBe('本机草稿');
    expect(component.conflictPreview({ ...record, payload: { version: 1, state: plainPrompt('') } })).toBe('空草稿');
    for (const mode of ['direct', 'proxy'] as const) {
      const preview = component.conflictPreview({
        ...record,
        kind: 'provider',
        payload: {
          version: 1,
          name: provider.name,
          baseUrl: provider.baseUrl,
          model: provider.model,
          mode
        }
      });
      expect(preview).toContain(mode === 'direct' ? '直连' : '代理');
      expect(preview).toContain(provider.model);
    }
  });
});

describe('interface interactions', () => {
  const png = () => new Blob(['png'], { type: 'image/png' });
  const info = {
    mimeType: 'image/png' as const,
    width: 64,
    height: 64,
    bytes: 10,
    sha256: 'fixture',
    providerInstanceId: provider.id
  };

  it('deep-links settings tabs through the hash and moves between them from the keyboard', () => {
    const r = rig();
    const press = (key: string) => {
      const event = new KeyboardEvent('keydown', { key, cancelable: true });
      r.component.moveSettingsTab(event);
      return event.defaultPrevented;
    };
    r.component.openSettings('data');
    expect(r.component.view()).toBe('providers');
    expect(r.component.settingsTab()).toBe('data');
    expect(location.pathname + location.hash).toBe('/providers#data');
    expect(press('ArrowRight')).toBe(true);
    expect(r.component.settingsTab()).toBe('display');
    expect(location.hash).toBe('#display');
    press('ArrowRight');
    expect(r.component.settingsTab()).toBe('providers');
    expect(location.hash).toBe('');
    press('ArrowLeft');
    expect(r.component.settingsTab()).toBe('display');
    press('ArrowLeft');
    expect(r.component.settingsTab()).toBe('data');
    press('Home');
    expect(r.component.settingsTab()).toBe('providers');
    press('End');
    expect(r.component.settingsTab()).toBe('display');
    expect(press('a')).toBe(false);
    history.pushState(null, '', '/providers#sync');
    r.component.onPopState();
    expect(r.component.settingsTab()).toBe('sync');
    history.pushState(null, '', '/providers#display');
    r.component.onPopState();
    expect(r.component.settingsTab()).toBe('display');
    r.component.navigate('library');
    r.component.navigate('providers');
    expect(r.component.settingsTab()).toBe('providers');
  });

  it('opens the settings tab named by the hash', async () => {
    history.replaceState(null, '', '/providers#data');
    expect((await boot()).component.settingsTab()).toBe('data');
  });

  it('opens originals in the viewer, steps within the page and releases each loaded image', async () => {
    const r = rig();
    const second = { ...work, jobId: 'fixture-job-2', viewKey: 'fixture-file-2', prompt: '第二张' };
    r.component.libraryPage.update(page => ({ ...page, works: [work, second] }));
    r.store.previewImage
      .mockResolvedValueOnce({ url: 'blob:first', mimeType: 'image/png' })
      .mockResolvedValueOnce({ url: 'blob:second', mimeType: 'image/png' });
    r.store.imageInfo.mockResolvedValue(info);
    r.component.openViewer(work, { currentTarget: document.createElement('button') } as unknown as Event);
    await vi.waitFor(() => expect(r.component.viewer()?.image?.url).toBe('blob:first'));
    await vi.waitFor(() => expect(r.component.viewerWork()?.info).toEqual(info));
    expect(r.component.viewerIndex()).toBe(0);
    r.component.stepViewer(-1);
    expect(r.component.viewer()?.work).toBe(work);
    r.component.stepViewer(1);
    expect(r.store.release).toHaveBeenCalledWith('blob:first');
    await vi.waitFor(() => expect(r.component.viewer()?.image?.url).toBe('blob:second'));
    expect(r.component.viewerWork()?.prompt).toBe('第二张');
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    await r.component.reuseWork(second);
    expect(r.component.view()).toBe('studio');
    expect(r.component.viewer()).toBeNull();
    expect(r.store.release).toHaveBeenCalledWith('blob:second');
  });

  it('releases a viewer image that loads after the viewer closed', async () => {
    const r = rig();
    const pending = deferred<{ url: string; mimeType: 'image/png' }>();
    r.store.previewImage.mockReturnValueOnce(pending.promise);
    r.component.libraryPage.update(page => ({ ...page, works: [work] }));
    r.component.openViewer(work, new Event('click'));
    r.component.closeViewer();
    pending.resolve({ url: 'blob:late', mimeType: 'image/png' });
    await vi.waitFor(() => expect(r.store.release).toHaveBeenCalledWith('blob:late'));
    expect(r.component.viewer()).toBeNull();
  });

  it('retries an unreadable original and closes the viewer only after a confirmed deletion', async () => {
    const r = rig();
    r.component.libraryPage.update(page => ({ ...page, works: [work] }));
    r.store.previewImage.mockRejectedValueOnce(new Error('unreadable'));
    r.component.openViewer(work, new Event('click'));
    await vi.waitFor(() => expect(r.component.viewer()?.failed).toBe(true));
    r.component.retryViewer();
    await vi.waitFor(() => expect(r.component.viewer()?.image?.url).toBe('blob:preview'));
    vi.spyOn(window, 'confirm').mockReturnValueOnce(false).mockReturnValueOnce(true);
    await r.component.deleteViewed();
    expect(r.component.viewer()).not.toBeNull();
    await r.component.deleteViewed();
    expect(r.store.delete).toHaveBeenCalledWith(work.jobId);
    expect(r.component.viewer()).toBeNull();
    expect(r.store.release).toHaveBeenCalledWith('blob:preview');
  });

  it('shows filter state while a filter is typed or applied', async () => {
    const r = await boot();
    expect(r.component.filtersActive()).toBe(false);
    r.component.libraryModel.set('fixture');
    r.component.libraryFrom.set('2026-01-01');
    expect(r.component.advancedFilterCount()).toBe(2);
    r.component.filterLibrary(new Event('submit', { cancelable: true }));
    r.component.libraryModel.set('');
    r.component.libraryFrom.set('');
    expect(r.component.advancedFilterCount()).toBe(0);
    expect(r.component.filtersActive()).toBe(true);
    r.component.clearLibraryFilters();
    expect(r.component.filtersActive()).toBe(false);
  });

  it('labels each result state, times the provider wait and stops the timer afterwards', async () => {
    const r = rig();
    expect(r.component.resultLabel()).toBe('等待你的想法');
    await authorizeGeneration(r);
    const pending = deferred<Blob>();
    const generate = vi.spyOn(relayApi, 'runRelayTask').mockReturnValue(pending.promise);
    const generating = r.component.generate();
    await vi.waitFor(() => expect(generate).toHaveBeenCalled());
    expect(r.component.resultState()).toBe('working');
    expect(r.component['elapsedTimer']).toBeDefined();
    r.component.elapsedSeconds.set(5);
    expect(r.component.elapsedLabel()).toBe('5 秒');
    r.component.elapsedSeconds.set(65);
    expect(r.component.elapsedLabel()).toBe('1 分 05 秒');
    pending.resolve(png());
    await generating;
    expect(r.component.resultLabel()).toBe('已保存到本机');
    expect(r.component.resultSize()).toBe('1024 × 1024 · 1:1 · PNG');
    expect(r.component['elapsedTimer']).toBeUndefined();
  });

  it('explains rejected and uncertain requests in the result panel instead of the form', async () => {
    const rejected = rig();
    await authorizeGeneration(rejected);
    vi.spyOn(relayApi, 'runRelayTask').mockRejectedValueOnce(new providerApi.ProviderFailure('HTTP 401', true));
    await rejected.component.generate();
    expect(rejected.component.resultState()).toBe('failed');
    expect(rejected.component.panelError()).toBe(true);
    const uncertain = rig();
    await authorizeGeneration(uncertain);
    vi.spyOn(relayApi, 'runRelayTask').mockRejectedValueOnce(new Error('network failed'));
    await uncertain.component.generate();
    expect(uncertain.component.resultLabel()).toBe('待核对平台任务');
    expect(uncertain.component.panelError()).toBe(true);
    const locked = rig();
    await authorizeGeneration(locked);
    vi.mocked(navigator.locks.request).mockImplementation(async (_name, options, callback) =>
      (typeof options === 'function' ? options : callback!)(null)
    );
    await locked.component.generate();
    expect(locked.component.error()).toContain('另一标签页');
    expect(locked.component.panelError()).toBe(false);
  });

  it('formats file sizes and stored times for display without throwing on unexpected values', () => {
    const { component } = rig();
    expect(component.formatBytes(10)).toBe('1 KB');
    expect(component.formatBytes(1536 * 1024)).toBe('1.5 MB');
    expect(component.formatDate('2026-10-25T00:00:00Z')).toMatch(/^2026\/10\/2[45]$/);
    expect(component.formatDateTime('not-a-date')).toBe('not-a-date');
    expect(component.formatDateTime(undefined)).toBe('');
  });
});

describe('远端原图独立删除确认', () => {
  const remoteFile = {
    id: provider.id,
    workspaceId: nextProfileId,
    sourceId: job.id,
    version: 'a'.repeat(64),
    path: `${profileId}/${nextProfileId}/${job.id}/${'a'.repeat(64)}.png`,
    mimeType: 'image/png' as const,
    width: 1,
    height: 1,
    bytes: 10,
    sha256: 'a'.repeat(64),
    status: 'uploaded' as const,
    deleted: false,
    revision: 1,
    baseRevision: 0
  };
  const review = {
    file: remoteFile,
    workRevision: 1,
    retainedReferences: 0,
    conflictReferences: 0,
    pendingTransfers: 0,
    unknownHistory: 0,
    retainedVersions: 2,
    allowed: true,
    deletion: null
  };
  function setup() {
    const r = rig();
    r.component.targetKind.set('platform');
    r.component.syncInitialized.set(true);
    const preview = vi.fn<() => Promise<ImageDeleteReview>>(async () => review);
    const confirm = vi.fn<
      (
        selection: typeof review,
        staged: () => Promise<void>
      ) => Promise<{ state: 'pending' | 'complete'; fileId: string }>
    >(async (_review, staged) => {
      await staged();
      return { state: 'complete' as const, fileId: remoteFile.id };
    });
    const controller = vi.fn(async () => ({ preview, previewReupload: preview, confirm }));
    Object.assign(r.component, { imageDeleteController: controller });
    return { ...r, preview, confirm, controller };
  }
  function completedReview(): ImageDeleteReview {
    return {
      ...review,
      allowed: false,
      file: { ...remoteFile, deleted: true, status: 'deleted', revision: 3, baseRevision: 2 },
      deletion: {
        id: provider.id,
        workspaceId: nextProfileId,
        fileId: remoteFile.id,
        sourceId: job.id,
        version: remoteFile.version,
        path: remoteFile.path,
        state: 'complete',
        createdBy: profileId,
        createdAt: '2026-11-14T00:00:00Z',
        completedAt: '2026-11-14T00:01:00Z'
      }
    };
  }
  it('重新上传先显示已完成删除的新版本确认，取消不会分配或传输新版本', async () => {
    const r = setup(),
      reupload = vi.fn();
    r.preview.mockResolvedValueOnce(completedReview());
    Object.assign(r.component, { imageSyncController: vi.fn(async () => ({ reupload })) });
    await r.component.prepareImageReupload(job.id, job.request.prompt, remoteFile.sha256);
    expect(r.component.imageReuploadSelected()).toBe(true);
    expect(r.component.imageDeleteReview()?.deletion?.state).toBe('complete');
    r.component.cancelImageDelete();
    expect(reupload).not.toHaveBeenCalled();
    expect(r.component.imageDeleteReview()).toBeNull();
  });
  it('明确确认后只上传新版本并解除已删除提示，旧来源队列保持封存', async () => {
    const r = setup(),
      selected = completedReview(),
      removeSources = vi.fn(async () => undefined);
    r.preview.mockResolvedValueOnce(selected);
    const reupload = vi.fn(async () => ({
      ...remoteFile,
      id: nextProfileId,
      version: `${remoteFile.sha256}-${nextProfileId}`
    }));
    Object.assign(r.component, {
      imageSyncController: vi.fn(async () => ({ reupload })),
      imageUploadQueue: vi.fn(async () => ({ removeSources }))
    });
    r.component.imageDeleteStates.set(new Map([[`${job.id}:${remoteFile.sha256}`, 'complete']]));
    await r.component.prepareImageReupload(job.id, job.request.prompt, remoteFile.sha256);
    await r.component.confirmImageReupload();
    expect(reupload).toHaveBeenCalledWith(selected);
    expect(removeSources).toHaveBeenCalledWith(new Set([job.id]));
    expect(r.component.remoteImageDeleteState(job.id, remoteFile.sha256)).toBeNull();
    expect(r.component.imageDeleteReview()).toBeNull();
    expect(r.component.imageDeleteMessage()).toContain('新版本已上传');
  });
  it('删除未完成时不能确认新版本；取消后的迟到上传结果不改新账号状态', async () => {
    const r = setup(),
      reupload = vi.fn(),
      pending = deferred<unknown>();
    Object.assign(r.component, {
      imageSyncController: vi.fn(async () => ({ reupload })),
      imageUploadQueue: vi.fn(async () => ({ removeSources: vi.fn() }))
    });
    await r.component.prepareImageReupload(job.id, job.request.prompt, remoteFile.sha256);
    expect(r.component.imageDeleteReview()).toBeNull();
    expect(r.component.imageDeleteMessage()).toContain('删除');
    r.preview.mockResolvedValueOnce(completedReview());
    reupload.mockReturnValueOnce(pending.promise);
    await r.component.prepareImageReupload(job.id, job.request.prompt, remoteFile.sha256);
    const uploading = r.component.confirmImageReupload();
    await vi.waitFor(() => expect(reupload).toHaveBeenCalledOnce());
    r.component.cancelImageDelete();
    r.component.imageDeleteMessage.set('新账号状态');
    pending.resolve(remoteFile);
    await uploading;
    expect(r.component.imageDeleteMessage()).toBe('新账号状态');
  });
  it('先只读预览准确原图，取消不删标、不停上传、不删本机', async () => {
    const r = setup();
    r.component.imageSyncEnabled.set(true);
    await r.component.prepareImageDelete(job.id, job.request.prompt, remoteFile.sha256);
    expect(r.preview).toHaveBeenCalledExactlyOnceWith(job.id, remoteFile.sha256);
    expect(r.component.imageDeleteReview()).toEqual(review);
    expect(r.confirm).not.toHaveBeenCalled();
    r.component.cancelImageDelete();
    expect(r.component.imageDeleteReview()).toBeNull();
    expect(r.component.imageSyncEnabled()).toBe(true);
    expect(r.store.delete).not.toHaveBeenCalled();
  });
  it('明确确认后才停止该源旧队列；完成只报告远端删除，两端作品和本机原图保留', async () => {
    const r = setup();
    await r.component.prepareImageDelete(job.id, job.request.prompt, remoteFile.sha256);
    await r.component.confirmImageDelete();
    expect(r.confirm).toHaveBeenCalledOnce();
    expect(r.component.imageDeleteMessage()).toContain('远端原图已删除');
    expect(r.component.imageDeleteReview()).toBeNull();
    expect(r.store.delete).not.toHaveBeenCalled();
    expect([...r.preferences.keys()].some(key => key.startsWith('ix-'))).toBe(true);
  });
  it('拒绝确认保持队列和原图，待核对回执不能显示已删除', async () => {
    const r = setup();
    r.confirm.mockRejectedValueOnce(new Error('远端引用已变化'));
    await r.component.prepareImageDelete(job.id, job.request.prompt, remoteFile.sha256);
    await r.component.confirmImageDelete();
    expect(r.component.imageDeleteMessage()).toContain('引用已变化');
    expect([...r.preferences.keys()].some(key => key.startsWith('ix-'))).toBe(false);
    expect(r.store.delete).not.toHaveBeenCalled();
    r.confirm.mockImplementationOnce(async () => ({ state: 'pending', fileId: remoteFile.id }));
    await r.component.confirmImageDelete();
    expect(r.component.imageDeleteMessage()).toContain('待核对');
    expect(r.component.imageDeleteReview()).not.toBeNull();
  });
  it('旧删除确认迟到后不调度新工作区队列，不覆盖新账号状态', async () => {
    const r = setup();
    const pending = deferred<{ state: 'pending' | 'complete'; fileId: string }>();
    r.confirm.mockReturnValueOnce(pending.promise);
    const resume = vi.fn(async () => undefined);
    Object.assign(r.component, { resumeImageQueue: resume });
    await r.component.prepareImageDelete(job.id, job.request.prompt, remoteFile.sha256);
    const deleting = r.component.confirmImageDelete();
    await vi.waitFor(() => expect(r.confirm).toHaveBeenCalledOnce());
    r.component.cancelImageDelete();
    r.component.imageDeleteMessage.set('新账号的状态');
    r.component.imageSyncEnabled.set(true);
    pending.resolve({ state: 'complete', fileId: remoteFile.id });
    await deleting;
    expect(resume).not.toHaveBeenCalled();
    expect(r.component.imageDeleteStates().size).toBe(0);
    expect(r.component.imageDeleteMessage()).toBe('新账号的状态');
  });
  it('取消预览或切换工作区后忽略迟到结果，不打开旧确认或通知新账号', async () => {
    const r = setup(),
      pending = deferred<typeof review>();
    r.preview.mockReturnValueOnce(pending.promise);
    const preparing = r.component.prepareImageDelete(job.id, job.request.prompt, remoteFile.sha256);
    await vi.waitFor(() => expect(r.preview).toHaveBeenCalledOnce());
    r.component.cancelImageDelete();
    pending.resolve(review);
    await preparing;
    expect(r.component.imageDeleteReview()).toBeNull();
    expect(r.confirm).not.toHaveBeenCalled();
  });
});
