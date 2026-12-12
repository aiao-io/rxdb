import type { RxDB } from '@aiao/rxdb';
import { I18n, type MessageCatalog } from '@aiao/rxdb-i18n';

import { DESKTOP_MESSAGES_EN } from './messages-en';

/** 桌面目录的命名空间。 */
export const DESKTOP_I18N_NAMESPACE = 'desktop';
/** 回退基线语言：中文系统自动中文，其余语言系统回退英文（macOS「开发语言」语义）。 */
export const DESKTOP_DEFAULT_LOCALE = 'en';

/**
 * 随应用发布的英文目录（静态入包：回退基线任何设备首屏都需要）。
 * zh 目录为懒加载的独立 chunk（`warmDesktopZhCatalog`），不占 initial 预算。
 */
export const DESKTOP_CATALOGS_EN: readonly MessageCatalog[] = [
  { locale: 'en', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_EN }
];

/**
 * zh 目录 chunk 的取回 promise：中文消息双注册为 zh 与 zh-Hans（同一份 messages 对象）——
 * BCP 47 父链 zh-CN→zh 推不出 zh-Hans，只注册 zh-Hans 会让中文系统首启显示英文（zh-CN/zh-TW/zh-HK
 * 经父链命中 zh）；直接上报 zh-Hans 的设备命中第二份。Language & Region 面板把两者归并展示。
 *
 * chunk 取不回来（离线、缓存失效、发布窗口期 404）时不拒绝：不注册 zh 目录，界面回退英文基线，
 * zh 设备照常启动，非 zh 设备也不留下未处理的 rejection；下次加载页面再取。
 */
export const DESKTOP_ZH_CATALOGS: Promise<readonly MessageCatalog[]> = import('./messages-zh').then(
  ({ DESKTOP_MESSAGES_ZH }) => [
    { locale: 'zh', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH },
    { locale: 'zh-Hans', namespace: DESKTOP_I18N_NAMESPACE, messages: DESKTOP_MESSAGES_ZH }
  ],
  (error: unknown) => {
    console.warn('The Chinese message catalog could not be loaded; showing English.', error);
    return [];
  }
);

/** 预热 zh 目录 chunk：zh 系设备由 `main.ts` 在 bootstrap 前 await（见 `shouldAwaitZhCatalog`），注册即刻生效（首屏中文）。 */
export const warmDesktopZhCatalog = (): Promise<void> => DESKTOP_ZH_CATALOGS.then(() => undefined);

/**
 * 设备语言是否需要 bootstrap 前阻塞等 zh 目录（ADESK-US-132 AC6）：仅 zh 系 BCP47 语言首屏即中文，
 * 其余语言回退英文基线、zh 目录改为后台预热（语言切换仍即时）。
 * 匹配 `zh`、`zh-CN`、`zh-Hans`、`zh-TW` 等 BCP47 写法与 `zh_CN` 老式下划线写法；`zho` 之类
 * 非 BCP47 语言标签不命中。
 */
export const shouldAwaitZhCatalog = (language: string): boolean => /^zh([-_]|$)/i.test(language);

/**
 * 桌面的 i18n 运行时：持久模式，语言偏好存库内 I18nSettings 实体（SyncType.None，不进撤销/分支历史）。
 * 英文目录随包静态注册；zh 目录 chunk 就绪后异步注册（`changes$` 触发响应式绑定重算，界面跟随刷新）。
 * 首屏渲染前必须 await init()；init 由桌面页排在 DesktopData.ready 之后执行（见 desktop-page.ts）。
 */
export function createDesktopI18n(rxdb: RxDB): I18n {
  const i18n = new I18n({
    rxdb,
    defaultLocale: DESKTOP_DEFAULT_LOCALE,
    namespace: DESKTOP_I18N_NAMESPACE,
    catalogs: DESKTOP_CATALOGS_EN
  });
  void DESKTOP_ZH_CATALOGS.then(catalogs => {
    for (const catalog of catalogs) i18n.registerCatalog(catalog);
  });
  return i18n;
}

let desktopI18n: I18n | undefined;

/** 页面级单例：provideI18n 的工厂与退出清理共用同一个运行时。 */
export function getDesktopI18n(rxdb: RxDB): I18n {
  desktopI18n ??= createDesktopI18n(rxdb);
  return desktopI18n;
}

/** 应用退出时销毁运行时；不销毁宿主数据库。 */
export function destroyDesktopI18n(): void {
  desktopI18n?.destroy();
  desktopI18n = undefined;
}
