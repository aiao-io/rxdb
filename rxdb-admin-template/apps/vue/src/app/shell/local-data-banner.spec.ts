import type { I18n } from '@aiao/rxdb-i18n';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp, type App } from 'vue';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import LocalDataBanner from './local-data-banner.vue';

const mocks = vi.hoisted(() => ({
  shell: { i18n: undefined as unknown as I18n, navigate: vi.fn<(url: string) => void>() }
}));

vi.mock('./workbench-shell', () => ({ workbenchShell: mocks.shell }));

describe('本机数据横幅的宿主（ADMIN-US-237）', () => {
  let container: HTMLElement;
  let app: App | undefined;

  /** 挂载宿主组件；协作包的横幅是真实的，翻译与跳转委托给工作台外壳（替身只含这两项）。 */
  function mountBanner(): void {
    app = createApp(LocalDataBanner);
    app.mount(container);
  }

  /** 卸载当前页面，避免收尾时重复卸载。 */
  function unmountBanner(): void {
    app?.unmount();
    app = undefined;
  }

  const banner = (): Element | null => container.querySelector('[data-testid="local-data-banner"]');

  beforeEach(() => {
    container = document.body.appendChild(document.createElement('div'));
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.navigate.mockReset();
  });

  afterEach(() => {
    unmountBanner();
    container.remove();
    mocks.shell.i18n.destroy();
  });

  it('宿主元素里是常驻的横幅：写明本机数据（未同步），读屏可读，不能关闭', () => {
    mountBanner();
    const region = banner();
    expect(region?.getAttribute('role')).toBe('region');
    expect(region?.getAttribute('aria-labelledby')).toBe('local-data-banner-title');
    expect(region?.textContent).toContain('本机数据（未同步）');
    expect(region?.textContent).toContain('这些数据只在此设备上，不会进入工作台，其他成员也看不到。');
    // 横幅里只有「回到工作台」一个按钮：没有关闭按钮
    expect([...(region?.querySelectorAll('button') ?? [])].map(button => button.getAttribute('data-testid'))).toEqual([
      'local-data-back'
    ]);
  });

  it('「回到工作台」经外壳导航到站点根', () => {
    mountBanner();
    container.querySelector<HTMLButtonElement>('[data-testid="local-data-back"]')?.click();
    expect(mocks.shell.navigate).toHaveBeenCalledExactlyOnceWith('/');
  });

  it('文案委托工作台运行时翻译，语言切换后重绘', async () => {
    mountBanner();
    expect(banner()?.textContent).toContain('回到工作台');

    await mocks.shell.i18n.setLocale('en');
    expect(banner()?.textContent).toContain('Local data (not synced)');
    expect(banner()?.textContent).toContain('Back to the workbench');
  });

  it('卸载时清空宿主并退订语言切换', () => {
    mountBanner();
    expect(mocks.shell.i18n.changes$.observed).toBe(true);

    unmountBanner();
    expect(banner()).toBeNull();
    expect(mocks.shell.i18n.changes$.observed).toBe(false);
  });
});
