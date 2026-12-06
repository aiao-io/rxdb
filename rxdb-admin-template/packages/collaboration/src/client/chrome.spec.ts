import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { WorkspaceSummary } from '../model.js';
import * as chrome from './chrome.js';
import { pageHeader } from './chrome.js';
import type { CollaborationController } from './controller.js';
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
    feedLive: true,
    workspace: null,
    workspaces: [],
    snapshot: null,
    refresh: vi.fn(async () => undefined),
    logout: vi.fn(async () => undefined),
    ...state
  } as unknown as CollaborationController;
  const header = pageHeader(controller);
  const button = (name: string) =>
    [...header.querySelectorAll('button')].find(
      node => node.textContent === name || node.getAttribute('aria-label') === name
    );
  return { controller, header, button };
}

describe('页面顶栏', () => {
  it('还没进团队：只有标题；连接状态在外壳顶栏的同步组里，账号与退出在全局账号菜单里，页头都不重复', () => {
    const { header, button } = setup({ user: alice });
    expect(header.querySelector('h1')?.textContent).toBe('工作台');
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
    // 标作用户内容：停用词走查与英文界面的目录核对都跳过它（ADMIN-US-228 AC#1）
    expect(header.querySelector('[data-user-content]')?.textContent).toBe('同步');
  });
  it('在线成员：每人一项（同一人多个页面合并，优先显示正在查看的位置），标出自己', () => {
    const presence = [
      { userId: 'alice', sessionId: 's1', prId: null, recordId: null, branchId: null },
      { userId: 'bob', sessionId: 's2', prId: null, recordId: null, branchId: null },
      { userId: 'bob', sessionId: 's3', prId: 'p1', recordId: null, branchId: null }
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
  it('外壳移动端判定下页头的在线成员只写人数（ADMIN-US-265 AC#5）', () => {
    const presence = [{ userId: 'alice', sessionId: 's1', prId: null, recordId: null, branchId: null }];
    const controller = { user: alice, online: true, feedLive: true, snapshot: snapshot({ presence }) };
    const header = pageHeader(controller as unknown as CollaborationController, true);
    const menu = header.querySelector<HTMLElement>('details[data-disclosure-key="presence"]')!;
    expect(menu.dataset['compact']).toBe('true');
    expect(menu.querySelector('summary')!.textContent).toBe('1 人在线');
  });
  it('页头不再有「刷新团队状态」按钮：重读元数据走同步按钮旁的「检查更新」（ADMIN-US-230 AC#9）', () => {
    const workspace = { teamId: 'team', appId: 'assets', name: '团队甲' };
    const { header } = setup({ user: alice, snapshot: snapshot(), workspace, workspaces: [workspace] });
    expect(
      [...header.querySelectorAll('button')].map(node => node.getAttribute('aria-label') ?? node.textContent)
    ).toEqual([]);
    expect(header.textContent).not.toMatch(/刷新|拉取最新状态/);
  });
});

describe('成员管理权的判定已并进功能权限表（ADMIN-US-242）', () => {
  it('页头模块不再导出读在线成员列表判定权限的 canManage 与「设置」组清单', () => {
    expect(Object.keys(chrome).sort()).toEqual(['pageHeader']);
  });
});
