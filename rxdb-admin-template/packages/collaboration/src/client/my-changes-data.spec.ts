import type { CommitExchangeRecord } from '@aiao/rxdb-plugin-working-tree/exchange';
import { describe, expect, it, vi } from 'vitest';
import type { CommitSummary } from '../model.js';
import {
  branchReviewing,
  incomingPageSize,
  readIncoming,
  readIncomingMore,
  readPendingChanges,
  type MyChangesSource
} from './my-changes-data.js';
import { MemoryTeamDatabase } from './team.testing.js';
import { testPointsKey } from './test-points.js';

type Unit = CommitExchangeRecord['units'][number];
const unit = (entityId: string, operation: Unit['operation'] = 'update'): Unit =>
  ({
    unitId: crypto.randomUUID(),
    transactionId: null,
    namespace: 'assets',
    entity: 'Asset',
    entityId,
    operation,
    origin: 'local',
    patch: operation === 'delete' ? null : { name: `${entityId} 新` },
    inversePatch: operation === 'insert' ? null : { name: `${entityId} 旧` }
  }) as Unit;
const summary = (id: string, kind: CommitSummary['kind'] = 'merge'): CommitSummary => ({
  id,
  parentIds: [],
  kind,
  authorId: 'u2',
  message: `Merge ${id}`,
  createdAt: '2026-12-01T09:00:00.000Z'
});

/** 读取用到的控制器成员的替身。 */
function source(overrides: Partial<Record<keyof MyChangesSource, unknown>> = {}) {
  const database = new MemoryTeamDatabase({ userId: 'u1', teamId: 't1', appId: 'assets' });
  const history = vi.fn(async (_workspace: unknown, range: { head: string }) => ({
    commits: [summary(`${range.head}-1`)],
    nextBefore: null as string | null
  }));
  const value = {
    online: true,
    user: { id: 'u1', email: 'u1@example.com' },
    workspace: { teamId: 't1', appId: 'assets', name: '工作台' },
    task: { context: { taskId: 'task-1' }, remoteHead: 'remote-head', unpushed: 0 },
    snapshot: { head: 'main-head', tasks: [{ id: 'task-1', head: 'remote-head' }], members: [] },
    reader: { history },
    teamDatabase: () => database,
    localMainHead: () => 'local-main',
    ...overrides
  };
  return { database, history, value: value as unknown as MyChangesSource };
}

describe('修改页签的清单（ADMIN-US-231）', () => {
  it('没有打开着的分支时为 null', async () => {
    await expect(readPendingChanges(source({ task: null }).value)).resolves.toBeNull();
  });

  it('版本里的变更在前、工作树条目在后折成一条记录一行；放弃会丢的只算工作树；未完成上传的版本写明记录数与改过的记录（AC#4、AC#15）', async () => {
    const { database, value } = source({
      task: { context: { taskId: 'task-1' }, remoteHead: 'remote-head', unpushed: 1 }
    });
    database.branches.get('main')!.entries.push(unit('a'), unit('c', 'insert'));
    vi.spyOn(database.tree, 'exportCommits').mockResolvedValue({
      headCommitId: 'v1',
      commits: [
        {
          commitId: 'v1',
          message: '上一版',
          createdAt: new Date('2026-12-02T07:30:00.000Z'),
          units: [unit('a'), unit('b')]
        } as unknown as CommitExchangeRecord
      ]
    });
    const data = (await readPendingChanges(value))!;
    expect(data.rows.map(row => row.recordId)).toEqual(['a', 'b', 'c']);
    expect(data.worktree.map(row => row.recordId)).toEqual(['a', 'c']);
    expect(data.captured.entryCount).toBe(2);
    expect(data.unfinished).toEqual([
      { id: 'v1', message: '上一版', createdAt: Date.parse('2026-12-02T07:30:00.000Z'), records: 2 }
    ]);
    expect([...data.inUnfinished]).toEqual(['assets:Asset:a', 'assets:Asset:b']);
  });

  it('修改超过单个版本的上限时带上平台规划的批数（页面推送框写明将分几批，ADMIN-US-229 AC#7）；没有修改或单条修改拆不开时没有批数', async () => {
    const limits = { changes: 2, bytes: 4 * 1024 * 1024 };
    Object.assign(globalThis, { [testPointsKey]: { 'push-max-changes': limits.changes } });
    try {
      const { database, value } = source();
      database.branches.get('main')!.entries.push(unit('a'), unit('b'), unit('c'));
      const diff = database.tree.diff.bind(database.tree);
      const plan = vi.spyOn(database.tree, 'diff').mockImplementation(async options => ({
        ...(await diff()),
        ...(options?.commitLimit ? { commitBatchCount: 2 } : {})
      }));
      const data = (await readPendingChanges(value))!;
      expect(plan).toHaveBeenCalledWith({ commitLimit: { maxEntries: 2, maxBytes: limits.bytes - 4096 } });
      expect(data.batches).toBe(2);
      // 没有修改：不问平台怎么拆
      expect((await readPendingChanges(source().value))!.batches).toBeUndefined();
      // 单条修改本身就超过字节上限：拆不开，推送时在存版本之前被拦下并写明原因，这里不问平台
      Object.assign(globalThis, { [testPointsKey]: { 'push-max-bytes': 4096 + 10 } });
      plan.mockClear();
      expect((await readPendingChanges(value))!.batches).toBeUndefined();
      expect(plan).not.toHaveBeenCalledWith(expect.objectContaining({ commitLimit: expect.anything() }));
    } finally {
      Reflect.deleteProperty(globalThis, testPointsKey);
    }
  });
});

describe('分支有没有审核中的变更请求（ADMIN-US-262 AC#5）', () => {
  const withPrs = (prs: { taskId: string; status: string }[], task: object | null = source().value.task) =>
    ({ task, snapshot: { head: 'h', tasks: [], members: [], prs } }) as unknown as Pick<
      MyChangesSource,
      'task' | 'snapshot'
    >;

  it('只算当前分支上审核中的：别的分支上的、已合并或已关闭的、没有分支或没有团队页时都不算', () => {
    expect(branchReviewing(withPrs([{ taskId: 'task-1', status: 'review' }]))).toBe(true);
    expect(branchReviewing(withPrs([{ taskId: 'task-2', status: 'review' }]))).toBe(false);
    expect(branchReviewing(withPrs([{ taskId: 'task-1', status: 'merged' }]))).toBe(false);
    expect(branchReviewing(withPrs([{ taskId: 'task-1', status: 'closed' }]))).toBe(false);
    expect(branchReviewing(withPrs([{ taskId: 'task-1', status: 'review' }], null))).toBe(false);
    expect(branchReviewing({ task: source().value.task, snapshot: null })).toBe(false);
  });
});

describe('历史页签的待拉取（ADMIN-US-231 AC#5、AC#6）', () => {
  it('主干头与本机主干头不同时读主干一组；当前分支的云端头与本机记录相同时没有分支一组', async () => {
    const { value, history } = source();
    const data = (await readIncoming(value))!;
    expect(data.groups.map(group => [group.kind, group.versions.map(version => version.id)])).toEqual([
      ['main', ['main-head-1']]
    ]);
    expect(history).toHaveBeenCalledWith(
      expect.anything(),
      { head: 'main-head', until: 'local-main' },
      { limit: incomingPageSize }
    );
    // 合并版本经 versionLabel()：去掉服务端的英文前缀
    expect(data.groups[0].versions[0].label.text).toBe('合并：main-head-1');
  });

  it('当前分支在云端多了版本：另读一组，范围从云端头到本机记下的头；没记下本机主干头时为 null', async () => {
    const { value } = source({
      snapshot: { head: 'main-head', tasks: [{ id: 'task-1', head: 'remote-new' }], members: [] },
      localMainHead: () => 'main-head'
    });
    const data = (await readIncoming(value))!;
    expect(data.groups.map(group => [group.kind, group.range])).toEqual([
      ['branch', { head: 'remote-new', until: 'remote-head' }]
    ]);
    await expect(readIncoming(source({ localMainHead: () => null }).value)).resolves.toBeNull();
  });

  it('离线时不发请求：交回同一个控制器上一次在线读到的结果，从没读到过时为 null（AC#6）', async () => {
    const { value, history } = source();
    const online = await readIncoming(value);
    const offline = Object.assign(value, { online: false });
    history.mockClear();
    await expect(readIncoming(offline)).resolves.toBe(online);
    expect(history).not.toHaveBeenCalled();
    await expect(readIncoming(source({ online: false }).value)).resolves.toBeNull();
  });

  it('「继续载入」接着游标往前读一页；读完的组原样交回（AC#7）', async () => {
    const { value, history } = source();
    const group = {
      kind: 'main' as const,
      versions: [],
      range: { head: 'main-head', until: 'local-main' },
      before: 'm99'
    };
    history.mockResolvedValueOnce({ commits: [summary('m100')], nextBefore: null });
    const next = await readIncomingMore(value, group);
    expect(history).toHaveBeenLastCalledWith(expect.anything(), group.range, {
      before: 'm99',
      limit: incomingPageSize
    });
    expect(next.versions.map(version => version.id)).toEqual(['m100']);
    expect(next.before).toBeNull();
    await expect(readIncomingMore(value, next)).resolves.toBe(next);
  });
});
