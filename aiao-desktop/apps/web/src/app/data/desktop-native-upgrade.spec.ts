import { describe, expect, it, vi } from 'vitest';

import {
  DATA_LOCATION_KEY,
  RESTORE_PENDING_KEY,
  RETAINED_WORKSPACE_KEY,
  readDataSelection
} from './desktop-data-location';
import { ERASE_PENDING_KEY } from './desktop-erase';
import { prepareNativeUpgrade } from './desktop-native-upgrade';
import { DESKTOP_SCHEMA_VERSION } from './schema-version';

const ACTIVE = 'aabbccddeeff';
const STAGED = '001122334455';
const INTERRUPTED = 'abcdef123456';
const OLD_SCHEMA = 2026111301;

function setup(version = OLD_SCHEMA) {
  const records = new Map([[DATA_LOCATION_KEY, JSON.stringify({ version: 1, active: ACTIVE, previous: null })]]);
  const storage = {
    getItem: (key: string) => records.get(key) ?? null,
    setItem: (key: string, value: string) => void records.set(key, value),
    removeItem: (key: string) => void records.delete(key)
  };
  const host = {
    storage,
    probe: vi.fn(async () => ({ hasPreferenceTable: true, recordValue: { version, build: '', upgradedAt: 1 } })),
    stage: vi.fn<(expected: string | null, target: string) => Promise<void>>().mockResolvedValue(undefined),
    migrate: vi.fn<(target: string, from: number) => Promise<void>>().mockResolvedValue(undefined),
    discard: vi.fn<(target: string) => Promise<void>>().mockResolvedValue(undefined),
    exclusiveWrite: <T>(task: () => Promise<T>) => task(),
    generation: () => STAGED
  };
  return { host, storage };
}

describe('原生启动迁移', () => {
  it('完成并验证临时代际后才保存活动指针，同时保留原工作区', async () => {
    const { host, storage } = setup();
    const gate = Promise.withResolvers<void>();
    const migrating = Promise.withResolvers<void>();
    host.migrate.mockImplementation(async () => {
      migrating.resolve();
      await gate.promise;
    });
    const started = prepareNativeUpgrade(host);
    await migrating.promise;
    expect(host.stage).toHaveBeenCalledExactlyOnceWith(ACTIVE, STAGED);
    expect(host.migrate).toHaveBeenCalledExactlyOnceWith(STAGED, OLD_SCHEMA);
    expect(readDataSelection(storage).active).toBe(ACTIVE);
    expect(storage.getItem(RESTORE_PENDING_KEY)).toContain(STAGED);
    gate.resolve();
    expect(await started).toBeUndefined();
    expect(readDataSelection(storage)).toEqual({ active: STAGED, previous: ACTIVE });
    expect(storage.getItem(RESTORE_PENDING_KEY)).toBeNull();
    expect(host.discard).not.toHaveBeenCalled();
  });

  it.each(['stage', 'migrate'] as const)('在 %s 失败时保留旧库并报告可重试的版本错误', async operation => {
    const { host, storage } = setup();
    host[operation].mockRejectedValueOnce(new Error('storage interrupted'));
    await expect(prepareNativeUpgrade(host)).resolves.toEqual({
      kind: 'native-upgrade-failed',
      from: OLD_SCHEMA,
      current: DESKTOP_SCHEMA_VERSION,
      message: 'storage interrupted'
    });
    expect(readDataSelection(storage)).toEqual({ active: ACTIVE, previous: null });
    expect(storage.getItem(RESTORE_PENDING_KEY)).toBeNull();
    expect(host.discard).toHaveBeenCalledExactlyOnceWith(STAGED);
  });

  it('重启时只清除未提交的快照，当前版本无需再次迁移', async () => {
    const { host, storage } = setup(DESKTOP_SCHEMA_VERSION);
    storage.setItem(RESTORE_PENDING_KEY, JSON.stringify({ version: 1, generation: INTERRUPTED }));
    await expect(prepareNativeUpgrade(host)).resolves.toBeUndefined();
    expect(host.discard).toHaveBeenCalledExactlyOnceWith(INTERRUPTED);
    expect(host.stage).not.toHaveBeenCalled();
    expect(readDataSelection(storage).active).toBe(ACTIVE);
  });

  it('恢复入口确认前不打开或迁移卸载保留的工作区', async () => {
    const { host, storage } = setup();
    storage.setItem(RETAINED_WORKSPACE_KEY, '{"version":1}');
    await expect(prepareNativeUpgrade(host)).resolves.toEqual({ kind: 'native-workspace-retained' });
    expect(host.probe).not.toHaveBeenCalled();
    expect(host.stage).not.toHaveBeenCalled();
    expect(readDataSelection(storage)).toEqual({ active: ACTIVE, previous: null });
    storage.removeItem(RETAINED_WORKSPACE_KEY);
    await expect(prepareNativeUpgrade(host)).resolves.toBeUndefined();
    expect(host.stage).toHaveBeenCalledExactlyOnceWith(ACTIVE, STAGED);
  });

  it('抹掉流程待恢复时不打开旧活动库', async () => {
    const { host, storage } = setup();
    storage.setItem(ERASE_PENDING_KEY, JSON.stringify({ version: 1, generation: STAGED }));
    await expect(prepareNativeUpgrade(host)).resolves.toBeUndefined();
    expect(host.probe).not.toHaveBeenCalled();
    expect(host.stage).not.toHaveBeenCalled();
  });

  it('探测磁盘失败时阻止打开并显示故障', async () => {
    const { host } = setup();
    host.probe.mockRejectedValueOnce('Permission denied');
    await expect(prepareNativeUpgrade(host)).resolves.toEqual({
      kind: 'native-unavailable',
      message: 'Permission denied'
    });
    expect(host.stage).not.toHaveBeenCalled();
  });
});
