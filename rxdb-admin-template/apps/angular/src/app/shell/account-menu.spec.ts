import type { I18n } from '@aiao/rxdb-i18n';
import { provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import type { AccountMenuOptions } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import { AccountMenu } from './account-menu';

const mocks = vi.hoisted(() => ({
  shell: { i18n: undefined as unknown as I18n, navigate: vi.fn<(url: string) => void>() },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<(host: HTMLElement, options: AccountMenuOptions) => () => void>()
}));

vi.mock('@rxdb-admin-template/collaboration/auth', async importOriginal => ({
  ...(await importOriginal<typeof import('@rxdb-admin-template/collaboration/auth')>()),
  mountAccount: mocks.mount
}));
vi.mock('./workbench-shell', () => ({ workbenchShell: mocks.shell }));

/** 取最近一次挂载收到的宿主元素与选项。 */
function lastMount(): { host: HTMLElement; options: AccountMenuOptions } {
  const call = mocks.mount.mock.lastCall;
  if (!call) throw new Error('账号菜单尚未挂载');
  return { host: call[0], options: call[1] };
}

describe('顶栏的账号菜单（ADMIN-US-237 AC#12）', () => {
  beforeEach(() => {
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.navigate.mockReset();
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
    TestBed.configureTestingModule({ providers: [provideZonelessChangeDetection()] });
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    mocks.shell.i18n.destroy();
  });

  async function render() {
    const fixture = TestBed.createComponent(AccountMenu);
    await fixture.whenStable();
    return fixture;
  }

  it('把本机数据子树的地址交给账号菜单：菜单里的「本机数据（未同步）」入口到 /local', async () => {
    await render();
    expect(lastMount().options.localDataPath).toBe('/local');
  });

  it('跳转经外壳，当前地址取浏览器的路径、查询与片段', async () => {
    await render();
    const { options } = lastMount();
    options.navigate('/login?redirect=%2F');
    expect(mocks.shell.navigate).toHaveBeenCalledWith('/login?redirect=%2F');
    expect(options.currentUrl()).toBe(`${window.location.pathname}${window.location.search}${window.location.hash}`);
  });

  it('销毁时释放菜单', async () => {
    const fixture = await render();
    fixture.destroy();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });
});
