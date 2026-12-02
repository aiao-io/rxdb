import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Perform } from './elements.js';
import { createInvitationLink } from './invitation-link.js';
import type { TaskEntry } from './task-ledger.js';
import { invitationEntry, offlineTasks, type TeamPickerActions } from './team-picker.js';

let window: Window;
function stub(url: string) {
  window = new Window({ url });
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('location', window.location);
  vi.stubGlobal('Event', window.Event);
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
  const actions: TeamPickerActions = { perform, openOffline: vi.fn(async () => undefined) };
  /** 按可访问名称找按钮：对辅助技术隐藏的图标不算在名称里。 */
  const button = (root: ParentNode, name: string) =>
    [...root.querySelectorAll('button')].find(node => {
      const copy = node.cloneNode(true) as HTMLElement;
      copy.querySelectorAll('[aria-hidden="true"]').forEach(hidden => hidden.remove());
      return copy.textContent === name;
    })!;
  return { actions, button };
}

describe('「还不是成员」页的邀请入口（ADMIN-US-245）', () => {
  it('只有粘贴邀请链接的框，没有「接受邀请」按钮：加入与拒绝都在落地卡片上', () => {
    const entry = invitationEntry(vi.fn());
    expect(entry.textContent).toContain('接受工作台邀请');
    expect(entry.querySelector('[data-testid="invite-paste"]')?.getAttribute('aria-label')).toBe('邀请链接');
    const names = [...entry.querySelectorAll('button')].map(node => node.textContent);
    expect(names).toEqual(['查看邀请']);
    expect(names).not.toContain('接受邀请');
  });

  it('粘贴有效的邀请链接：交给挂载方打开落地卡片', () => {
    const open = vi.fn();
    const entry = invitationEntry(open);
    const link = createInvitationLink('https://app.example/', { teamId: 'team', appId: 'assets', id: 'i', token: 't' });
    const input = entry.querySelector<HTMLInputElement>('[data-testid="invite-paste"]')!;
    input.value = link;
    input.dispatchEvent(new window.Event('input') as unknown as Event);
    expect(open).toHaveBeenCalledWith(link);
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
