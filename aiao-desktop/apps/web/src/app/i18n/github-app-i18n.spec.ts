import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { EnvironmentInjector, Injector } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';

import { Preferences } from '../data/preferences';
import { configureServices } from '../testing/angular';
import { DESKTOP_CATALOGS_EN, DESKTOP_DEFAULT_LOCALE, DESKTOP_I18N_NAMESPACE } from './desktop-i18n';
import {
  GITHUB_APP_LANGUAGES,
  GithubAppI18n,
  destroyGithubAppI18n,
  githubAppLocale$,
  githubAppRuntime,
  githubWindowProviders,
  isGithubAppLanguage
} from './github-app-i18n';
import { DESKTOP_MESSAGES_ZH } from './messages-zh';

/** spec 用桌面运行时：zh 目录静态注册（生产上懒加载，这里直接给全量），模拟桌面语言为 zh-Hans。 */
const desktopI18n = (): I18n =>
  new I18n({
    defaultLocale: DESKTOP_DEFAULT_LOCALE,
    deviceLocale: 'zh-Hans',
    namespace: DESKTOP_I18N_NAMESPACE,
    catalogs: [
      ...DESKTOP_CATALOGS_EN,
      { locale: 'zh', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH },
      { locale: 'zh-Hans', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH }
    ]
  });

const zhReady = (app: GithubAppI18n): Promise<void> => app.zhReady;

describe('GithubAppI18n：GitHub 应用的独立语言运行时', () => {
  it('desktop 语言：跟随桌面，zh 目录就绪后桌面语言即时生效', async () => {
    const desktop = desktopI18n();
    const app = new GithubAppI18n(desktop, 'desktop');
    expect(app.language).toBe('desktop');
    // zh 目录 chunk 未就绪时按回退链回退英文基线，不回退成 key 本身
    expect(app.runtime.t('apps.github.theme')).toBe('Theme');
    await zhReady(app);
    expect(app.runtime.t('apps.github.theme')).toBe('主题');
    await desktop.setLocale('en');
    expect(app.runtime.t('apps.github.theme')).toBe('Theme');
    app.destroy();
  });

  it('显式语言优先于桌面语言，桌面切语言不影响应用', async () => {
    const desktop = desktopI18n();
    const app = new GithubAppI18n(desktop, 'desktop');
    await zhReady(app);
    app.setLanguage('zh-Hans');
    expect(app.runtime.t('apps.github.theme')).toBe('主题');
    await desktop.setLocale('en');
    expect(app.runtime.t('apps.github.theme')).toBe('主题');
    app.setLanguage('en');
    expect(app.runtime.t('apps.github.theme')).toBe('Theme');
    await desktop.setLocale('zh-Hans');
    expect(app.runtime.t('apps.github.theme')).toBe('Theme');
    app.destroy();
  });

  it('切回 desktop 立即回到当前桌面语言', async () => {
    const desktop = desktopI18n();
    const app = new GithubAppI18n(desktop, 'desktop');
    await zhReady(app);
    await desktop.setLocale('en');
    app.setLanguage('zh-Hans');
    expect(app.runtime.t('apps.github.theme')).toBe('主题');
    app.setLanguage('desktop');
    expect(app.runtime.t('apps.github.theme')).toBe('Theme');
    await desktop.setLocale('zh-Hans');
    expect(app.runtime.t('apps.github.theme')).toBe('主题');
    app.destroy();
  });

  it('githubAppLocale$ 转发应用当前语言，destroy 后归 null', async () => {
    const desktop = desktopI18n();
    const app = new GithubAppI18n(desktop, 'zh-Hans');
    await zhReady(app);
    expect(githubAppLocale$.value).toBe('zh-Hans');
    await desktop.setLocale('en');
    // 显式语言下不跟随桌面
    expect(githubAppLocale$.value).toBe('zh-Hans');
    app.setLanguage('desktop');
    expect(githubAppLocale$.value).toBe('en');
    await desktop.setLocale('zh-Hans');
    expect(githubAppLocale$.value).toBe('zh-Hans');
    app.destroy();
    expect(githubAppLocale$.value).toBeNull();
    // 桌面切语言不再影响已销毁的应用
    await desktop.setLocale('en');
    expect(githubAppLocale$.value).toBeNull();
  });

  it('isGithubAppLanguage 只放行合法值', () => {
    expect(isGithubAppLanguage('desktop')).toBe(true);
    expect(isGithubAppLanguage('en')).toBe(true);
    expect(isGithubAppLanguage('zh-Hans')).toBe(true);
    expect(isGithubAppLanguage('zh-CN')).toBe(false);
    expect(isGithubAppLanguage('')).toBe(false);
    expect(isGithubAppLanguage(undefined)).toBe(false);
    expect(GITHUB_APP_LANGUAGES).toEqual(['desktop', 'en', 'zh-Hans']);
  });
});

describe('githubWindowProviders：窗口注入器覆盖 I18N', () => {
  afterEach(() => destroyGithubAppI18n());

  const preferencesOf = (stored: string | undefined): Pick<Preferences, 'get'> => ({
    get: <T>(_key: string, guard: (value: unknown) => value is T) =>
      stored !== undefined && guard(stored) ? (stored as T) : undefined
  });

  /** 仿 window-frame：父注入器给桌面 I18N 与 Preferences，子注入器只加 githubWindowProviders。 */
  const contentInjector = (desktop: I18n, preferences: Pick<Preferences, 'get'>): Injector => {
    configureServices([
      { provide: I18N, useValue: desktop },
      { provide: Preferences, useValue: preferences }
    ]);
    return Injector.create({
      providers: [...githubWindowProviders()],
      parent: TestBed.inject(EnvironmentInjector)
    });
  };

  it('应用组件树拿到独立运行时，不是桌面运行时', () => {
    const desktop = desktopI18n();
    const injector = contentInjector(desktop, preferencesOf(undefined));
    const appRuntime = injector.get(I18N);
    expect(appRuntime).toBe(githubAppRuntime()?.runtime);
    expect(appRuntime).not.toBe(desktop);
    expect(githubAppRuntime()?.language).toBe('desktop');
  });

  it('已保存的 zh-Hans 偏好生效，桌面语言不受影响', async () => {
    const desktop = desktopI18n();
    const injector = contentInjector(desktop, preferencesOf('zh-Hans'));
    const appRuntime = injector.get(I18N);
    await githubAppRuntime()!.zhReady;
    expect(appRuntime.t('apps.github.theme')).toBe('主题');
    expect(desktop.t('apps.github.theme')).toBe('主题');
    await desktop.setLocale('en');
    expect(appRuntime.t('apps.github.theme')).toBe('主题');
  });

  it('无偏好或非法偏好回退跟随桌面，桌面切语言应用跟随', async () => {
    const desktop = desktopI18n();
    const injector = contentInjector(desktop, preferencesOf('zh-CN'));
    const appRuntime = injector.get(I18N);
    await githubAppRuntime()!.zhReady;
    expect(appRuntime.t('apps.github.theme')).toBe('主题');
    await desktop.setLocale('en');
    expect(appRuntime.t('apps.github.theme')).toBe('Theme');
  });
});
