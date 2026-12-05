import type { Component } from 'vue';
import WorkbenchUnreachable from './workbench-unreachable.vue';

/** 页面模块（单文件组件的默认导出）。 */
interface PageModule {
  default: Component;
}

/**
 * 工作台路由的懒加载（ADMIN-US-237 AC#5）：分包取不到时换成 `WorkbenchUnreachable`，不报错、不空白。离线外壳只缓存
 * 此设备打开过的页面代码，从没打开过工作台的设备离线时取不到工作台布局与实体页的分包。
 * @param load - 页面模块的动态导入
 * @returns 取不到时落到说明页的导入
 */
export function orUnreachable(load: () => Promise<PageModule>): () => Promise<PageModule> {
  return () => load().catch((): PageModule => ({ default: WorkbenchUnreachable }));
}

export { WorkbenchUnreachable };
