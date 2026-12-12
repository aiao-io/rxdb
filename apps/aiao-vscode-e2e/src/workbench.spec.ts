import { expect, test, type CDPSession, type Locator } from '@playwright/test';
import {
  browserWorkbenchTemplates,
  runEditorSwitchCase,
  runLayoutCase,
  runPreviewTabsCase,
  runRecoveryCase,
  runWorkbenchCase
} from './workbench-suite.mjs';

/**
 * 发一段原始 touch 拖拽。`Input.synthesizeScrollGesture` 的 touch 源在 Linux Chromium 上
 * 不产生任何滚动（平台差异），而 touchStart/Move/End 走正常输入管线，两端行为一致。
 */
async function touchDrag(cdp: CDPSession, from: { x: number; y: number }, distance: number): Promise<void> {
  const steps = Math.max(4, Math.min(12, Math.ceil(distance / 40)));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [from] });
  for (let i = 1; i <= steps; i++)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x: from.x, y: from.y - (distance * i) / steps }]
    });
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
}

test.describe('移动端工作台', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

  test('双指和双击手势后保持 100%', async ({ page, context }) => {
    await page.goto('/');
    const root = page.getByRole('region', { name: '浏览器开发工作台', exact: true });
    await expect(root).toBeVisible();
    const cdp = await context.newCDPSession(page);
    const center = { x: 195, y: 422 };
    const expectUnscaled = async (): Promise<void> => {
      const { cssVisualViewport } = await cdp.send('Page.getLayoutMetrics');
      expect(cssVisualViewport.scale).toBe(1);
    };

    await expectUnscaled();
    for (const scaleFactor of [2, 0.5]) {
      await cdp.send('Input.synthesizePinchGesture', { ...center, scaleFactor, gestureSourceType: 'touch' });
      await expectUnscaled();
    }
    await cdp.send('Input.synthesizeTapGesture', { ...center, tapCount: 2, gestureSourceType: 'touch' });
    await expectUnscaled();

    await expect(root.locator('.wb-status')).toHaveCSS('touch-action', 'pan-x pan-y');
    await root.getByRole('button', { name: '初始化 Demo 项目', exact: true }).tap();
    await expect(page.getByRole('textbox', { name: '项目名称', exact: true })).toBeFocused();
    await expectUnscaled();
  });

  test('活动栏抽屉留出状态栏，搜索结果可触摸滚动到底并打开', async ({ page, context }) => {
    await page.goto('/');
    const root = page.getByRole('region', { name: '浏览器开发工作台', exact: true });
    await root.getByRole('button', { name: '初始化 Demo 项目', exact: true }).tap();
    const dialog = page.getByRole('dialog', { name: '新建项目', exact: true });
    await dialog.locator('input[name="template"][value="vanilla"]').check();
    await dialog.getByRole('button', { name: '创建项目', exact: true }).tap();

    const editor = root.getByRole('textbox', { name: '项目源码', exact: true });
    await expect(editor).toBeVisible();
    const source = (await editor.locator('.cm-line').allTextContents()).join('\n');
    const marker = 'mobile-scroll-match';
    const matches = Array.from({ length: 42 }, (_, index) => `// ${marker} ${index + 1}`);
    await editor.focus();
    await page.keyboard.press('ControlOrMeta+A');
    await page.keyboard.insertText([...matches, source].join('\n'));
    await expect(root.locator('[data-slot="save-status"]')).toContainText('未保存');

    const search = root.getByRole('button', { name: '切换搜索', exact: true });
    await search.tap();
    await expect(search).toHaveAttribute('aria-pressed', 'true');
    const drawer = root.getByRole('complementary', { name: '搜索', exact: true });
    const verticalBounds = (element: Locator) =>
      element.evaluate(node => {
        const { top, bottom } = node.getBoundingClientRect();
        return { top, bottom };
      });
    const editorBounds = await verticalBounds(root.getByRole('main', { name: '工作区布局', exact: true }));
    expect(await verticalBounds(drawer)).toEqual(editorBounds);
    expect(await verticalBounds(root.locator('.wb-side-scrim'))).toEqual(editorBounds);
    await root.locator('.wb-status').getByRole('button', { name: '打开问题面板', exact: true }).tap();
    await expect(search).toHaveAttribute('aria-pressed', 'true');

    await drawer.getByRole('textbox', { name: '搜索', exact: true }).fill(marker);
    const results = drawer.locator('.wb-search-results');
    const rows = results.getByRole('button', { name: /mobile-scroll-match/ });
    await expect(rows).toHaveCount(matches.length);
    const start = await results.evaluate(node => {
      const { left, width, bottom } = node.getBoundingClientRect();
      return { x: left + width / 2, y: bottom - 40 };
    });
    const cdp = await context.newCDPSession(page);
    // 边拖边量，直到滚到底（行高随环境字体变化，固定距离不总能一步到位）。
    await expect
      .poll(async () => {
        await touchDrag(cdp, start, 800);
        return results.evaluate(node => node.scrollHeight - node.clientHeight - node.scrollTop);
      })
      .toBeLessThanOrEqual(1);
    await expect(rows.last()).toBeInViewport({ ratio: 1 });
    await rows.last().tap();
    await expect(search).toHaveAttribute('aria-pressed', 'false');
  });

  test('短屏上的扩展面板可以滚到说明末尾', async ({ page, context }) => {
    await page.setViewportSize({ width: 320, height: 360 });
    await page.goto('/');
    const root = page.getByRole('region', { name: '浏览器开发工作台', exact: true });
    await root.getByRole('button', { name: '扩展', exact: true }).tap();
    const drawer = root.getByRole('complementary', { name: '扩展', exact: true });
    await expect(drawer.getByRole('searchbox', { name: '搜索扩展', exact: true })).toBeInViewport({ ratio: 1 });
    const description = drawer.getByText(/^打开 Markdown 文件，使用编辑器标题栏预览按钮/);
    await expect(description).not.toBeInViewport({ ratio: 1 });
    const start = await drawer.locator('[data-slot="extensions-view"]').evaluate(node => {
      const { left, width, bottom } = node.getBoundingClientRect();
      return { x: left + width / 2, y: bottom - 24 };
    });
    const cdp = await context.newCDPSession(page);
    // 按当前剩余距离拖，直到整段说明进入视口；小步慢拖动量小，不会越过目标。
    await expect
      .poll(async () => {
        const box = await description.boundingBox();
        const delta = box ? box.y + box.height - 360 + 12 : 0;
        if (delta > 0) await touchDrag(cdp, start, delta);
        return description.evaluate(node => {
          const { top, bottom } = node.getBoundingClientRect();
          return top >= 0 && bottom <= window.innerHeight;
        });
      })
      .toBe(true);
    await expect(description).toBeInViewport({ ratio: 1 });
  });
});

test.describe('浏览器开发工作台：aiao-vscode 应用', () => {
  test.setTimeout(180000);
  for (const template of browserWorkbenchTemplates) {
    test(`${template}：编辑、运行、保存重开与 Git 提交`, async ({ page }, testInfo) => {
      await runWorkbenchCase(page, expect, template, testInfo);
    });
  }
  test('欢迎视图初始化 Demo 项目：新建弹窗、取消、创建与刷新恢复', async ({ page }) => {
    await page.goto('/');
    const root = page.getByRole('region', { name: '浏览器开发工作台', exact: true });
    const initialize = root.getByRole('button', { name: '初始化 Demo 项目', exact: true });
    const dialog = page.getByRole('dialog', { name: '新建项目', exact: true });
    await initialize.click();
    await expect(dialog.getByRole('radio')).toHaveCount(4);
    await expect(dialog.getByRole('textbox', { name: '项目名称', exact: true })).toBeFocused();
    await dialog.getByRole('button', { name: '取消', exact: true }).click();
    await expect(dialog).toBeHidden();
    await expect(root.locator('[data-slot="workspace-label"]')).toHaveText('工作区');
    await expect(initialize).toBeEnabled();
    await initialize.click();
    await dialog.getByRole('textbox', { name: '项目名称', exact: true }).fill('欢迎页 Vue 项目');
    await dialog.getByRole('radio', { name: 'Vue', exact: true }).check();
    await dialog.getByRole('button', { name: '创建项目', exact: true }).click();
    await expect(root.locator('[data-slot="workspace-label"]')).toHaveText('欢迎页 Vue 项目', { timeout: 30000 });
    await expect(root.locator('[data-editor-tab-path="src/App.vue"]')).toBeVisible();
    const preview = page.frameLocator('.wb-preview-content iframe');
    await expect(preview.getByRole('heading', { name: '本地 Vue 模板', exact: true })).toBeVisible({ timeout: 60000 });
    await preview.getByRole('button', { name: '次数 0', exact: true }).click();
    await expect(preview.getByRole('button', { name: '次数 1', exact: true })).toBeVisible();
    await page.reload();
    await expect(root.locator('[data-slot="workspace-label"]')).toHaveText('欢迎页 Vue 项目', { timeout: 30000 });
    await expect(root.locator('[data-editor-tab-path="src/App.vue"]')).toBeVisible();
    await expect(preview.getByRole('heading', { name: '本地 Vue 模板', exact: true })).toBeVisible({ timeout: 60000 });
  });
  test('CodeMirror 与 Monaco 切换，格式化撤销、保存与刷新恢复', async ({ page }) => {
    await runEditorSwitchCase(page, expect);
  });
  test('立即刷新恢复草稿，保存后清理未保存状态，偏好跨刷新保留', async ({ page }) => {
    await runRecoveryCase(page, expect);
  });
  test('预览标签按组替换，双击和编辑固定', async ({ page }) => {
    await runPreviewTabsCase(page, expect);
  });
  test('布局按项目保存：切换项目与直接打开都按原样还原', async ({ page }) => {
    await runLayoutCase(page, expect);
  });
  test('视图区块双向拖动，跨项目和刷新后保留归属', async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('/');
    const root = page.getByRole('region', { name: '浏览器开发工作台', exact: true });
    const create = async (name: string): Promise<void> => {
      await root.getByRole('button', { name: '应用程序菜单', exact: true }).click();
      await root.getByRole('menuitem', { name: '新建项目', exact: true }).click();
      await page.getByRole('textbox', { name: '项目名称', exact: true }).fill(name);
      await page.getByRole('dialog').locator('input[name="template"][value="vanilla"]').check();
      await page.getByRole('dialog').getByRole('button', { name: '创建项目', exact: true }).click();
      await expect(root.locator('[data-slot="workspace-label"]')).toHaveText(name, { timeout: 30000 });
      await expect(root.locator('[data-slot="save-status"]')).toContainText('已保存');
    };
    const drag = async (source: Locator, target: Locator): Promise<void> => {
      const from = await source.boundingBox();
      const to = await target.boundingBox();
      if (!from || !to) throw new Error('视图拖放目标不可见');
      await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
      await page.mouse.down();
      await page.mouse.move(from.x + from.width / 2 + 12, from.y + from.height / 2 + 6, { steps: 4 });
      await page.mouse.move(to.x + to.width / 3, to.y + to.height / 3, { steps: 24 });
      await page.mouse.move(to.x + to.width / 3 + 1, to.y + to.height / 3, { steps: 2 });
      await page.mouse.up();
    };
    await create('视图布局一');
    const first = await root.locator('[data-action="workspace"]').getAttribute('data-project-id');
    await root.locator('.wb-title-actions [data-action="panel"]').click();
    await root.locator('.wb-side-actions[data-view="explorer"] [data-action="more-actions"]').click();
    await root.locator('[data-menu-id="toggle-open-editors"]').click();
    const workspace = root.locator('[data-workbench-view="workspace"]');
    const heading = root.locator('.wb-view-heading[data-view-header="workspace"]');
    const movedTab = root.locator('.wb-dock-tab[data-panel="workspace"]');
    await drag(heading, root.locator('.wb-dock-tab[data-panel="terminal"]'));
    await expect(movedTab).toBeVisible();
    await expect(root.locator('[data-slot="files"] [data-workbench-view="workspace"]')).toHaveCount(0);
    await expect(workspace.locator('[data-tree-path="src/main.ts"]')).toBeVisible();
    await workspace.locator('[data-tree-path="src/label.ts"]').click();
    await expect(root.locator('[data-editor-tab-path="src/label.ts"]')).toBeVisible();
    await create('视图布局二');
    await expect(movedTab).toHaveCount(0);
    await expect(heading).toBeVisible();
    await root.getByRole('button', { name: '工作区', exact: true }).click();
    await root.locator(`[data-menu-id="project:${first}"]`).click();
    await expect(movedTab).toBeVisible();
    await expect(root.locator('[data-log="output"]')).toContainText('已打开 视图布局一');
    await page.reload();
    await expect(movedTab).toBeVisible({ timeout: 30000 });
    await movedTab.click();
    await expect(movedTab.locator('..')).toHaveClass(/dv-active-tab/);
    await expect(workspace.locator('[data-tree-path="src/main.ts"]')).toBeVisible();
    await drag(movedTab, root.locator('.wb-view-heading[data-view-header="open-editors"]'));
    await expect(heading).toBeVisible();
    await expect(movedTab).toHaveCount(0);
    await expect(root.locator('[data-slot="files"] [data-workbench-view="workspace"]')).toBeVisible();
    await page.screenshot({ path: testInfo.outputPath('view-containers.png') });
    expect(errors).toEqual([]);
  });
});
