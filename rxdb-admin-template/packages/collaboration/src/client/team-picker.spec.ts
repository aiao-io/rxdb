import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Perform } from './elements.js';
import type { TaskEntry } from './task-ledger.js';
import { invitationCard, invitationInputTestId, offlineTasks, type TeamPickerActions } from './team-picker.js';

let window: Window;
function stub(url: string) {
  window = new Window({ url });
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('location', window.location);
}
beforeEach(() => stub('https://app.example/'));
afterEach(() => {
  vi.unstubAllGlobals();
});
const offline = { name: '离线保留', context: { userId: 'alice', teamId: 'team', appId: 'assets', taskId: 't' } };
function setup() {
  const perform: Perform = async work => {
    await work();
  };
  const actions: TeamPickerActions = {
    perform,
    openOffline: vi.fn(async () => undefined),
    acceptInvitation: vi.fn(async () => undefined)
  };
  /** 按可访问名称找按钮：对辅助技术隐藏的图标不算在名称里。 */
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll('button')].find(node => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach(hidden => hidden.remove());
      return copy.textContent === name;
    })!;
  return { actions, button };
}

describe('「还不是成员」页的接受邀请（ADMIN-US-237，D-25 改写）', () => {
  it('按填写的邀请链接接受；当前地址就是邀请链接时预先填好并提示', async () => {
    const plain = setup();
    const card = invitationCard(plain.actions);
    expect(card.textContent).toContain('接受工作台邀请');
    const link = card.querySelector<HTMLInputElement>('input[aria-label="邀请链接"]')!;
    expect(link.value).toBe('');
    link.value = 'https://app.example/#join=x';
    plain.button(card, '接受邀请').click();
    await vi.waitFor(() => expect(plain.actions.acceptInvitation).toHaveBeenCalledWith('https://app.example/#join=x'));
    const ticket = encodeURIComponent(JSON.stringify({ teamId: 'team', appId: 'assets', id: 'i', token: 't' }));
    stub(`https://app.example/#join=${ticket}`);
    const carried = invitationCard(setup().actions);
    expect(carried.querySelector<HTMLInputElement>('input[aria-label="邀请链接"]')!.value).toContain('#join=');
    expect(carried.textContent).toContain('已从当前地址读取邀请链接');
  });

  it('邀请链接输入框带标识', () => {
    const card = invitationCard(setup().actions);
    expect(card.querySelector(`[data-testid="${invitationInputTestId}"]`)?.getAttribute('aria-label')).toBe('邀请链接');
  });
});

describe('离线可继续的分支', () => {
  it('列出此设备上可继续的本机分支，点击打开', async () => {
    const { actions, button } = setup();
    const view = offlineTasks([offline as unknown as TaskEntry], actions);
    button(view, '离线分支：离线保留').click();
    await vi.waitFor(() => expect(actions.openOffline).toHaveBeenCalledWith(offline));
  });
});
