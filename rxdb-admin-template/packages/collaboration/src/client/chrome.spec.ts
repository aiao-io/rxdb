import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WorkspaceSummary } from '../model.js';
import { canManage, pageHeader, type HeaderActions } from './chrome.js';
import type { CollaborationController } from './controller.js';
import type { Perform } from './elements.js';
import { useTranslation } from './translate.js';

beforeEach(() => {
  const window = new Window();
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('KeyboardEvent', window.KeyboardEvent);
});
afterEach(() => {
  useTranslation(undefined);
  vi.unstubAllGlobals();
});
const alice = { id: 'alice', email: 'alice@example.test', verified: true };
function snapshot(overrides: Partial<WorkspaceSummary> = {}): WorkspaceSummary {
  return {
    teamId: 'team',
    appId: 'assets',
    name: '团队甲',
    members: [
      {
        id: 'alice',
        email: 'alice@example.test',
        permissions: ['read', 'edit', 'manage'],
        generation: 1,
        active: true
      },
      { id: 'bob', email: 'bob@example.test', permissions: ['read', 'review'], generation: 1, active: true }
    ],
    prs: [
      { id: 'p1', title: 'Rename', status: 'review' },
      { id: 'p2', title: 'Draft', status: 'draft' },
      { id: 'p3', title: 'Done', status: 'merged' }
    ],
    presence: [],
    unread: 2,
    ...overrides
  } as unknown as WorkspaceSummary;
}
function setup(state: Partial<CollaborationController> = {}) {
  const controller = {
    user: null,
    online: true,
    workspace: null,
    workspaces: [],
    snapshot: null,
    refresh: vi.fn(async () => undefined),
    logout: vi.fn(async () => undefined),
    ...state
  } as unknown as CollaborationController;
  const perform: Perform = async work => {
    await work();
  };
  const actions: HeaderActions = { perform };
  const header = pageHeader(controller, actions);
  const button = (name: string) =>
    [...header.querySelectorAll('button')].find(
      node => node.textContent === name || node.getAttribute('aria-label') === name
    );
  return { controller, actions, header, button };
}

describe('页面顶栏', () => {
  it('还没进团队：只有标题；连接状态在外壳顶栏的同步组里，账号与退出在全局账号菜单里，页头都不重复', () => {
    const { header, button } = setup({ user: alice });
    expect(header.querySelector('h1')?.textContent).toBe('团队空间');
    expect(header.querySelector('[role="status"]')).toBeNull();
    expect(header.querySelector('a')).toBeNull();
    expect(header.querySelector('[data-testid="team-switcher"]')).toBeNull();
    expect(header.querySelector('[data-testid="presence"]')).toBeNull();
    expect(button('退出账号')).toBeUndefined();
    expect(header.textContent).not.toContain('alice@example.test');
  });
  it('离线时页头同样不显示连接状态（只在顶栏同步组显示一处，ADMIN-US-227）', () => {
    const { header } = setup({ online: false });
    expect(header.querySelector('[role="status"]')).toBeNull();
    expect(header.textContent).not.toContain('离线');
  });
  it('进入空间后：标题旁是当前空间名（换空间在外壳的空间切换器里，ADMIN-US-237），空间名是用户数据、不翻译', () => {
    useTranslation(key => `<${key.replace('collaboration.', '')}>`);
    const workspace = { teamId: 'team', appId: 'assets', name: '同步' };
    const { header } = setup({ user: alice, snapshot: snapshot({ name: '同步' }), workspace, workspaces: [workspace] });
    expect(header.querySelector('[data-testid="team-switcher"]')).toBeNull();
    expect(header.textContent).toContain('/同步');
  });
  it('在线成员：每人一项（同一人多个页面合并，优先显示正在查看的位置），标出自己', () => {
    const presence = [
      { userId: 'alice', sessionId: 's1', prId: null, recordId: null },
      { userId: 'bob', sessionId: 's2', prId: null, recordId: null },
      { userId: 'bob', sessionId: 's3', prId: 'p1', recordId: null }
    ];
    const { header } = setup({ user: alice, snapshot: snapshot({ presence }), workspace: null, workspaces: [] });
    const summary = header.querySelector('details[data-disclosure-key="presence"] summary')!;
    expect(summary.textContent).toContain('2 人在线');
    const items = [...header.querySelectorAll<HTMLElement>('[data-testid="presence"] li')];
    expect(items.map(item => item.dataset['userId'])).toEqual(['alice', 'bob']);
    expect(items[0].textContent).toContain('alice@example.test（你）');
    expect(items[0].textContent).toContain('在线');
    expect(items[1].textContent).toContain('正在查看变更请求：Rename');
  });
  it('刷新团队状态只在进入团队且在线时提供', async () => {
    const workspace = { teamId: 'team', appId: 'assets', name: '团队甲' };
    const online = setup({ user: alice, snapshot: snapshot(), workspace, workspaces: [workspace] });
    online.button('拉取最新状态')!.click();
    await vi.waitFor(() => expect(online.controller.refresh).toHaveBeenCalledTimes(1));
    expect(
      setup({ user: alice, snapshot: snapshot(), workspace, online: false }).button('拉取最新状态')
    ).toBeUndefined();
    expect(setup({ user: alice, workspace }).button('拉取最新状态')).toBeUndefined();
  });
});

describe('成员管理权', () => {
  it('持有 manage 才算成员管理者（成员页的菜单与回跳按它判定）', () => {
    const controller = (members = snapshot().members) =>
      ({ user: alice, snapshot: snapshot({ members }) }) as unknown as CollaborationController;
    expect(canManage(controller())).toBe(true);
    expect(canManage(controller([{ ...snapshot().members[0], permissions: ['read'] }]))).toBe(false);
  });
});
