/**
 * 内核的测试注入点：浏览器用例在页面加载之前（`page.addInitScript`）往 `globalThis` 的 {@link testPointsKey} 上挂一组函数，
 * 内核走到同名的步骤时调用它并等它结束。用例可以让它返回一个不会结束的 Promise，在这一步停住再关掉页面，模拟中途被打断；
 * 生产页面不挂这些函数，走到注入点即刻继续。
 */
export const testPointsKey = '__adminCollaborationTestPoints';

/**
 * 内核里可注入的步骤：
 * - `carry-written`：把已推送分支上的修改带到新分支（ADMIN-US-273）时，新分支已写入、原分支尚未放弃这些修改。
 */
export type TestPoint = 'carry-written';

/**
 * 走到一个测试注入点：页面上挂了同名的函数时调用它并等它结束，没有挂就立即结束。
 *
 * @param point - 步骤
 */
export async function reachTestPoint(point: TestPoint): Promise<void> {
  const points: unknown = Reflect.get(globalThis, testPointsKey);
  if (typeof points !== 'object' || points === null) return;
  const hook: unknown = Reflect.get(points, point);
  if (typeof hook === 'function') await (hook as () => unknown)();
}
