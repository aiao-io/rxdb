/**
 * 工作台实体页的空态（ADMIN-US-240 AC#2）：三端实体页在该实体一条记录都没有时，在列表上方渲染产品空态（标识 `space-empty-state`），
 * 表格里平台 `EntityList` 自己的「暂无数据」照旧。判定在这里，三端只按结果渲染各自的原生元素、词条在各端的 `i18n/page-messages.ts`。
 *
 * @remarks
 * 记录数用该实体不带条件的计数（三端 rxdb 绑定的 `useCount`），所以因筛选而没有结果时不出现。有没有编辑权读功能权限表的「写数据」
 * 一行；授权未知时按没有编辑权显示（平台另有「还没取到授权」的提示条）。「从本机数据导入…」与上下文区的入口同一个出现条件
 * （`localImportEntry` 给出了打开函数）。空态不预先查询本机数据有没有可导入的记录：那会连接本机库，有没有由导入预览回答。
 */
import { spaceFeatureState } from '../space-features.js';
import { locationGrants, type ShellLocation } from './shell-location.js';

/** 空态的内容：能不能新增（文字指向列表的「+ 新增」）、要不要给出「从本机数据导入…」。 */
export interface SpaceEmptyState {
  /** 有编辑权：写明可以用列表的「+ 新增」录入；没有时写明有编辑权的成员可以添加 */
  readonly canAdd: boolean;
  /** 给出「从本机数据导入…」 */
  readonly canImport: boolean;
}

/**
 * 工作台实体页此刻要不要空态、是哪一种。
 *
 * @param here - 外壳的位置信号（不在工作台里时没有空态）
 * @param total - 该实体不带条件的记录数；还没数完时为 null
 * @param importOpen - 上下文区给出的导入打开函数（`localImportEntry` 的值）
 * @returns 空态；不需要时为 null
 */
export function spaceEmptyState(
  here: ShellLocation,
  total: number | null,
  importOpen: (() => void) | null
): SpaceEmptyState | null {
  if (here.kind !== 'space' || total !== 0) return null;
  const canAdd = spaceFeatureState('write', locationGrants(here)).state === 'available';
  return { canAdd, canImport: canAdd && importOpen !== null };
}
