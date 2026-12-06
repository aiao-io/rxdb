import type { WorkbenchPageSettings } from '@rxdb-admin-template/collaboration';
import { normalizeSearchPageSize, SEARCH_PAGE_SIZE_KEY, workbenchShell } from './workbench-shell';

/**
 * 工作台概览快捷操作里本应用自己的入口（ADMIN-US-247、ADMIN-US-267）：文案键在应用的消息表里，地址是站点根下的工作台页面。
 * 「搜索记录」与「备份」由协作包给出。
 */
export const DASHBOARD_LINKS: readonly { readonly labelKey: string; readonly path: string }[] = [
  { labelKey: 'dashboard.quick.assets', path: '/entities/assets/Asset' }
];

/**
 * 交给协作界面的概览与搜索页设置（三端这个文件逐字相同）：搜索每页条数取外壳的「搜索每页条数」偏好，快捷操作带上
 * {@link DASHBOARD_LINKS}；偏好或界面语言变了通知协作界面重查、重绘。
 *
 * @param shell - 后台外壳，默认应用的 `workbenchShell`
 * @returns 协作界面的 `pageSettings`
 */
export function workbenchPageSettings(
  shell: Pick<typeof workbenchShell, 'preferences' | 'i18n'> = workbenchShell
): WorkbenchPageSettings {
  return {
    searchPageSize: () => normalizeSearchPageSize(shell.preferences.value.extension[SEARCH_PAGE_SIZE_KEY]),
    dashboardLinks: () => DASHBOARD_LINKS.map(link => ({ label: shell.i18n.t(link.labelKey), path: link.path })),
    subscribe: listener => {
      const stopPreferences = shell.preferences.subscribe(() => listener());
      const language = shell.i18n.changes$.subscribe(() => listener());
      return () => {
        stopPreferences();
        language.unsubscribe();
      };
    }
  };
}
