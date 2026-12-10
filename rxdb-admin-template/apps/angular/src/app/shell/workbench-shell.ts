import {
  createAdminShell,
  pickThemes,
  type AdminPreferences,
  type AdminShell,
  type AdminShellOptions,
  type DeepPartial,
  type PreferenceExtension,
  type StorageLike,
  type WidgetKey
} from '@aiao/rxdb-admin';
import type { AdminIcon } from '@aiao/rxdb-admin-angular';
import { resolveUiLocale } from '@aiao/rxdb-i18n';
import { closeRemovedBackupTabs } from '@rxdb-admin-template/collaboration/auth';
import { appConfig, type AppConfig } from '../app-config';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';

/** 工作台偏好、页签等本机存储的键前缀（与同源其他应用隔离）。 */
export const WORKBENCH_STORAGE_PREFIX = appConfig.storagePrefix;

/**
 * 顶栏默认收起的平台部件（D-26 第 1 项，ADMIN-US-227）：顶栏只留全局入口（搜索和同步按钮），语言、时区、主题、
 * 全屏、刷新、锁屏在模板的默认偏好里收起，用户仍可在偏好里打开；主题改在偏好里切换。
 */
export const HIDDEN_WIDGETS: readonly WidgetKey[] = ['language', 'timezone', 'theme', 'fullscreen', 'refresh', 'lock'];

/** 全文搜索页的每页条数：作为「拓展」偏好注册，演示应用如何接入自己的设置项。 */
export const SEARCH_PAGE_SIZE_KEY = 'searchPageSize';
export const DEFAULT_SEARCH_PAGE_SIZE = 20;

/** 顶栏「显示在线成员」开关的偏好键：作为「拓展」偏好注册，协作包的同步槽位按它挂卸在线人数挂件。 */
export const SHOW_PRESENCE_KEY = 'showPresence';

/** 顶栏「显示同步按钮」开关的偏好键（2026-12-08 用户拍板：顶栏按钮都能在偏好里配置）；同步槽位按它挂卸同步组。 */
export const SHOW_SYNC_KEY = 'showSync';

/** 顶栏「显示通知铃铛」开关的偏好键（同 2026-12-08 拍板）；同步槽位按它挂卸铃铛。 */
export const SHOW_BELL_KEY = 'showBell';

/** 顶栏/侧栏「显示账号菜单」开关的偏好键（2026-12-10 拍板：剩下的顶栏按钮也都能在偏好里配置）。 */
export const SHOW_ACCOUNT_KEY = 'showAccount';

/** 顶栏/侧栏「显示设置按钮」开关的偏好键（同 2026-12-10 拍板）。 */
export const SHOW_SETTINGS_KEY = 'showSettings';

/** 顶栏「显示切换导航按钮」开关的偏好键（同 2026-12-10 拍板）；移动端不受影响。 */
export const SHOW_MENU_TOGGLE_KEY = 'showMenuToggle';

/** 将持久化偏好归一化为搜索插件可接受的整数范围。 */
export function normalizeSearchPageSize(value: unknown): number {
  const candidate =
    typeof value === 'number' ? value
    : typeof value === 'string' && value.trim() ? Number(value)
    : Number.NaN;
  return Number.isFinite(candidate) ? Math.min(50, Math.max(5, Math.round(candidate))) : DEFAULT_SEARCH_PAGE_SIZE;
}

const EXTENSIONS: readonly PreferenceExtension[] = [
  {
    key: SEARCH_PAGE_SIZE_KEY,
    type: 'number',
    labelKey: 'workbench.search.label',
    hintKey: 'workbench.search.hint',
    section: 'search',
    sectionKey: 'workbench.search.section',
    defaultValue: 20,
    min: 5,
    max: 50,
    step: 5
  },
  {
    key: SHOW_PRESENCE_KEY,
    type: 'switch',
    labelKey: 'workbench.presence.label',
    hintKey: 'workbench.presence.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  },
  {
    key: SHOW_SYNC_KEY,
    type: 'switch',
    labelKey: 'workbench.sync.label',
    hintKey: 'workbench.sync.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  },
  {
    key: SHOW_BELL_KEY,
    type: 'switch',
    labelKey: 'workbench.bell.label',
    hintKey: 'workbench.bell.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  },
  {
    key: SHOW_ACCOUNT_KEY,
    type: 'switch',
    labelKey: 'workbench.account.label',
    hintKey: 'workbench.account.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  },
  {
    key: SHOW_SETTINGS_KEY,
    type: 'switch',
    labelKey: 'workbench.settings.label',
    hintKey: 'workbench.settings.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  },
  {
    key: SHOW_MENU_TOGGLE_KEY,
    type: 'switch',
    labelKey: 'workbench.menuToggle.label',
    hintKey: 'workbench.menuToggle.hint',
    section: 'header',
    sectionKey: 'workbench.presence.section',
    defaultValue: true
  }
];

/**
 * 迁移外壳接入前的旧键：`theme`（light / dark / auto）与侧栏固定状态 `workbench-sidebar-pinned`。
 * @param storage - 本机存储。
 * @returns 要并入偏好的补丁；没有旧键时为 `null`。
 */
export function readLegacyPreferences(storage: StorageLike): DeepPartial<AdminPreferences> | null {
  const theme = storage.getItem('theme');
  const patch: DeepPartial<AdminPreferences> = {
    ...(theme === 'light' || theme === 'dark' ? { theme: { name: theme } } : {}),
    ...(storage.getItem('workbench-sidebar-pinned') === '0' ? { sidebar: { collapsed: true } } : {})
  };
  return Object.keys(patch).length > 0 ? patch : null;
}

let navigator: (url: string) => void = url => window.location.assign(url);

/**
 * 绑定路由器的跳转函数。路由器要等 `main.ts` 经 `provideRouter` 引导应用时才创建，外壳先于它存在，
 * 因此跳转延迟绑定（由根组件在构造时调用）。
 * @param navigate - 路由器的跳转函数。
 */
export function bindWorkbenchNavigator(navigate: (url: string) => void): void {
  navigator = navigate;
}

/** 按应用配置创建后台外壳；宿主与存储可在测试中隔离。 */
export function createWorkbenchShell(
  config: AppConfig = appConfig,
  environment: Pick<AdminShellOptions<AdminIcon>, 'storage' | 'host'> = {}
): AdminShell<AdminIcon> {
  const deviceLocale = resolveUiLocale(
    environment.host ? (environment.host.window?.navigator?.language ?? 'zh-Hans') : globalThis.navigator?.language
  );
  const i18n = createWorkbenchI18n(config, deviceLocale);
  const shell = createAdminShell<AdminIcon>({
    ...environment,
    brand: { title: config.brandTitle, titleKey: 'app.brandTitle', documentTitleKey: 'app.title' },
    i18n,
    navigate: url => navigator(url),
    storagePrefix: config.storagePrefix,
    themes: pickThemes([
      'light',
      'dark',
      'material',
      'material-dark',
      'cupcake',
      'emerald',
      'corporate',
      'retro',
      'nord',
      'dracula',
      'night',
      'business'
    ]),
    defaults: { navigation: { accordion: false }, widget: { hidden: [...HIDDEN_WIDGETS] } },
    extensions: EXTENSIONS,
    migrateLegacy: readLegacyPreferences
  });
  closeRemovedBackupTabs(shell.tabs);
  const updateLocale = (): void => {
    const preference = shell.preferences.value.app.locale;
    const locale = preference === '' ? deviceLocale : resolveUiLocale(preference);
    if (preference !== '' && preference !== locale) shell.preferences.setPath('app.locale', locale);
    if (locale !== i18n.locale) void i18n.setLocale(locale);
  };
  updateLocale();
  const stopLocale = shell.preferences.subscribe(updateLocale);
  const destroy = shell.destroy;
  shell.destroy = () => {
    stopLocale();
    destroy();
    i18n.destroy();
  };
  return shell;
}

/** 工作台的后台外壳：主题 / 布局 / 页签 / 快捷键 / 命令面板 / 锁屏全部由它统一管理。 */
export const workbenchShell = createWorkbenchShell();
