import type { Locator } from '@playwright/test';

/**
 * 在 ui-sdk 下拉里选一项：点开触发按钮，再点弹层里 `value` 对得上的选项（弹层挂在 body 上，只认当前可见的那一个）。
 * 原生下拉的 `selectOption` 在这里不适用。
 *
 * @param trigger - 下拉的触发按钮（按标签、测试标识或角色取到）
 * @param value - 选项的取值
 */
export async function chooseItem(trigger: Locator, value: string): Promise<void> {
  await trigger.click();
  await trigger.page().locator(`ui-select-item[value="${value}"]:visible`).click();
}

/**
 * 同 {@link chooseItem}，按选项的可见文字选：偏好抽屉的下拉选项是 `role=option`，没有 `value` 属性可依。
 *
 * @param trigger - 下拉的触发按钮
 * @param name - 选项的可见文字
 */
export async function chooseItemByName(trigger: Locator, name: string): Promise<void> {
  await trigger.click();
  await trigger.page().getByRole('option', { name, exact: true }).click();
}
