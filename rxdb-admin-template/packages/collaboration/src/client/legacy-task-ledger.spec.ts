import { describe, expect, it, vi } from 'vitest';
import { migrateLegacyTaskLedger } from './legacy-task-ledger.js';
import { TaskLedger } from './task-ledger.js';
import { legacyLedgerKey, legacyTaskEntry, writeLegacyLedger } from './task-ledger.v1.testing.js';
import { memoryStorage } from './team.testing.js';

const context = (taskId: string, userId = 'alice', teamId = 'team') => ({ userId, teamId, appId: 'assets', taskId });
const oldEntry = (id: string, userId = 'alice', teamId = 'team') =>
  legacyTaskEntry(context(id, userId, teamId), { name: id, base: 'base', head: 'head' }, `task/${id}/old`);

describe('旧账本升级（ADMIN-US-274）', () => {
  it('保留所属工作台、原分支与未确认上传，只影响当前身份', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    const upload = { operationId: 'original', expectedHead: 'head', head: 'uploaded-later', createdAt: 17 };
    const mine = { ...oldEntry('mine'), uploads: [upload], forkArchive: { taskId: 'fork', head: 'archived' } };
    writeLegacyLedger(storage, 'alice', [mine, { ...oldEntry('other', 'alice', 'other-team'), locked: true }]);
    const foreign = writeLegacyLedger(storage, 'bob', [oldEntry('private', 'bob')]);

    migrateLegacyTaskLedger(ledger, 'alice');

    expect(ledger.read(mine.context)).toMatchObject({
      name: 'mine',
      nameSource: 'user',
      registered: true,
      base: 'base',
      branchId: 'task/mine/old',
      remoteHead: 'head',
      verifiedAt: 1,
      locked: false,
      legacyCountPending: true,
      uploads: [{ ...upload, register: null }],
      forkArchive: mine.forkArchive
    });
    expect(ledger.read(context('other', 'alice', 'other-team'))).toMatchObject({
      locked: true,
      legacyCountPending: true
    });
    expect(storage.getItem(legacyLedgerKey('alice'))).toBeNull();
    expect(storage.getItem(legacyLedgerKey('bob'))).toBe(foreign);
    expect(ledger.list('bob')).toEqual([]);
  });

  it('按工作台汇总旧验证时间和锁定状态', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    writeLegacyLedger(storage, 'alice', [
      { ...oldEntry('first'), verifiedAt: 20 },
      { ...oldEntry('second'), locked: true, verifiedAt: 10 },
      { ...oldEntry('locked', 'alice', 'other'), locked: true, verifiedAt: 30 }
    ]);
    migrateLegacyTaskLedger(ledger, 'alice');
    expect(ledger.read(context('second'))).toMatchObject({ locked: false, verifiedAt: 20 });
    expect(ledger.read(context('locked', 'alice', 'other'))).toMatchObject({ locked: true, verifiedAt: 30 });
  });

  it('写到一半失败后可以继续，晚到的旧页账本只补新的分支', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    const first = oldEntry('first');
    const second = oldEntry('second');
    const old = writeLegacyLedger(storage, 'alice', [first, second]);
    const original = ledger.write.bind(ledger);
    const write = vi.spyOn(ledger, 'write');
    write.mockImplementation((scope, callback) => {
      if (scope.taskId === 'second') throw new Error('模拟关闭页面');
      return original(scope, callback);
    });
    expect(() => migrateLegacyTaskLedger(ledger, 'alice')).toThrow('模拟关闭页面');
    expect(storage.getItem(legacyLedgerKey('alice'))).toBe(old);
    write.mockRestore();

    ledger.write(first.context, current => ({ ...current!, name: '新版名称', unpushed: 42 }));
    migrateLegacyTaskLedger(ledger, 'alice');
    writeLegacyLedger(storage, 'alice', [first, second, oldEntry('third')]);
    migrateLegacyTaskLedger(ledger, 'alice');
    expect(ledger.list('alice').map(entry => entry.context.taskId)).toEqual(['first', 'second', 'third']);
    expect(ledger.read(first.context)).toMatchObject({ name: '新版名称', unpushed: 42 });
    expect(storage.getItem(legacyLedgerKey('alice'))).toBeNull();
  });

  it('旧账本混入其他身份时保留原文和损坏副本', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    const old = writeLegacyLedger(storage, 'alice', [oldEntry('mine'), oldEntry('private', 'bob')]);
    migrateLegacyTaskLedger(ledger, 'alice');
    migrateLegacyTaskLedger(ledger, 'alice');
    expect(storage.getItem(legacyLedgerKey('alice'))).toBe(old);
    const damaged = [...storage.keys()].filter(key => key.startsWith(`${legacyLedgerKey('alice')}:damaged:`));
    expect(damaged.map(key => storage.getItem(key))).toEqual([old]);
    expect(ledger.list('alice')).toEqual([]);
    expect(ledger.list('bob')).toEqual([]);
  });
});
