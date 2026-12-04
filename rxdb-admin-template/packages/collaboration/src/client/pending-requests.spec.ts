import { describe, expect, it } from 'vitest';
import {
  blocksCommand,
  commandName,
  declareUnrecorded,
  operationIdOf,
  pendingRecord,
  recordsPending,
  uncertainItem,
  type PendingRequest
} from './pending-requests.js';
import { autoRetryWindowMs } from './task-ledger.js';

const now = Date.UTC(2026, 11, 2, 9, 0);
const request = (overrides: Partial<PendingRequest> = {}): PendingRequest => ({
  operationId: 'op-1',
  type: 'upload',
  branchId: 'branch-a',
  branchName: '甲',
  createdAt: now - 1000,
  command: null,
  range: { expectedHead: 'h0', head: 'h2' },
  code: 'unavailable',
  missing: false,
  ...overrides
});

describe('待确认请求（ADMIN-US-232）', () => {
  it('只拦同一条分支、两边都是推送、另存、放弃并跟上或合并的命令；不带分支的记录什么都不拦（AC#4）', () => {
    const push = request();
    expect(blocksCommand(push, 'upload', 'branch-a')).toBe(true);
    expect(blocksCommand(push, 'merge', 'branch-a')).toBe(true);
    expect(blocksCommand(push, 'fork', 'branch-a')).toBe(true);
    expect(blocksCommand(push, 'discard-follow', 'branch-a')).toBe(true);
    expect(blocksCommand(push, 'upload', 'branch-b')).toBe(false);
    expect(blocksCommand(push, 'thread', 'branch-a')).toBe(false);
    expect(blocksCommand(push, 'review', null)).toBe(false);
    const comment = request({ type: 'thread', branchId: null, command: { type: 'thread' }, range: null });
    expect(blocksCommand(comment, 'upload', 'branch-a')).toBe(false);
    expect(blocksCommand(comment, 'thread', null)).toBe(false);
  });

  it('期限内的条目：说明还没收到结果，动作是确认结果与重试；带分支的推送拦同分支命令，评论不拦；技术详情有错误码、幂等键与版本标识', () => {
    const item = uncertainItem(request(), now);
    expect(item).toMatchObject({
      id: 'uncertain:op-1',
      kind: 'uncertain',
      branchId: 'branch-a',
      branchName: '甲',
      createdAt: now - 1000,
      terms: { v0: '推送' },
      blocks: true,
      relatesTo: null
    });
    expect(item.reason).toBe('{v0}还没收到结果：可能已生效，也可能没有送到。确认结果，或按原请求重试');
    expect(item.actions.map(action => action.id)).toEqual(['confirm', 'retry']);
    expect(item.details).toEqual([
      { label: '错误码', value: 'unavailable' },
      { label: '幂等键', value: 'op-1' },
      { label: '版本标识', value: 'h2' }
    ]);
    expect(operationIdOf(item)).toBe('op-1');
    const comment = uncertainItem(request({ type: 'thread', branchId: null, branchName: null, range: null }), now);
    expect(comment.blocks).toBe(false);
    expect(comment.details.map(detail => detail.label)).toEqual(['错误码', '幂等键']);
  });

  it('确认过、服务端没有收到时写明这一点，条目保留（AC#12）', () => {
    expect(uncertainItem(request({ missing: true }), now).reason).toBe('服务端没有收到这次{v0}：可以按原请求重试');
  });

  it('首次发出超过自动重试期限：动作改为重新发送与放弃，不自动重发；推送写明版本仍留在此设备，评论写明可能重复生效（AC#13）', () => {
    const old = now - autoRetryWindowMs;
    const push = uncertainItem(request({ createdAt: old }), now);
    expect(push.actions.map(action => action.id)).toEqual(['resend', 'abandon']);
    expect(push.reason).toContain('版本仍留在此设备');
    const comment = uncertainItem(request({ type: 'thread', branchId: null, createdAt: old, range: null }), now);
    expect(comment.reason).toContain('重新发送可能重复生效');
  });

  it('记下的记录：带版本的命令不存版本内容，只存其余字段与版本范围；其余命令存请求体（不含幂等键）', () => {
    const fork = pendingRecord(
      {
        type: 'fork',
        operationId: 'op-fork',
        id: 'new-branch',
        name: '保留本机',
        taskId: 'branch-a',
        expectedHead: 'h0',
        commits: [{ commitId: 'h1' }, { commitId: 'h2' }]
      } as never,
      { id: 'branch-a', name: '甲' },
      now,
      'uncertain'
    );
    expect(fork).toEqual({
      operationId: 'op-fork',
      type: 'fork',
      branchId: 'branch-a',
      branchName: '甲',
      createdAt: now,
      command: { type: 'fork', id: 'new-branch', name: '保留本机', taskId: 'branch-a', expectedHead: 'h0' },
      range: { expectedHead: 'h0', head: 'h2' },
      code: 'uncertain',
      missing: false
    });
    const comment = pendingRecord(
      { type: 'thread', operationId: 'op-c', prId: 'pr-1', body: '看一下' } as never,
      { id: null, name: null },
      now,
      'network'
    );
    expect(comment.command).toEqual({ type: 'thread', prId: 'pr-1', body: '看一下' });
    expect(comment.range).toBeNull();
    expect(comment.command).not.toHaveProperty('operationId');
    expect(fork.command).not.toHaveProperty('commits');
  });

  it('声明为不落盘的命令类型（请求体带明文令牌）不写记录；命令的说法有兜底的统称', () => {
    declareUnrecorded('fixture-token-command');
    expect(recordsPending('fixture-token-command')).toBe(false);
    expect(recordsPending('thread')).toBe(true);
    expect(commandName('merge')).toBe('合并');
    expect(commandName('something-new')).toBe('云端操作');
  });

  it('送审（ADMIN-US-262 AC#2）：会拦同分支命令——结果待确认的送审拦下这条分支的推送与再次送审，结果待确认的推送同样拦下送审；不带版本，记下请求体以便按原请求重试', () => {
    const submit = request({
      type: 'submit',
      command: { type: 'submit', id: 'cr-1', taskId: 'branch-a', expectedSource: 'h2' },
      range: null
    });
    expect(blocksCommand(submit, 'upload', 'branch-a')).toBe(true);
    expect(blocksCommand(submit, 'submit', 'branch-a')).toBe(true);
    expect(blocksCommand(submit, 'upload', 'branch-b')).toBe(false);
    expect(blocksCommand(request(), 'submit', 'branch-a')).toBe(true);
    expect(uncertainItem(submit, now)).toMatchObject({ blocks: true, branchId: 'branch-a', terms: { v0: '送审' } });
    expect(commandName('submit')).toBe('送审');
    const record = pendingRecord(
      { type: 'submit', operationId: 'op-9', id: 'cr-1', taskId: 'branch-a', expectedSource: 'h2' } as never,
      { id: 'branch-a', name: '甲' },
      now,
      'unavailable'
    );
    expect(record).toMatchObject({
      type: 'submit',
      branchId: 'branch-a',
      command: { type: 'submit', id: 'cr-1', taskId: 'branch-a', expectedSource: 'h2' },
      range: null
    });
  });

  it('合并到主干（ADMIN-US-262 步骤四，AC#12）：会拦同分支命令——结果待确认的一键合并拦下这条分支的推送、送审与再次合并，结果待确认的推送同样拦下它；不带版本，记下请求体以便按原请求重试', () => {
    const merging = request({
      type: 'merge_branch',
      command: { type: 'merge_branch', taskId: 'branch-a', title: '调价', description: '', expectedSource: 'h2' },
      range: null
    });
    expect(blocksCommand(merging, 'upload', 'branch-a')).toBe(true);
    expect(blocksCommand(merging, 'submit', 'branch-a')).toBe(true);
    expect(blocksCommand(merging, 'merge_branch', 'branch-a')).toBe(true);
    expect(blocksCommand(merging, 'upload', 'branch-b')).toBe(false);
    expect(blocksCommand(request(), 'merge_branch', 'branch-a')).toBe(true);
    expect(uncertainItem(merging, now)).toMatchObject({
      blocks: true,
      branchId: 'branch-a',
      terms: { v0: '合并到主干' }
    });
    expect(commandName('merge_branch')).toBe('合并到主干');
  });

  it('更新分支（ADMIN-US-256）：接替登记会拦同分支命令——结果待确认的接替登记拦下这条分支的推送、再次更新、另存、放弃并跟上与合并；推送或另存待确认时本机的更新分支也被拦下', () => {
    const succeeding = request({ type: 'succeed', range: { expectedHead: 'b1', head: 'h1' } });
    for (const type of ['upload', 'succeed', 'update', 'fork', 'discard-follow', 'merge', 'submit', 'merge_branch'])
      expect(blocksCommand(succeeding, type, 'branch-a')).toBe(true);
    expect(blocksCommand(succeeding, 'upload', 'branch-b')).toBe(false);
    expect(blocksCommand(request(), 'update', 'branch-a')).toBe(true);
    expect(blocksCommand(request({ type: 'fork' }), 'update', 'branch-a')).toBe(true);
    expect(blocksCommand(request({ type: 'thread', branchId: null }), 'update', 'branch-a')).toBe(false);
    expect(uncertainItem(succeeding, now)).toMatchObject({ blocks: true, terms: { v0: '更新分支' } });
    expect(commandName('succeed')).toBe('更新分支');
  });

  it('更新分支（ADMIN-US-256）反方向：同一条分支上待确认的推送、另存、合并、送审、一键合并与接替登记拦下新的接替登记与本机的更新分支；其他分支、不会拦同分支命令的记录不拦', () => {
    for (const type of ['upload', 'fork', 'merge', 'submit', 'merge_branch', 'succeed']) {
      const pending = request({ type });
      for (const next of ['succeed', 'update']) {
        expect(blocksCommand(pending, next, 'branch-a')).toBe(true);
        expect(blocksCommand(pending, next, 'branch-b')).toBe(false);
      }
    }
    expect(blocksCommand(request({ type: 'review', range: null }), 'succeed', 'branch-a')).toBe(false);
    expect(blocksCommand(request({ type: 'thread', branchId: null, range: null }), 'update', 'branch-a')).toBe(false);
  });

  it('搬到更新后的分支（ADMIN-US-256 步骤三）只作为被拦的一方：同一条分支上待确认的推送、另存、合并、送审、一键合并与接替登记拦下它；别的分支、不会拦同分支命令的记录不拦', () => {
    for (const type of ['upload', 'fork', 'merge', 'submit', 'merge_branch', 'succeed']) {
      expect(blocksCommand(request({ type }), 'move-successor', 'branch-a')).toBe(true);
      expect(blocksCommand(request({ type }), 'move-successor', 'branch-b')).toBe(false);
    }
    expect(blocksCommand(request({ type: 'review', range: null }), 'move-successor', 'branch-a')).toBe(false);
  });

  it('接替登记的待确认记录只存幂等键、新分支标识与版本范围：不存版本内容，版本范围从新起点到重放存成的版本；重放为空时没有版本范围', () => {
    const commits = [{ commitId: 'h1' }];
    const sent = {
      type: 'succeed',
      operationId: 'op-9',
      id: 'new',
      taskId: 'branch-a',
      expectedHead: 'h0',
      base: 'b1'
    };
    expect(pendingRecord({ ...sent, commits } as never, { id: 'branch-a', name: '调价' }, 7, 'network')).toEqual({
      operationId: 'op-9',
      type: 'succeed',
      branchId: 'branch-a',
      branchName: '调价',
      createdAt: 7,
      command: { type: 'succeed', id: 'new', taskId: 'branch-a', expectedHead: 'h0', base: 'b1' },
      range: { expectedHead: 'b1', head: 'h1' },
      code: 'network',
      missing: false
    });
    expect(
      pendingRecord({ ...sent, commits: [] } as never, { id: 'branch-a', name: '调价' }, 7, 'network').range
    ).toBeNull();
  });
});
