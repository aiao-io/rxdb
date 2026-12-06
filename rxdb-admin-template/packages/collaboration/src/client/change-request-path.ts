/**
 * 变更请求页的分组与地址（ADMIN-US-265 的三组，ADMIN-US-247 AC#3 的去向）：概览的「待我审核」点开进入
 * `/changes?group=review`，列表停在「待我审核」分组；刷新后按地址再取一次。单独成文件，概览不必引入变更请求页的整个视图。
 */
import { workbenchPath } from './space-directory.js';

/** 变更请求列表的三组（ADMIN-US-265）：待我审核、我发起的、全部。 */
export const changeRequestGroups = ['review', 'mine', 'all'] as const;
/** 变更请求列表的分组，见 {@link changeRequestGroups}。 */
export type ChangeRequestGroup = (typeof changeRequestGroups)[number];

/** 地址里写分组的查询参数名。 */
const groupParam = 'group';

/**
 * 变更请求页停在某一组的地址：「全部」（列表的缺省分组）不带查询参数，其余带 `group=<分组>`。
 *
 * @param group - 分组
 * @returns 站内地址，如 `/changes?group=review`
 */
export function changeRequestsPath(group: ChangeRequestGroup): string {
  const path = workbenchPath('changes');
  return group === 'all' ? path : `${path}?${groupParam}=${group}`;
}

/**
 * 从地址的查询串读分组：只认 {@link changeRequestGroups} 之一。
 *
 * @param search - 地址的查询串（可带 `?`）
 * @returns 分组；没有写或不认识时为 null（列表保持当前的分组）
 */
export function changeRequestGroupOf(search: string): ChangeRequestGroup | null {
  const value = new URLSearchParams(search).get(groupParam);
  return changeRequestGroups.find(group => group === value) ?? null;
}
