import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollaborationError, type WorkspaceSummary } from '../model.js';
import type { CollaborationController } from './controller.js';
import { element, type Perform } from './elements.js';
import { invitationsView } from './invitations-view.js';
import { inviteView } from './invite-view.js';
import { membersView } from './members-view.js';
import { protectionView } from './protection-view.js';

beforeEach(() => {
  const window = new Window({ url: 'https://app.example/collaboration' });
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('location', window.location);
  vi.stubGlobal('Event', window.Event);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const day = 86_400_000;
/** 吞掉失败的执行入口：用于断言命令被拒之后的界面状态（真实的 perform 会把错误显示为提示）。 */
const ignoreFailure: Perform = async work => {
  await work().catch(() => undefined);
};
const strict: Perform = async work => {
  await work();
};
function setup(perform: Perform = strict) {
  const snapshot = {
    teamId: 'team',
    appId: 'assets',
    members: [
      {
        id: 'alice',
        email: 'alice@example.test',
        permissions: ['read', 'edit', 'manage'],
        generation: 2,
        active: true
      },
      { id: 'bob', email: 'bob@example.test', permissions: ['read', 'review'], generation: 1, active: true }
    ],
    invitations: [
      {
        id: 'i1',
        email: 'a@example.test',
        permissions: ['read'],
        version: 1,
        state: 'accepted',
        expiresAt: Date.now() + day
      },
      {
        id: 'i2',
        email: 'b@example.test',
        permissions: ['read'],
        version: 1,
        state: 'pending',
        expiresAt: Date.now() + day
      },
      {
        id: 'i3',
        email: 'c@example.test',
        permissions: ['read'],
        version: 2,
        state: 'pending',
        expiresAt: Date.now() - day
      },
      {
        id: 'i4',
        email: 'd@example.test',
        permissions: ['read'],
        version: 3,
        state: 'revoked',
        expiresAt: Date.now() + day
      }
    ],
    policy: { version: 4, stages: [{ id: 's1', name: '审核', minimum: 1, reviewers: [], after: [] }] }
  } as unknown as WorkspaceSummary;
  const controller = {
    user: { id: 'alice', email: 'alice@example.test', verified: true },
    workspace: { teamId: 'team', appId: 'assets', name: '团队甲' },
    snapshot,
    run: vi.fn<(command: Record<string, unknown>) => Promise<Record<string, unknown>>>(async () => ({}))
  };
  // 「设置」组的四页（ADMIN-US-237 拆成各自的路由）一起渲染：断言在各页的内容里找
  const render = () => {
    const root = element('div');
    const host = controller as unknown as CollaborationController;
    root.append(
      membersView(host, perform),
      inviteView(host, perform),
      invitationsView(host, perform),
      protectionView(host, perform)
    );
    return root;
  };
  const view = render();
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll('button')].find(node => node.textContent === name)!;
  return { view, controller, button, render, snapshot };
}
const dialog = () => document.querySelector('dialog')!;

describe('成员与权限', () => {
  it('每个成员一行：邮箱（自己另标「你」）与六项权限的勾选；保存按勾选的权限提交', async () => {
    const { view, controller, button } = setup();
    const rows = [...view.querySelectorAll<HTMLTableRowElement>('tr[data-member-id]')];
    expect(rows.map(row => row.dataset['memberId'])).toEqual(['alice', 'bob']);
    expect(rows[0].textContent).toContain('alice@example.test你');
    const checks = (row: Element) => [...row.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')];
    expect(checks(rows[1]).map(check => check.checked)).toEqual([true, false, false, true, false, false]);
    checks(rows[1])[2].checked = true;
    button(rows[1], '保存权限').click();
    await vi.waitFor(() =>
      expect(controller.run).toHaveBeenCalledWith({
        type: 'member',
        userId: 'bob',
        permissions: ['read', 'comment', 'review'],
        active: true,
        expectedGeneration: 1
      })
    );
  });
  it('移除成员先确认：取消什么都不做，确认后撤销全部权限', async () => {
    const { view, controller, button } = setup();
    const row = view.querySelector('tr[data-member-id="bob"]')!;
    button(row, '移除成员').click();
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    expect(dialog().textContent).toContain('bob@example.test');
    button(dialog(), '取消').click();
    await vi.waitFor(() => expect(document.querySelector('dialog')).toBeNull());
    expect(controller.run).not.toHaveBeenCalled();
    button(row, '移除成员').click();
    await vi.waitFor(() => expect(dialog()).not.toBeNull());
    button(dialog(), '确认移除').click();
    await vi.waitFor(() =>
      expect(controller.run).toHaveBeenCalledWith(
        expect.objectContaining({ type: 'member', userId: 'bob', permissions: [], active: false })
      )
    );
  });
  it('创建邀请链接：按邮箱与勾选的权限建邀请，之后在对话框里给出带一次性令牌的链接', async () => {
    const { view, controller, button } = setup();
    view.querySelector<HTMLInputElement>('input[aria-label="邀请邮箱"]')!.value = 'new@example.test';
    button(view, '创建邀请链接').click();
    await vi.waitFor(() => expect(document.querySelector('dialog')).not.toBeNull());
    const command = controller.run.mock.calls[0][0] as {
      email: string;
      permissions: string[];
      tokenHash: string;
      id: string;
    };
    expect(command).toMatchObject({
      type: 'invite',
      email: 'new@example.test',
      permissions: ['read', 'edit', 'comment']
    });
    const link = dialog().querySelector<HTMLInputElement>('input[aria-label="邀请链接（发送给目标邮箱用户）"]')!;
    expect(link.readOnly).toBe(true);
    expect(link.value).toContain('https://app.example/#join=');
    expect(decodeURIComponent(link.value)).toContain(command.tokenHash);
    expect(decodeURIComponent(link.value)).toContain(command.id);
  });
  it('邀请记录：状态分为已接受、待接受、已过期与已撤销；未接受的可以重发，待接受的可以撤销', async () => {
    const { view, controller, button } = setup();
    const rows = [...view.querySelectorAll<HTMLTableRowElement>('tr[data-invitation-id]')];
    expect(rows.map(row => row.querySelector('td:nth-child(3)')?.textContent)).toEqual([
      '已接受',
      '待接受',
      '已过期',
      '已撤销'
    ]);
    const actions = (row: Element) => [...row.querySelectorAll('button')].map(node => node.textContent);
    expect(rows.map(actions)).toEqual([[], ['重发邀请', '撤销邀请'], ['重发邀请', '撤销邀请'], ['重发邀请']]);
    button(rows[1], '撤销邀请').click();
    await vi.waitFor(() =>
      expect(controller.run).toHaveBeenCalledWith({ type: 'revoke_invite', id: 'i2', expectedVersion: 1 })
    );
  });
  it('审批策略：阶段的审核人从成员里勾选（没有审核权限的成员另有标注），可以加减阶段，保存提交整份阶段', async () => {
    const { view, controller, button } = setup();
    expect(view.textContent).toContain('主干保护修订号 4');
    const stage = () => view.querySelector('ol li')!;
    expect(stage().textContent).toContain('alice@example.test（无审核权限）');
    const reviewer = [...stage().querySelectorAll('label')].find(label => label.textContent === 'bob@example.test')!;
    const check = reviewer.querySelector('input')!;
    check.checked = true;
    check.dispatchEvent(new Event('change'));
    button(view, '添加审批阶段').click();
    await vi.waitFor(() => expect(view.querySelectorAll('ol li')).toHaveLength(2));
    button(view, '保存主干保护').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalled());
    const command = controller.run.mock.calls[0][0] as { stages: { reviewers: string[]; name: string }[] };
    expect(command).toMatchObject({ type: 'policy', expectedVersion: 4 });
    expect(command.stages.map(item => item.reviewers)).toEqual([['bob'], []]);
    expect(command.stages[1].name).toBe('新阶段');
  });
  it('审批策略：已被移出团队的审核人（成员列表里没有）仍列在阶段里、只能取消；取消后保存不再带他，否则策略永远保存不了', async () => {
    const { controller, button, render, snapshot } = setup();
    snapshot.policy = {
      version: 5,
      stages: [{ id: 's1', name: '审核', minimum: 1, reviewers: ['bob', 'carol-0123456789'], after: [] }]
    };
    const view = render();
    const removed = [...view.querySelectorAll('ol li label')].find(label =>
      label.textContent?.includes('已移出的成员')
    )!;
    expect(removed.textContent).toContain('已移出的成员 carol-01');
    const check = removed.querySelector('input')!;
    expect(check.checked).toBe(true);
    expect(check.disabled).toBe(false);
    check.checked = false;
    check.dispatchEvent(new Event('change'));
    button(view, '保存主干保护').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalled());
    const command = controller.run.mock.calls[0][0] as { stages: { reviewers: string[] }[] };
    expect(command.stages[0].reviewers).toEqual(['bob']);
  });
  it('邀请有效期给本机时钟偏快留出余量：本机比服务端快几分钟，服务端的七天窗口仍接受', async () => {
    const serverNow = Date.UTC(2026, 11, 1);
    vi.spyOn(Date, 'now').mockReturnValue(serverNow + 10 * 60_000);
    const { view, controller, button } = setup();
    view.querySelector<HTMLInputElement>('input[aria-label="邀请邮箱"]')!.value = 'new@example.test';
    button(view, '创建邀请链接').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalled());
    const { expiresAt } = controller.run.mock.calls[0][0] as { expiresAt: number };
    // 与服务端邀请校验相同的窗口：晚于服务端此刻，且不超过服务端此刻 + 7 天
    expect(expiresAt).toBeGreaterThan(serverNow);
    expect(expiresAt).toBeLessThanOrEqual(serverNow + 7 * day);
  });
  it('审批策略：他人并发保存后，未保存的阶段编辑仍在；按草稿所基于的版本保存被拒后丢弃草稿、载入最新策略', async () => {
    const { controller, button, render, snapshot } = setup(ignoreFailure);
    const stageName = (root: ParentNode) => root.querySelector<HTMLInputElement>('input[aria-label="阶段名称"]')!;
    const before = render();
    stageName(before).value = '初审';
    stageName(before).dispatchEvent(new Event('input'));
    snapshot.policy = { version: 5, stages: [{ id: 's1', name: '复核', minimum: 2, reviewers: [], after: [] }] };
    const concurrent = render();
    expect(concurrent.textContent).toContain('主干保护修订号 4');
    expect(stageName(concurrent).value).toBe('初审');
    controller.run.mockRejectedValueOnce(new CollaborationError('stale', '版本已变化，请刷新后重试'));
    button(concurrent, '保存主干保护').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalledTimes(1));
    expect(controller.run.mock.calls[0][0]).toMatchObject({ type: 'policy', expectedVersion: 4 });
    await vi.waitFor(() => expect(render().textContent).toContain('主干保护修订号 5'));
    expect(stageName(render()).value).toBe('复核');
  });
  it('审批策略：自己保存成功后草稿以新版本为基准，之后他人的保存照常载入', async () => {
    const { controller, button, render, snapshot } = setup();
    const stageName = (root: ParentNode) => root.querySelector<HTMLInputElement>('input[aria-label="阶段名称"]')!;
    const view = render();
    stageName(view).value = '初审';
    stageName(view).dispatchEvent(new Event('input'));
    button(view, '保存主干保护').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalledTimes(1));
    const saved = controller.run.mock.calls[0][0] as { stages: WorkspaceSummary['policy']['stages'] };
    snapshot.policy = { version: 5, stages: structuredClone(saved.stages) };
    expect(render().textContent).toContain('主干保护修订号 5');
    expect(stageName(render()).value).toBe('初审');
    snapshot.policy = { version: 6, stages: [{ id: 's1', name: '复核', minimum: 1, reviewers: [], after: [] }] };
    expect(stageName(render()).value).toBe('复核');
  });
  it('审批阶段保存前预检：没有审核权限的成员不能新勾选为审核人；批准人数须为 1～100 的整数，不合规时不发命令', async () => {
    const { view, controller, button, render, snapshot } = setup();
    const reviewer = (root: ParentNode, email: string) =>
      [...root.querySelectorAll('ol li label')]
        .find(label => label.textContent?.startsWith(email))!
        .querySelector('input')!;
    expect(reviewer(view, 'alice@example.test').disabled).toBe(true);
    expect(reviewer(view, 'bob@example.test').disabled).toBe(false);
    // 已经是审核人、但后来失去审核权限的成员仍可取消勾选，否则策略永远保存不了
    snapshot.policy = { version: 5, stages: [{ id: 's1', name: '审核', minimum: 1, reviewers: ['alice'], after: [] }] };
    const latest = render();
    expect(reviewer(latest, 'alice@example.test').checked).toBe(true);
    expect(reviewer(latest, 'alice@example.test').disabled).toBe(false);
    const minimum = latest.querySelector<HTMLInputElement>('input[aria-label="批准人数"]')!;
    for (const value of ['', '0', '2.5', '101']) {
      minimum.value = value;
      minimum.dispatchEvent(new Event('input'));
      button(latest, '保存主干保护').click();
    }
    await new Promise(resolve => setTimeout(resolve, 0));
    expect(controller.run).not.toHaveBeenCalled();
    minimum.value = '2';
    minimum.dispatchEvent(new Event('input'));
    button(latest, '保存主干保护').click();
    await vi.waitFor(() => expect(controller.run).toHaveBeenCalledTimes(1));
    expect(controller.run.mock.calls[0][0]).toMatchObject({ expectedVersion: 5, stages: [{ minimum: 2 }] });
  });
});
