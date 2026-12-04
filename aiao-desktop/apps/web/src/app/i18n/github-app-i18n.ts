import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { inject, type Provider } from '@angular/core';
import { BehaviorSubject, type Subscription } from 'rxjs';

import { Preferences } from '../data/preferences';
import {
  DESKTOP_CATALOGS_EN,
  DESKTOP_DEFAULT_LOCALE,
  DESKTOP_I18N_NAMESPACE,
  DESKTOP_ZH_CATALOGS
} from './desktop-i18n';

/** GitHub 应用语言偏好的存储键（`SystemPreference` 表，与外观设置同源，跨标签页同步）。 */
export const GITHUB_APP_LANGUAGE_KEY = 'apps.github.language';
/** 应用可选的独立语言：跟随桌面语言，或显式英文/简体中文。 */
export const GITHUB_APP_LANGUAGES = ['desktop', 'en', 'zh-Hans'] as const;
export type GithubAppLanguage = (typeof GITHUB_APP_LANGUAGES)[number];

export function isGithubAppLanguage(value: unknown): value is GithubAppLanguage {
  return GITHUB_APP_LANGUAGES.some(language => language === value);
}

/**
 * GitHub 应用当前生效语言的通知源：壳层消费点（菜单栏）据此跟随重算。
 * null 表示应用运行时尚未创建或已销毁。
 */
export const githubAppLocale$ = new BehaviorSubject<string | null>(null);

/**
 * GitHub 应用的独立 i18n 运行时：静态模式（不接 RxDB，语言偏好由 `Preferences` 单独持久化，
 * 不与桌面的 `I18nSettings` 单例冲突），复用桌面命名空间的目录——`apps.github.*` key 原样命中。
 *
 * - 语言为 `desktop` 时镜像桌面运行时：订阅 `locale$`，桌面切语言应用即时跟随；
 * - 显式语言时断开镜像，桌面切语言不再影响应用；
 * - zh 目录 chunk 就绪后异步注册（与桌面共用同一 chunk 与 messages 对象，不增加下载量）。
 */
export class GithubAppI18n {
  readonly #desktop: I18n;
  #language: GithubAppLanguage;
  #mirror: Subscription | undefined;
  #destroyed = false;
  readonly runtime: I18n;
  /** zh 目录注册完成的 promise：首次构造到 chunk 就绪前，zh 请求按回退链命中英文基线。 */
  readonly zhReady: Promise<void>;

  /** 当前语言偏好；`runtime.locale` 是它解析后的生效语言。 */
  get language(): GithubAppLanguage {
    return this.#language;
  }

  constructor(desktop: I18n, language: GithubAppLanguage) {
    this.#desktop = desktop;
    this.runtime = new I18n({
      defaultLocale: DESKTOP_DEFAULT_LOCALE,
      locale: language === 'desktop' ? desktop.locale : language,
      namespace: DESKTOP_I18N_NAMESPACE,
      catalogs: DESKTOP_CATALOGS_EN
    });
    this.zhReady = DESKTOP_ZH_CATALOGS.then(catalogs => {
      if (!this.#destroyed) {
        for (const catalog of catalogs) this.runtime.registerCatalog(catalog);
      }
    });
    this.runtime.locale$.subscribe(locale => {
      if (!this.#destroyed) githubAppLocale$.next(locale);
    });
    this.#language = language;
    this.setLanguage(language);
  }

  /** 切换语言偏好：`desktop` 恢复镜像桌面语言，显式语言即时生效。幂等，窗口重开时可重复调用。 */
  setLanguage(language: GithubAppLanguage): void {
    if (this.#destroyed) return;
    this.#language = language;
    if (language === 'desktop') {
      this.#mirror ??= this.#desktop.locale$.subscribe(locale => void this.runtime.setLocale(locale));
      void this.runtime.setLocale(this.#desktop.locale);
    } else {
      this.#mirror?.unsubscribe();
      this.#mirror = undefined;
      void this.runtime.setLocale(language);
    }
  }

  /** 断开桌面镜像并销毁运行时；`githubAppLocale$` 归 null。 */
  destroy(): void {
    if (this.#destroyed) return;
    this.#destroyed = true;
    this.#mirror?.unsubscribe();
    this.#mirror = undefined;
    this.runtime.destroy();
    if (githubAppI18n === this) githubAppI18n = undefined;
    githubAppLocale$.next(null);
  }
}

let githubAppI18n: GithubAppI18n | undefined;

/** 页面级单例：所有 GitHub 窗口共用同一个应用运行时（语言偏好是应用级设置）。 */
export function getGithubAppI18n(desktop: I18n, language: GithubAppLanguage): GithubAppI18n {
  githubAppI18n ??= new GithubAppI18n(desktop, language);
  return githubAppI18n;
}

/** 已创建的应用运行时；菜单等壳层消费点读取，未打开过 GitHub 窗口时为 undefined。 */
export function githubAppRuntime(): GithubAppI18n | undefined {
  return githubAppI18n;
}

/** 应用内语言切换（由 GitHub 应用组件在偏好变化时调用；运行时未创建时为空操作）。 */
export function setGithubAppLanguage(language: GithubAppLanguage): void {
  githubAppI18n?.setLanguage(language);
}

/** 应用退出时销毁运行时；不销毁桌面运行时。 */
export function destroyGithubAppI18n(): void {
  githubAppI18n?.destroy();
}

/**
 * GitHub 窗口内容注入器的附加 provider：用应用独立运行时覆盖 `I18N`，应用组件树内全部
 * `useI18n()` 由此取到应用语言。工厂在窗口注入器里执行：`skipSelf` 取父注入器的桌面运行时，
 * 语言偏好经 `Preferences`（`apps.github.language`）读取；缺省跟随桌面语言。
 */
export const githubWindowProviders = (): readonly Provider[] => [
  {
    provide: I18N,
    useFactory: (preferences: Preferences) => {
      // deps 数组不支持 skipSelf 选项，这里在工厂内跳过当前注入器取父链上的桌面运行时
      const desktop = inject(I18N, { skipSelf: true });
      const language = preferences.get(GITHUB_APP_LANGUAGE_KEY, isGithubAppLanguage) ?? 'desktop';
      const app = getGithubAppI18n(desktop, language);
      app.setLanguage(language);
      return app.runtime;
    },
    deps: [Preferences]
  }
];
