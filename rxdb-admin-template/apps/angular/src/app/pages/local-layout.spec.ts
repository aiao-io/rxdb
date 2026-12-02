import type { I18n } from '@aiao/rxdb-i18n';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import type { LocalDataBannerOptions } from '@rxdb-admin-template/collaboration/auth';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import LocalLayout from './local-layout';

const mocks = vi.hoisted(() => ({
  shell: { i18n: undefined as unknown as I18n, navigate: vi.fn<(url: string) => void>() },
  dispose: vi.fn<() => void>(),
  mount: vi.fn<(host: HTMLElement, options: LocalDataBannerOptions) => () => void>()
}));

vi.mock('@rxdb-admin-template/collaboration/auth', async importOriginal => ({
  ...(await importOriginal<typeof import('@rxdb-admin-template/collaboration/auth')>()),
  mountLocalDataBanner: mocks.mount
}));
vi.mock('../shell/workbench-shell', () => ({ workbenchShell: mocks.shell }));

/** 本机数据子树里的页面占位。 */
@Component({ selector: 'app-page-stub', template: '<p data-testid="page-stub">页面</p>' })
class PageStub {}

/** 取最近一次挂载收到的宿主元素与选项。 */
function lastMount(): { host: HTMLElement; options: LocalDataBannerOptions } {
  const call = mocks.mount.mock.lastCall;
  if (!call) throw new Error('横幅尚未挂载');
  return { host: call[0], options: call[1] };
}

describe('本机数据子树的布局（ADMIN-US-237 步骤二）', () => {
  let harness: RouterTestingHarness;
  beforeEach(async () => {
    mocks.shell.i18n = createWorkbenchI18n();
    mocks.shell.navigate.mockReset();
    mocks.mount.mockReset().mockReturnValue(mocks.dispose);
    mocks.dispose.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideZonelessChangeDetection(),
        provideRouter([{ path: '', component: LocalLayout, children: [{ path: '', component: PageStub }] }])
      ]
    });
    harness = await RouterTestingHarness.create('/');
    await harness.fixture.whenStable();
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    mocks.shell.i18n.destroy();
  });

  it('页面出口上方常驻横幅：横幅的宿主在前、页面在后', () => {
    const layout = (harness.fixture.nativeElement as HTMLElement).querySelector('[data-testid="local-data-layout"]');
    expect(layout).not.toBeNull();
    const { host } = lastMount();
    expect(host.isConnected).toBe(true);
    expect(layout?.firstElementChild?.firstElementChild).toBe(host);
    const page = layout?.querySelector('[data-testid="page-stub"]');
    expect(page).not.toBeNull();
    expect(host.compareDocumentPosition(page!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it('横幅的翻译与语言订阅委托工作台运行时，「回到工作台」经外壳导航', async () => {
    const { options } = lastMount();
    expect(mocks.mount).toHaveBeenCalledTimes(1);
    expect(options.translate?.('start.title', {})).toBe(mocks.shell.i18n.t('start.title'));
    const listener = vi.fn();
    const unsubscribe = options.subscribeLanguage?.(listener);
    await mocks.shell.i18n.setLocale('en');
    expect(listener).toHaveBeenCalled();
    unsubscribe?.();
    expect(mocks.shell.i18n.changes$.observed).toBe(false);
    options.navigate('/');
    expect(mocks.shell.navigate).toHaveBeenCalledWith('/');
  });

  it('销毁时释放横幅，且只释放一次', () => {
    expect(mocks.dispose).not.toHaveBeenCalled();
    harness.fixture.destroy();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
    TestBed.resetTestingModule();
    expect(mocks.dispose).toHaveBeenCalledTimes(1);
  });
});
