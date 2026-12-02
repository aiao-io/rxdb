import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mountSpaceUnavailable, type SpaceUnavailableReason } from './space-unavailable.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
});
afterEach(() => vi.unstubAllGlobals());

function mount(reason: SpaceUnavailableReason, online = true, extra?: HTMLElement, lead?: HTMLElement) {
  const host = document.createElement('div');
  const events = new EventTarget();
  const state = { online };
  const actions = { signIn: vi.fn(), retry: vi.fn() };
  const dispose = mountSpaceUnavailable(host, { reason, actions, events, extra, lead, online: () => state.online });
  const page = host.querySelector<HTMLElement>('[data-testid="space-unavailable"]')!;
  const find = (testid: string) => host.querySelector<HTMLElement>(`[data-testid="${testid}"]`);
  return { host, page, find, actions, events, state, dispose };
}

describe('不可进入的说明页（ADMIN-US-237，D-25 改写）', () => {
  it('还不是成员：写明需要先接受邀请、登录不会自动成为管理员，接着是挂载方传入的接受邀请表单', () => {
    const form = document.createElement('div');
    form.dataset['testid'] = 'invitation-form';
    const { page, find } = mount('not-member', true, form);
    expect(page.dataset['reason']).toBe('not-member');
    expect(page.textContent).toContain('还不是成员');
    expect(page.textContent).toContain('登录不会自动成为管理员');
    expect(find('invitation-form')).not.toBeNull();
  });

  it('说明页之前可以放邀请的落地卡片（ADMIN-US-245）：卡片在说明之上，粘贴框在说明之下，卸载时都清掉', () => {
    const lead = document.createElement('section');
    lead.dataset['testid'] = 'invite-card';
    const extra = document.createElement('div');
    extra.dataset['testid'] = 'invite-paste-box';
    const { host, page, dispose } = mount('not-member', true, extra, lead);
    expect([...host.children].map(child => (child as HTMLElement).dataset['testid'])).toEqual([
      'invite-card',
      'space-unavailable'
    ]);
    expect(page.lastElementChild).toBe(extra);
    dispose();
    expect(host.children).toHaveLength(0);
  });

  it('无权访问：写明已不是工作台的成员，不再给出回到空间列表的入口', () => {
    const { page, find } = mount('no-access');
    expect(page.dataset['reason']).toBe('no-access');
    expect(page.textContent).toContain('无权访问');
    expect(page.textContent).toContain('你已不是这个工作台的成员');
    expect(find('space-unavailable-to-spaces')).toBeNull();
  });

  it('离线且此设备没有完成首次载入：写明首次进入需要联网', () => {
    const { page } = mount('offline-first-entry', false);
    expect(page.textContent).toContain('首次进入需要联网');
  });

  it('首次载入失败：给出重试', () => {
    const { find, actions } = mount('load-failed');
    find('space-unavailable-retry')!.click();
    expect(actions.retry).toHaveBeenCalledOnce();
  });

  it('已锁定：离线时登录入口可聚焦但停用并写明需要联网，恢复联网后不刷新即可用', async () => {
    const { find, actions, events, state, dispose } = mount('locked', false);
    const signIn = find('space-unavailable-sign-in') as HTMLButtonElement;
    expect(signIn.getAttribute('aria-disabled')).toBe('true');
    expect(find('space-unavailable-offline-note')!.hidden).toBe(false);
    signIn.click();
    expect(actions.signIn).not.toHaveBeenCalled();
    await vi.waitFor(() => expect(signIn.disabled).toBe(false));
    state.online = true;
    events.dispatchEvent(new Event('online'));
    expect(signIn.getAttribute('aria-disabled')).toBe('false');
    expect(find('space-unavailable-offline-note')!.hidden).toBe(true);
    signIn.click();
    expect(actions.signIn).toHaveBeenCalledOnce();
    dispose();
  });
});
