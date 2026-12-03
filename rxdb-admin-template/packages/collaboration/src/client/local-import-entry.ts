/**
 * 「从本机数据导入…」入口的登记（ADMIN-US-240）：导入预览由协作界面的上下文区打开（它持有控制器与本机数据的读取函数），工作台实体页的
 * 空态（三端各自的原生页面）只调用这里给出的打开函数，不另带一份判定。上下文区按 ADMIN-US-239 的出现条件（有位置、功能权限表的
 * 「从本机数据导入」可用、联网、应用接入了本机数据）给出或撤下；没有给出时空态里没有这个按钮（ADMIN-US-267 下线本机库之后同样）。
 *
 * @remarks
 * 值与订阅的形状同外壳的位置信号，三端用各自的方式订阅：React 的 `useSyncExternalStore`、Angular 的 signal、Vue 的 ref。
 * 本文件不依赖协作内核，经轻量入口 `@rxdb-admin-template/collaboration/auth` 导出，实体页引用它不把协作代码带进首屏。
 */

let opener: (() => void) | null = null;
const listeners = new Set<() => void>();

/** 当前的打开函数与它的订阅。 */
export const localImportEntry = {
  /** 打开导入预览；此刻不能导入时为 null */
  get value(): (() => void) | null {
    return opener;
  },
  /**
   * 订阅打开函数的变化（给出或撤下）。
   *
   * @param listener - 变化时调用
   * @returns 取消订阅
   */
  subscribe(listener: () => void): () => void {
    listeners.add(listener);
    return () => void listeners.delete(listener);
  }
};

/**
 * 给出或撤下打开函数（上下文区每次重绘时按出现条件调用）；与当前的相同时什么都不做。
 *
 * @param open - 打开导入预览；为 null 时撤下
 */
export function offerLocalImport(open: (() => void) | null): void {
  if (open === opener) return;
  opener = open;
  for (const listener of [...listeners]) listener();
}
