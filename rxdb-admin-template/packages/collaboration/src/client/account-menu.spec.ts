import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollaborationError, type Identity } from '../model.js';
import { mountAccount } from './account-menu.js';
import type { AuthSession } from './session.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('KeyboardEvent', window.KeyboardEvent);
  vi.stubGlobal('Node', window.Node);
});
afterEach(() => {
  vi.unstubAllGlobals();
});
class FakeSession extends EventTarget {
  user: Identity | null = { id: 'alice', email: 'alice@example.test', verified: true };
  online = true;
  logout = vi.fn(async () => {
    this.user = null;
    this.dispatchEvent(new Event('change'));
  });
}
function setup(fake = new FakeSession(), localDataPath: string | null = '/local') {
  const host = document.createElement('span');
  document.body.append(host);
  const navigate = vi.fn();
  const dispose = mountAccount(host, {
    session: fake as unknown as AuthSession,
    navigate,
    currentUrl: () => '/dashboard?tab=1#top',
    localDataPath: localDataPath ?? undefined
  });
  const details = () => host.querySelector<HTMLDetailsElement>('details[data-testid="account-menu"]');
  const item = (name: string) => [...host.querySelectorAll('button')].find(node => node.textContent === name)!;
  return { host, fake, navigate, dispose, details, item };
}

describe('顶栏账号菜单', () => {
  it('未登录时是「登录」：带着当前地址去登录页', () => {
    const fake = new FakeSession();
    fake.user = null;
    const { item, navigate, details } = setup(fake);
    expect(details()).toBeNull();
    item('登录').click();
    expect(navigate).toHaveBeenCalledWith('/login?redirect=%2Fdashboard%3Ftab%3D1%23top');
  });
  it('登录后顶栏只显示头像：可访问名称与悬停提示带邮箱，邮箱只给读屏；展开后有邮箱、本机数据入口与退出账号，没有空间清单（D-26、D-25）', () => {
    const { details, item } = setup();
    const summary = details()!.querySelector('summary')!;
    expect(summary.getAttribute('aria-label')).toBeNull();
    expect(summary.textContent).toBe('账号：Aalice@example.test');
    expect(summary.title).toBe('alice@example.test');
    expect(summary.querySelector('.avatar, [aria-hidden="true"]')?.textContent).toBe('A');
    // 头像之外的文字都只给读屏：顶栏上看得见的只有头像
    const visible = [...summary.children].filter(node => !node.classList.contains('sr-only'));
    expect(visible.map(node => node.textContent)).toEqual(['A']);
    expect(details()!.textContent).toContain('已登录');
    details()!.open = true;
    expect(details()!.querySelector('[data-testid="account-menu"] p')?.textContent).toBe('alice@example.test');
    expect(item('工作台')).toBeUndefined();
    expect(item('团队协作')).toBeUndefined();
    expect(item('退出账号')).toBeDefined();
  });
  it('「本机数据（未同步）」到本机数据子树并收起菜单；不给出子树地址时没有这一项（ADMIN-US-237 AC#12、ADMIN-US-267）', () => {
    const { details, item, navigate, host } = setup();
    details()!.open = true;
    const entry = host.querySelector<HTMLButtonElement>('[data-testid="account-local-data"]')!;
    expect(entry.textContent).toBe('本机数据（未同步）');
    entry.click();
    expect(navigate).toHaveBeenCalledWith('/local');
    expect(details()!.open).toBe(false);
    const without = setup(new FakeSession(), null);
    expect(without.host.querySelector('[data-testid="account-local-data"]')).toBeNull();
    expect(item('退出账号')).toBeDefined();
  });
  it('离线时说明正在使用上次验证过的身份', () => {
    const fake = new FakeSession();
    fake.online = false;
    expect(setup(fake).details()!.textContent).toContain('离线 · 使用上次验证过的身份');
  });
  it('退出账号经全局会话；被拒绝（例如还有没保存的输入）时原因显示在菜单里', async () => {
    const fake = new FakeSession();
    fake.logout.mockRejectedValueOnce(new CollaborationError('unsaved', '先在编辑界面里保存或取消未保存的输入'));
    const { details, item, host } = setup(fake);
    details()!.open = true;
    item('退出账号').click();
    await vi.waitFor(() => expect(host.textContent).toContain('先在编辑界面里保存或取消未保存的输入'));
    expect(details()!.open).toBe(true);
    item('退出账号').click();
    await vi.waitFor(() => expect(details()).toBeNull());
    expect(item('登录')).toBeDefined();
  });
  it('点在菜单外或按 Esc 收起', () => {
    const { details, host } = setup();
    details()!.open = true;
    document.body.dispatchEvent(new window.Event('click', { bubbles: true }) as unknown as Event);
    expect(details()!.open).toBe(false);
    details()!.open = true;
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details()!.open).toBe(false);
  });
  it('焦点已经 Tab 出菜单（或重绘后落在 body 上）时 Esc 仍能收起，且不把焦点从别处抢回开关', () => {
    const { details, dispose } = setup();
    const outside = document.createElement('button');
    document.body.append(outside);
    details()!.open = true;
    outside.focus();
    outside.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details()!.open).toBe(false);
    expect(document.activeElement).toBe(outside);
    details()!.open = true;
    const item = details()!.querySelector<HTMLButtonElement>('ul button')!;
    item.focus();
    item.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(details()!.open).toBe(false);
    expect(document.activeElement).toBe(details()!.querySelector('summary'));
    dispose();
    details()?.setAttribute('open', '');
    expect(() =>
      document.body.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
    ).not.toThrow();
  });
});
