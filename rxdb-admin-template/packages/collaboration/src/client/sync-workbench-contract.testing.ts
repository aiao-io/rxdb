/**
 * 三端同名绑定的契约断言（ADMIN-US-227 AC#5）：三端各自的绑定单测调用它，缺一个键、多一个键、命令不是函数、
 * 状态键不是该端的响应式容器、绑定带入参，都按位置报出。只给测试用，经 `@rxdb-admin-template/collaboration/testing` 导出。
 */
import {
  spaceAccessCommandKeys,
  spaceAccessKeys,
  syncWorkbenchCommandKeys,
  syncWorkbenchKeys
} from './sync-workbench.js';

/** 一个绑定的描述：名字、函数本身与调用它得到的返回值。 */
export interface BindingUnderTest {
  /** 报错时指出的位置，例如 `react/shell/sync-workbench.ts › useSyncWorkbench` */
  readonly where: string;
  readonly binding: (...args: never[]) => unknown;
  readonly result: unknown;
}

/**
 * 断言一个绑定的形状：零入参、返回键与键清单逐一相同（顺序不论）、命令键是函数、状态键是该端的容器。
 *
 * @param subject - 被测的绑定
 * @param keys - 键清单
 * @param commandKeys - 其中的命令键
 * @param isContainer - 判定状态键的值是不是该端的响应式容器（React 传恒真：状态键是普通只读值）
 * @throws Error 不符合契约时，消息里带位置与第一处不符
 */
export function assertBindingShape(
  subject: BindingUnderTest,
  keys: readonly string[],
  commandKeys: readonly string[],
  isContainer: (value: unknown) => boolean
): void {
  const { where, binding, result } = subject;
  if (binding.length !== 0) throw new Error(`${where}: 绑定必须零入参，实际 ${binding.length} 个`);
  if (typeof result !== 'object' || result === null) throw new Error(`${where}: 返回值不是对象`);
  const actual = Object.keys(result);
  const missing = keys.filter(key => !actual.includes(key));
  if (missing.length) throw new Error(`${where}: 缺少键 ${missing.join(', ')}`);
  const extra = actual.filter(key => !keys.includes(key));
  if (extra.length) throw new Error(`${where}: 多出键 ${extra.join(', ')}`);
  for (const key of keys) {
    const value = (result as Record<string, unknown>)[key];
    if (commandKeys.includes(key)) {
      if (typeof value !== 'function') throw new Error(`${where}: 命令键 ${key} 不是函数`);
    } else if (!isContainer(value)) {
      throw new Error(`${where}: 状态键 ${key} 不是该端的响应式容器`);
    }
  }
}

/**
 * `useSyncWorkbench()` 的契约。
 *
 * @param subject - 被测的绑定
 * @param isContainer - 该端的容器判定
 */
export function assertSyncWorkbenchBinding(subject: BindingUnderTest, isContainer: (value: unknown) => boolean): void {
  assertBindingShape(subject, syncWorkbenchKeys, syncWorkbenchCommandKeys, isContainer);
}

/**
 * `useSpaceAccess()` 的契约。
 *
 * @param subject - 被测的绑定
 * @param isContainer - 该端的容器判定
 */
export function assertSpaceAccessBinding(subject: BindingUnderTest, isContainer: (value: unknown) => boolean): void {
  assertBindingShape(subject, spaceAccessKeys, spaceAccessCommandKeys, isContainer);
}
