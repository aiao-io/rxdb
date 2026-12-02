import { describe, expect, it } from 'vitest';
import { receiptRetentionMs } from '../model.js';
import { autoRetryWindowMs, contextKey, retryWindowPassed, TaskLedger, type TaskEntry } from './task-ledger.js';
import { memoryStorage } from './team.testing.js';

const context = (taskId: string, userId = 'alice', teamId = 'team') => ({ userId, teamId, appId: 'app', taskId });
const entry = (taskId: string, userId = 'alice', teamId = 'team', createdAt = 1): TaskEntry => ({
  context: context(taskId, userId, teamId),
  name: `Task ${taskId}`,
  nameSource: 'user',
  base: 'root',
  branchId: `task/${taskId}/1`,
  remoteHead: 'root',
  registered: true,
  createdAt,
  unpushed: 0,
  behind: 0,
  uploads: [],
  locked: false,
  verifiedAt: 1
});
const keyOf = (taskId: string, userId = 'alice', teamId = 'team') =>
  `admin-collaboration-branch-v1:${JSON.stringify([userId, teamId, 'app', taskId])}`;

describe('本机分支记录：只记同步与解锁需要的元数据，记录本身在团队库里（ADMIN-US-249 按条目分键）', () => {
  it('每条分支一个存储键（格式版本、用户、空间与分支的云端标识），跨用户的条目互不可见；列出时按建分支时间', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    ledger.write(context('b', 'alice', 'other'), () => entry('b', 'alice', 'other', 2));
    ledger.write(context('a'), () => entry('a', 'alice', 'team', 1));
    ledger.write(context('c', 'bob'), () => entry('c', 'bob'));
    expect(ledger.read(context('a'))?.name).toBe('Task a');
    expect(ledger.read(context('a', 'alice', 'other'))).toBeUndefined();
    expect(ledger.list('alice').map(item => item.context.taskId)).toEqual(['a', 'b']);
    expect(ledger.list('bob').map(item => item.context.taskId)).toEqual(['c']);
    expect(contextKey(context('a'))).toBe(JSON.stringify(['alice', 'team', 'app', 'a']));
    expect([...storage.keys()].sort()).toEqual([keyOf('a'), keyOf('b', 'alice', 'other'), keyOf('c', 'bob')].sort());
  });

  it('改写只碰这一条的键：两个账本实例交错改写不同分支时不会盖掉对方（两个标签页）', () => {
    const storage = memoryStorage();
    const first = new TaskLedger(storage);
    const second = new TaskLedger(storage);
    first.write(context('a'), () => entry('a'));
    second.write(context('b'), () => entry('b'));
    first.write(context('a'), current => ({ ...current!, name: '甲' }));
    second.write(context('b'), current => ({ ...current!, name: '乙' }));
    expect(
      first
        .list('alice')
        .map(item => item.name)
        .sort()
    ).toEqual(['乙', '甲']);
  });

  it('改写时交给回调当前条目（没有时为 undefined），回调交回的上下文必须与键一致，返回的是副本', () => {
    const ledger = new TaskLedger(memoryStorage());
    const created = ledger.write(context('a'), current => {
      expect(current).toBeUndefined();
      return entry('a');
    });
    created.name = '外部改动不回写';
    const renamed = ledger.write(context('a'), current => ({ ...current!, name: '改名' }));
    expect(renamed.name).toBe('改名');
    expect(ledger.read(context('a'))?.name).toBe('改名');
    expect(() => ledger.write(context('a'), () => entry('other'))).toThrow('本地上下文不匹配');
    expect(ledger.read(context('a'))?.name).toBe('改名');
  });

  it('删除一条只删它自己的键', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    ledger.write(context('a'), () => entry('a'));
    ledger.write(context('b'), () => entry('b'));
    ledger.remove(context('a'));
    expect(ledger.list('alice').map(item => item.context.taskId)).toEqual(['b']);
    expect([...storage.keys()]).toEqual([keyOf('b')]);
  });

  it('跨实例持久：同一份存储上新建的账本读得到之前写下的条目（刷新页面、另开标签页）', () => {
    const storage = memoryStorage();
    new TaskLedger(storage).write(context('a'), () => entry('a'));
    expect(new TaskLedger(storage).read(context('a'))).toEqual(entry('a'));
  });

  it('锁定只锁当前用户的全部条目，不删除；其他用户的条目不受影响', () => {
    const ledger = new TaskLedger(memoryStorage());
    ledger.write(context('a'), () => entry('a'));
    ledger.write(context('b'), () => entry('b'));
    ledger.write(context('c', 'bob'), () => entry('c', 'bob'));
    ledger.lock('alice');
    expect(ledger.list('alice').map(item => item.locked)).toEqual([true, true]);
    expect(ledger.list('bob').map(item => item.locked)).toEqual([false]);
  });

  it('存储里的一条损坏（不是 JSON、不是对象）时按没有这条处理：离线冷启动与退出不再报错，下一次写入覆盖坏值', () => {
    for (const broken of ['[{"context"', '[1]', 'null', '"text"']) {
      const storage = memoryStorage();
      storage.setItem(keyOf('a'), broken);
      const ledger = new TaskLedger(storage);
      expect(ledger.list('alice'), broken).toEqual([]);
      expect(ledger.read(context('a')), broken).toBeUndefined();
      expect(() => ledger.lock('alice'), broken).not.toThrow();
      ledger.write(context('a'), () => entry('a'));
      expect(ledger.list('alice'), broken).toEqual([entry('a')]);
    }
  });

  it('升级前的旧账本（每个用户一个键）不转换、不读（ADMIN-US-251）', () => {
    const storage = memoryStorage();
    storage.setItem('admin-collaboration-tasks-v1:alice', JSON.stringify([entry('old')]));
    expect(new TaskLedger(storage).list('alice')).toEqual([]);
  });
});

describe('身份进入过的工作台（ADMIN-US-237，C12「一个工作台」）', () => {
  it('按身份记下，跨实例可读；别的身份读不到；损坏的值按没有处理', () => {
    const storage = memoryStorage();
    const ledger = new TaskLedger(storage);
    expect(ledger.workbench('alice')).toBeNull();
    ledger.rememberWorkbench('alice', { teamId: 'team', appId: 'app', name: '资产工作台' });
    expect(new TaskLedger(storage).workbench('alice')).toEqual({ teamId: 'team', appId: 'app', name: '资产工作台' });
    expect(ledger.workbench('bob')).toBeNull();
    for (const broken of ['{', '[]', '"x"', JSON.stringify({ teamId: 'team' })]) {
      storage.setItem(`admin-collaboration-workbench-v1:${JSON.stringify(['carol'])}`, broken);
      expect(ledger.workbench('carol'), broken).toBeNull();
    }
  });

  it('不与分支条目共用键：列出分支时看不到它', () => {
    const ledger = new TaskLedger(memoryStorage());
    ledger.rememberWorkbench('alice', { teamId: 'team', appId: 'app', name: '资产工作台' });
    expect(ledger.list('alice')).toEqual([]);
  });
});

describe('自动重试期限：比服务端回执保留期早一天', () => {
  it('期限内可以自动重试，到期或没有有效时间时不再自动重试', () => {
    expect(autoRetryWindowMs).toBe(receiptRetentionMs - 86_400_000);
    const now = 1_000_000_000_000;
    expect(retryWindowPassed(now - autoRetryWindowMs + 1, now)).toBe(false);
    expect(retryWindowPassed(now - autoRetryWindowMs, now)).toBe(true);
    expect(retryWindowPassed(undefined, now)).toBe(true);
    expect(retryWindowPassed(Number.NaN, now)).toBe(true);
  });
});
