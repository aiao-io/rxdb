import { describe, expect, it } from 'vitest';
import { syncDisabledReason, syncReasonCodes, type SyncReasonState } from './sync-reasons.js';

/** 一切都可用的现场：在线、库已打开、授权已知且有编辑权、有 3 条可推送的修改。 */
const ready: SyncReasonState = {
  online: true,
  sessionExpired: false,
  databaseOpen: true,
  grants: 'known',
  canEdit: true,
  role: 'editor',
  schema: 'ok',
  running: null,
  pendingRequest: false,
  diverged: false,
  branchClosed: null,
  pushable: 3
};

/** 九种情形（ADMIN-US-227）与 ADMIN-US-232 的分叉各自的现场（只改一处）。 */
const situations: Record<string, Partial<SyncReasonState>> = {
  'session-expired': { online: false, sessionExpired: true },
  offline: { online: false },
  'grants-unknown': { grants: 'unknown', canEdit: false },
  'no-edit': { canEdit: false, role: 'viewer' },
  'schema-mismatch': { schema: 'app-newer' },
  running: { running: 'pull' },
  'pending-request': { pendingRequest: true },
  diverged: { diverged: true },
  'branch-closed': { branchClosed: 'merged' },
  'nothing-to-push': { pushable: 0 }
};

describe('停用原因表（ADMIN-US-227 AC#4）', () => {
  it('表的次序就是优先级，九个原因码与分叉（ADMIN-US-232）齐全', () => {
    expect(syncReasonCodes).toEqual([
      'session-expired',
      'offline',
      'grants-unknown',
      'no-edit',
      'schema-mismatch',
      'running',
      'pending-request',
      'diverged',
      'branch-closed',
      'nothing-to-push'
    ]);
  });

  it('一切可用时推送与拉取都不停用', () => {
    expect(syncDisabledReason('push', ready)).toBeNull();
    expect(syncDisabledReason('pull', ready)).toBeNull();
  });

  it('十种情形各自让推送停用，原因码对应，文案写明原因与下一步、互不相同', () => {
    const texts = new Set<string>();
    for (const [code, change] of Object.entries(situations)) {
      const reason = syncDisabledReason('push', { ...ready, ...change });
      expect(reason?.code, code).toBe(code);
      expect(reason?.reason, code).not.toBe('');
      expect(reason?.next, code).not.toBe('');
      texts.add(`${reason?.reason}${reason?.next}`);
    }
    expect(texts.size).toBe(10);
  });

  it('拉取只因会话过期、离线、应用较旧与进行中停用；没有可拉取的版本时照样可点', () => {
    const pullable = (change: Partial<SyncReasonState>) => syncDisabledReason('pull', { ...ready, ...change })?.code;
    expect(pullable({ online: false, sessionExpired: true })).toBe('session-expired');
    expect(pullable({ online: false })).toBe('offline');
    expect(pullable({ running: 'push' })).toBe('running');
    expect(pullable({ schema: 'app-older' })).toBe('schema-mismatch');
    for (const change of [
      { schema: 'app-newer' as const },
      { grants: 'unknown' as const, canEdit: false },
      { canEdit: false },
      { pendingRequest: true },
      { diverged: true },
      { branchClosed: 'merged' as const },
      { pushable: 0 }
    ]) {
      expect(pullable(change), JSON.stringify(change)).toBeUndefined();
    }
  });

  it('同时满足多种情形时取优先级最高的一条', () => {
    const all = Object.values(situations).reduce<Partial<SyncReasonState>>(
      (sum, change) => ({ ...sum, ...change }),
      {}
    );
    expect(syncDisabledReason('push', { ...ready, ...all })?.code).toBe('session-expired');
    expect(syncDisabledReason('push', { ...ready, canEdit: false, pushable: 0, pendingRequest: true })?.code).toBe(
      'no-edit'
    );
    expect(syncDisabledReason('push', { ...ready, running: 'push', pushable: 0 })?.code).toBe('running');
  });

  it('授权只在空间库已打开时判定：库没打开时推送按「没有可推送的修改」停用', () => {
    const closed = { ...ready, databaseOpen: false, grants: 'unknown' as const, canEdit: false, pushable: 0 };
    expect(syncDisabledReason('push', closed)?.code).toBe('nothing-to-push');
  });

  it('文案按情形选词：没有编辑权写明角色，进行中写明动作，已合并与已归档各有下一步', () => {
    expect(syncDisabledReason('push', { ...ready, canEdit: false, role: 'reviewer' })?.reason).toContain('审核者');
    expect(syncDisabledReason('push', { ...ready, running: 'push' })?.reason).toContain('推送');
    expect(syncDisabledReason('pull', { ...ready, running: 'pull' })?.reason).toContain('拉取');
    const merged = syncDisabledReason('push', { ...ready, branchClosed: 'merged' });
    const archived = syncDisabledReason('push', { ...ready, branchClosed: 'archived' });
    expect(merged?.next).not.toBe(archived?.next);
    const newer = syncDisabledReason('push', { ...ready, schema: 'app-newer' });
    const older = syncDisabledReason('pull', { ...ready, schema: 'app-older' });
    expect(newer?.next).not.toBe(older?.next);
  });

  it('文案里不出现「同步」（只允许出现在「同步中心」「同步中」「未同步」里）', () => {
    for (const [code, change] of Object.entries(situations)) {
      const reason = syncDisabledReason('push', { ...ready, ...change });
      const text = `${reason?.reason}${reason?.next}`.replace(/同步中心|同步中|未同步/g, '');
      expect(text, code).not.toContain('同步');
    }
  });

  it('空间库还没打开（进入空间、确定位置还在进行）时拉取按进行中停用，写明正在进入空间（ADMIN-US-230）', () => {
    const reason = syncDisabledReason('pull', { ...ready, databaseOpen: false });
    expect(reason).toMatchObject({ code: 'running', reason: '正在进入工作台', next: '结束后可用' });
  });

  it('分叉（ADMIN-US-232）：只停推送，排在结果不确定的请求之后、分支已合并之前；原因与下一步都指向「我的修改」页的需要处理', () => {
    const reason = syncDisabledReason('push', { ...ready, diverged: true });
    expect(reason).toEqual({
      code: 'diverged',
      reason: '此分支已分叉',
      next: '在「我的修改」页的需要处理里另存为新分支，或放弃本机修改并跟上'
    });
    expect(syncDisabledReason('push', { ...ready, diverged: true, pendingRequest: true })?.code).toBe(
      'pending-request'
    );
    expect(syncDisabledReason('push', { ...ready, diverged: true, branchClosed: 'merged' })?.code).toBe('diverged');
    expect(syncDisabledReason('push', { ...ready, pendingRequest: true })?.next).toBe(
      '在「我的修改」页的需要处理里确认结果或重试'
    );
  });
});
