import { expect, test, type Browser, type BrowserContext, type Locator, type Page } from '@playwright/test';
import { join } from 'node:path';

/**
 * 三框架 Admin 模板的 e2e 共享工具。
 *
 * @remarks `resetE2eState` 与三端 demo 同款语义：init script 只在首次文档加载时
 * 移除数据库名，同一测试内的 reload 保留已生成的名字——既隔离跨测试数据，
 * 也验证刷新后的持久化。VTable 表格画在 canvas 上，行不可 DOM 定位，
 * 操作列图标按场景树换算坐标后点击（findActionIcon 与 dev-rxdb-react-e2e 同款）。
 */

const E2E_DB_NAME_STORAGE_KEY = '__aiao_e2e_db_name__';
const E2E_RESET_MARKER = '__aiao_e2e_state_reset__';

/** 为当前 Playwright context 建立一次性的数据库隔离边界。 */
export async function resetE2eState(page: Page): Promise<void> {
  await page.addInitScript(
    ({ dbNameStorageKey, resetMarker }) => {
      if (window.sessionStorage.getItem(resetMarker) !== '1') {
        window.localStorage.removeItem(dbNameStorageKey);
        window.sessionStorage.removeItem(dbNameStorageKey);
        window.sessionStorage.setItem(resetMarker, '1');
      }
    },
    { dbNameStorageKey: E2E_DB_NAME_STORAGE_KEY, resetMarker: E2E_RESET_MARKER }
  );
}

/** 表格某行操作列图标在页面上的点击坐标，连同该行记录 id。 */
interface ActionIconHit {
  x: number;
  y: number;
  recordId: string;
}

/**
 * 定位表格第 `row` 行操作列里名为 `iconName` 的图标；该行不渲染此图标时返回 `null`。
 *
 * @remarks 图标不是 DOM 节点：VTable 把实例挂在 canvas 的 `__vtable__` 上，
 * 从场景树按图标 `name` 取包围盒换算成页面坐标，按真实位置点击。
 */
async function findActionIcon(page: Page, iconName: string, row = 1): Promise<ActionIconHit | null> {
  interface SceneNode {
    name?: string;
    globalAABBBounds: { x1: number; x2: number; y1: number; y2: number };
    forEachChildren(cb: (child: SceneNode) => void): void;
  }
  interface VTableLike {
    colCount: number;
    records: Array<Record<string, unknown>>;
    getHeaderField(col: number, row: number): unknown;
    scrollToCell(cell: { col: number; row: number }): void;
    scenegraph: { getCell(col: number, row: number): SceneNode };
  }
  const canvas = page.getByTestId('entity-shell').locator('canvas').first();
  await canvas.evaluate(async (el, targetRow) => {
    const table = (el as unknown as { __vtable__: VTableLike }).__vtable__;
    const col = Array.from({ length: table.colCount }, (_, i) => i).find(c => table.getHeaderField(c, 0) === 'actions');
    if (col === undefined) throw new Error('表格没有操作列');
    table.scrollToCell({ col, row: targetRow });
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  }, row);
  // 滚动后重新定位画布，避免路由切换时读取已销毁的表格实例
  return canvas.evaluate(
    (el, [name, targetRow]) => {
      const table = (el as unknown as { __vtable__: VTableLike }).__vtable__;
      const col = Array.from({ length: table.colCount }, (_, i) => i).find(
        c => table.getHeaderField(c, 0) === 'actions'
      );
      if (col === undefined) throw new Error('表格没有操作列');
      let icon: SceneNode | undefined;
      const visit = (node: SceneNode): void => {
        if (!icon && node.name === name) icon = node;
        node.forEachChildren(visit);
      };
      visit(table.scenegraph.getCell(col, targetRow));
      if (!icon) return null;
      const box = icon.globalAABBBounds;
      const rect = el.getBoundingClientRect();
      return {
        x: rect.left + (box.x1 + box.x2) / 2,
        y: rect.top + (box.y1 + box.y2) / 2,
        recordId: String(table.records[targetRow - 1]?.['id'])
      };
    },
    [iconName, row] as const
  );
}

/** 等第 `row` 行的操作列图标出现并返回其坐标；图标不存在时抛错。 */
export async function expectActionIcon(page: Page, iconName: string, row = 1): Promise<ActionIconHit> {
  await settleAnimations(page);
  // expect.poll 的取值函数抛错不重试：画布重建的瞬间读不到表格实例或操作列，把错误当作取值继续轮询，超时时报出最后的原因
  await expect
    .poll(() => findActionIcon(page, iconName, row).catch((error: unknown) => String(error)), { timeout: 15000 })
    .toEqual(expect.objectContaining({ recordId: expect.any(String) }));
  // 页面切换有进入动画（位移），画布坐标要等动画结束后再换算，否则点击会落空
  await settleAnimations(page);
  const hit = await findActionIcon(page, iconName, row);
  if (hit === null) throw new Error(`操作列没有 ${iconName} 图标`);
  return hit;
}

/** 打开「+ 新增」对话框并等待出现。 */
export async function openCreateDialog(page: Page): Promise<void> {
  await page.getByRole('button', { name: '+ 新增' }).click();
  await expect(page.getByRole('tab', { name: '基本信息' })).toBeVisible();
}

/** 在打开的对话框中填一个文本字段并保存，等待对话框关闭。 */
export async function fillField(page: Page, fieldName: string, value: string): Promise<Locator> {
  const field = page.getByRole('group', { name: fieldName }).getByRole('textbox');
  await field.fill(value);
  return field;
}

/** 经「+ 新增」对话框落一条资产分类。 */
export async function createCategory(page: Page, name: string): Promise<void> {
  await openCreateDialog(page);
  await fillField(page, '分类名', name);
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
}

/** 经「+ 新增」对话框落一条资产（分类为必填的关联选择）。 */
export async function createAsset(page: Page, name: string, category: string): Promise<void> {
  await openCreateDialog(page);
  await fillField(page, '名称', name);
  await selectRelationOption(page, '分类', category);
  await page.getByRole('button', { name: '保存', exact: true }).click();
  await expect(page.getByRole('tab', { name: '基本信息' })).toHaveCount(0);
}

/** 空列表：空态容器可见（内含「暂无数据」与录入引导；组件的默认空态经 CSS 隐藏但仍占 DOM）。 */
export async function expectListEmpty(page: Page): Promise<void> {
  await expect(page.getByTestId('entity-empty-state')).toBeVisible();
}

/** 从实体列表画布上的 VTable 实例读当前记录，只取给定字段；表格还没挂上时为 `null`。 */
async function readListRecords(page: Page, fields: readonly string[]): Promise<Array<Record<string, unknown>> | null> {
  return page.evaluate(
    keys => {
      type TableCanvas = HTMLCanvasElement & { __vtable__?: { records?: Array<Record<string, unknown>> } };
      const canvas = document.querySelector<TableCanvas>('[data-testid="entity-shell"] canvas');
      const records = canvas?.__vtable__?.records;
      return records ? records.map(record => Object.fromEntries(keys.map(key => [key, record[key]]))) : null;
    },
    [...fields]
  );
}

/**
 * 列表有数据：从画布上的真实表格实例读到记录。空态不在 DOM 不是正向证据——实体页还没挂载、
 * 列表在加载或加载失败时它同样不在（行画在 canvas 上，不可 DOM 定位）。
 * @param page - 页面。
 * @param expected - 给出时要求某一行的这些字段与之相等，数据保留类用例用它核对原记录的身份与值。
 */
export async function expectListHasRows(page: Page, expected: Record<string, unknown> = {}): Promise<void> {
  await expect(page.getByTestId('entity-empty-state')).toHaveCount(0);
  await expect
    .poll(() => readListRecords(page, Object.keys(expected)), { timeout: 15000 })
    .toEqual(expect.arrayContaining([expect.objectContaining(expected)]));
}

/** 打开关系字段并等待目标候选到达，再按名称选择。 */
export async function selectRelationOption(page: Page, groupName: string, label: string): Promise<void> {
  await page.getByRole('group', { name: groupName }).getByRole('combobox').click();
  await page.getByRole('option', { name: label, exact: true }).click();
}

/** 应用筛选后的计数徽标文案（如「1 条记录」）。 */
export async function expectFilteredCount(page: Page, count: number): Promise<void> {
  await expect(page.getByText(`${count} 条记录`)).toBeVisible();
}

/** 外壳偏好的存储键（`workbench-shell.ts` 的 `WORKBENCH_STORAGE_PREFIX` + `.preferences`）。 */
export function preferencesStorageKey(): string {
  return `${test.info().config.metadata['storagePrefix']}.preferences`;
}

/** 读取已持久化的偏好差异（只含与默认值不同的部分）；没有写过时为 `null`。 */
export async function storedPreferenceValues(page: Page): Promise<unknown> {
  const raw = await page.evaluate(key => window.localStorage.getItem(key), preferencesStorageKey());
  return raw === null ? null : (JSON.parse(raw) as { values: unknown }).values;
}

/** 等偏好差异落盘（写入是防抖的）并断言内容；传 `null` 表示等存储键被清除。 */
export async function expectStoredPreferences(page: Page, expected: Record<string, unknown> | null): Promise<void> {
  if (expected === null) await expect.poll(() => storedPreferenceValues(page)).toBeNull();
  else await expect.poll(() => storedPreferenceValues(page)).toMatchObject(expected);
}

/**
 * 把顶栏默认收起的平台部件（语言、时区、主题、全屏、刷新、锁屏；D-26，ADMIN-US-227）在这个浏览器上下文里全部打开：
 * 首次文档加载之前写入偏好差异 `widget.hidden: []`，之后用例照旧点顶栏上的部件。只在还没存过偏好时写，不覆盖用例自己存的偏好。
 */
export async function showAllHeaderWidgets(page: Page): Promise<void> {
  await page.addInitScript(key => {
    if (window.localStorage.getItem(key) === null)
      window.localStorage.setItem(key, JSON.stringify({ version: 1, values: { widget: { hidden: [] } } }));
  }, preferencesStorageKey());
}

/** 经顶栏齿轮打开偏好抽屉（不依赖平台修饰键）并等它出现。 */
export async function openPreferences(page: Page): Promise<Locator> {
  await page.getByTestId('admin-widget-preferences').click();
  const drawer = page.getByTestId('admin-preferences');
  await expect(drawer).toBeVisible();
  return drawer;
}

/**
 * 经偏好抽屉「通用」页签的语言选择切换界面语言（D-26：语言部件默认不在顶栏，ADMIN-US-227），等 `<html lang>` 跟上、抽屉关上。
 * 页签按位置取（第四个是「通用」），中英文界面下都能用。
 */
export async function chooseLocale(page: Page, locale: 'zh-Hans' | 'en'): Promise<void> {
  const drawer = await openPreferences(page);
  await drawer.getByRole('tab').nth(3).click();
  await drawer.getByTestId('pref-app.locale').selectOption(locale);
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  await page.keyboard.press('Escape');
  await expect(drawer).toBeHidden();
}

/**
 * 等页面上所有有限动画结束再继续（axe 扫描弹层前必须：入场动画途中前景色会混成灰，报假的对比度违规）。
 * 滚动驱动动画永不 finished，只等 DocumentTimeline 上的有限动画。
 */
export async function settleAnimations(page: Page): Promise<void> {
  await page.evaluate(async () => {
    const finite = document
      .getAnimations()
      .filter(
        animation =>
          animation.playState === 'running' &&
          animation.timeline instanceof DocumentTimeline &&
          animation.effect?.getComputedTiming().iterations !== Infinity
      );
    await Promise.race([
      Promise.all(finite.map(animation => animation.finished.catch(() => undefined))),
      new Promise(resolve => setTimeout(resolve, 750))
    ]);
  });
}

/** 经备份页备份当前库，把下载的归档存进 `dir`，返回文件路径（US-527）。 */
export async function backupToFile(page: Page, dir: string): Promise<string> {
  await page.goto('/local/backup');
  const downloadPromise = page.waitForEvent('download');
  await page.getByTestId('backup-start').click();
  const download = await downloadPromise;
  const file = join(dir, download.suggestedFilename());
  await download.saveAs(file);
  await expect(page.getByTestId('backup-result')).toContainText('备份成功');
  return file;
}

/** 全新的浏览器上下文（另一个浏览器 profile），带上登录状态：全站都要登录。 */
export async function freshContextPage(browser: Browser): Promise<{ context: BrowserContext; page: Page }> {
  const context = await browser.newContext({ storageState: process.env['ADMIN_E2E_AUTH_STATE'] });
  const page = await context.newPage();
  await resetE2eState(page);
  return { context, page };
}
