import { join } from 'node:path';
import { expect as playwrightExpect } from 'playwright/test';

import { surgery } from '../harness/database.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const TABLE = 'desktop$freeform_board';
const LEGACY_ID = '44fab0b8-9c4c-4110-9306-1700da7c2d2e';
const FIRST_ID = '92f5a20c-5504-423c-852b-e5b9ea22ce07';

async function drag(page, canvas, from, to) {
  const box = await canvas.boundingBox();
  if (!box) throw new Error('Freeform 画布没有布局尺寸');
  await page.mouse.move(box.x + from[0], box.y + from[1]);
  await page.mouse.down();
  await page.mouse.move(box.x + to[0], box.y + to[1], { steps: 6 });
  await page.mouse.up();
}

async function dragHandle(page, handle, dx, dy) {
  await expect(handle).toBeVisible();
  const box = await handle.boundingBox();
  if (!box) throw new Error('Freeform 拖拽手柄没有布局尺寸');
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + dx, y + dy, { steps: 6 });
  // Plait 在动画帧里提交旋转和缩放；等预览处理完再松手。
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  await page.mouse.up();
}

export const freeformWorkflow = {
  name: 'freeform-workflow',
  description: 'Drawnix 旧笔迹迁移、编辑持久化、清空失败保护和看板切换',
  keys: [
    'freeformWorkflow.migratesLegacyInk',
    'freeformWorkflow.strokePersists',
    'freeformWorkflow.failedSaveKeepsStroke',
    'freeformWorkflow.retryPersistsStroke',
    'freeformWorkflow.failedClearKeepsStrokes',
    'freeformWorkflow.retryClearsStrokes',
    'freeformWorkflow.survivesReload',
    'freeformWorkflow.imagePersists',
    'freeformWorkflow.deleteAndHistory',
    'freeformWorkflow.mindMapPersists',
    'freeformWorkflow.multiSelect',
    'freeformWorkflow.transformObjects',
    'freeformWorkflow.localizedTools',
    'freeformWorkflow.sidebarResizesAndCollapses',
    'freeformWorkflow.workspaceControls'
  ],
  async run(session) {
    const { page, helpers } = session;
    const result = traced('freeform-workflow');
    const sql = (statement, bindings) => surgery(session, db => db.shell.execute(statement, bindings));
    const elements = () =>
      surgery(session, async db => {
        const found = await db.shell.rows(`SELECT elements FROM "${TABLE}" WHERE id = ?`, [FIRST_ID]);
        return JSON.parse(found[0][0]);
      });
    const waitForCount = count => expect.poll(async () => (await elements()).length).toBe(count);
    const window = helpers.win('freeform');
    const canvas = window.locator('[data-ff] plait-board .viewport-container');
    const drawn = canvas.locator('.element-host > g');
    const open = async () => {
      await helpers.launch('Freeform');
      await expect(window).toBeVisible();
      await expect(window).not.toHaveClass(/opening/);
      await expect(canvas).toBeVisible();
      await expect(canvas.locator('.board-host-svg')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
      await expect(window.getByRole('button', { name: 'Draw', exact: true })).toBeEnabled();
    };
    const clear = async () => {
      const options = window.getByRole('button', { name: 'Board Options' });
      const openConfirm = async () => {
        await options.click();
        await page.getByRole('menuitem', { name: 'Clear board' }).click();
      };
      const dialog = page.getByRole('dialog', { name: 'Clear board', exact: true });
      const cancel = dialog.getByRole('button', { name: 'Cancel' });
      await openConfirm();
      await expect(dialog.getByRole('heading')).toHaveCSS('text-align', 'center');
      await expect(cancel).toBeFocused();
      await cancel.press('Escape');
      await expect(dialog).toHaveCount(0);
      await expect(options).toBeFocused();
      await openConfirm();
      await dialog.locator('[data-clear-confirm]').click();
    };
    const expectFailure = async () => {
      await expect(window.locator('[data-fferror]')).toContainText('Local storage could not complete this change');
      await expect(window.locator('[data-retry]')).toBeVisible();
    };
    const retry = async () => {
      await window.locator('[data-retry]').click();
      await expect(window.locator('[data-fferror]')).toHaveCount(0);
    };

    await session.openDesktop();
    await helpers.closeAll();
    const now = new Date().toISOString();
    await sql(
      'INSERT INTO "desktop$freeform_stroke" (id, "createdAt", "updatedAt", color, points) VALUES (?, ?, ?, ?, ?)',
      [LEGACY_ID, now, now, '#0a84ff', '[[70,66],[94,92],[123,82]]']
    );
    await open();
    await expect(drawn).toHaveCount(1);
    expect(await elements()).toEqual([
      {
        id: LEGACY_ID,
        type: 'freehand',
        shape: 'feltTipPen',
        points: [
          [70, 66],
          [94, 92],
          [123, 82]
        ],
        strokeColor: '#0a84ff',
        strokeWidth: 3
      }
    ]);
    await expect(surgery(session, db => db.count('desktop$freeform_stroke'))).resolves.toBe(0);
    result.migratesLegacyInk = true;

    await window.getByRole('button', { name: 'Pen Colors' }).click();
    const blue = page.getByRole('menuitemcheckbox', { name: 'Blue', exact: true });
    await blue.click();
    await expect(window.locator('.ff-ink-swatch')).toHaveCSS('background-color', 'rgb(10, 132, 255)');
    const newBoard = window.getByRole('button', { name: 'New Board', exact: true });
    await expect(newBoard).toBeEnabled();
    const disabledDuringStroke = await newBoard.evaluateHandle(button => {
      let disabled = false;
      const observer = new MutationObserver(records => {
        disabled ||= button.hasAttribute('disabled') || records.some(record => record.oldValue !== null);
      });
      observer.observe(button, { attributes: true, attributeFilter: ['disabled'], attributeOldValue: true });
      return () => {
        observer.disconnect();
        return disabled;
      };
    });
    await drag(page, canvas, [130, 80], [240, 110]);
    await waitForCount(2);
    expect(await disabledDuringStroke.evaluate(result => result())).toBe(false);
    await disabledDuringStroke.dispose();
    expect((await elements())[1]).toMatchObject({ type: 'freehand', shape: 'feltTipPen', strokeColor: '#0a84ff' });
    await page.keyboard.press('Meta+z');
    await waitForCount(1);
    await page.keyboard.press('Meta+Shift+z');
    await waitForCount(2);
    result.strokePersists = true;

    await sql(`CREATE TRIGGER fail_freeform_update BEFORE UPDATE OF elements ON "${TABLE}"
      BEGIN SELECT RAISE(ABORT, 'Freeform storage unavailable'); END`);
    await drag(page, canvas, [130, 140], [250, 160]);
    await expectFailure();
    await expect(drawn).toHaveCount(3);
    await waitForCount(2);
    result.failedSaveKeepsStroke = true;
    await sql('DROP TRIGGER fail_freeform_update');
    await retry();
    await waitForCount(3);
    result.retryPersistsStroke = true;

    await sql(`CREATE TRIGGER fail_freeform_clear BEFORE UPDATE OF elements ON "${TABLE}"
      WHEN json_array_length(NEW.elements) = 0
      BEGIN SELECT RAISE(ABORT, 'Freeform clear unavailable'); END`);
    await clear();
    await expectFailure();
    await waitForCount(3);
    await expect(drawn).toHaveCount(3);
    result.failedClearKeepsStrokes = true;
    await sql('DROP TRIGGER fail_freeform_clear');
    await retry();
    await waitForCount(0);
    await expect(drawn).toHaveCount(0);
    result.retryClearsStrokes = true;
    await window.getByRole('button', { name: 'Undo', exact: true }).click();
    await waitForCount(3);
    await window.getByRole('button', { name: 'Redo', exact: true }).click();
    await waitForCount(0);

    await window.getByRole('button', { name: 'Insert Shape' }).click();
    const rectangle = page.getByRole('menuitem', { name: 'Rectangle', exact: true });
    await expect(rectangle).toHaveAttribute('aria-keyshortcuts', 'R');
    await expect(page.getByRole('menuitem', { name: 'Ellipse', exact: true })).toHaveAttribute(
      'aria-keyshortcuts',
      'O'
    );
    await rectangle.click();
    await expect(canvas.locator('..')).toHaveClass(/pointer-rectangle/);
    await drag(page, canvas, [70, 170], [210, 260]);
    await waitForCount(1);
    await window.getByRole('button', { name: 'Insert Sticky Note' }).click();
    await waitForCount(2);
    const [picker] = await Promise.all([
      page.waitForEvent('filechooser'),
      window.getByRole('button', { name: 'Insert Media' }).click()
    ]);
    await picker.setFiles(join(session.distRoot, 'icons/desktop/app-freeform.webp'));
    const uploaded = canvas.locator('.element-host img');
    await expect(uploaded).toBeVisible();
    await expect.poll(() => uploaded.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    await waitForCount(3);
    expect((await elements())[2]).toMatchObject({
      type: 'image',
      url: expect.stringMatching(/^data:image\/webp;base64,/)
    });
    await session.reloadDesktop(page, { finder: false });
    await open();
    await expect(drawn).toHaveCount(3);
    expect((await elements()).map(element => element.type)).toEqual(['geometry', 'geometry', 'image']);
    result.survivesReload = true;
    await expect(uploaded).toBeVisible();
    await expect.poll(() => uploaded.evaluate(image => image.naturalWidth)).toBeGreaterThan(0);
    result.imagePersists = true;

    await window.getByRole('button', { name: 'Select', exact: true }).click();
    await uploaded.click();
    await page.keyboard.press('Backspace');
    await waitForCount(2);
    await expect(uploaded).toHaveCount(0);
    await expect.poll(() => drawn.last().evaluate(node => node.contains(document.activeElement))).toBe(true);
    await expect(canvas).toHaveCSS('outline-style', 'none');
    await expect(window.locator('.ff-actions')).toHaveCSS('outline-style', 'none');
    const editTools = window.getByRole('group', { name: 'Edit Canvas' });
    const undo = editTools.getByRole('button', { name: 'Undo', exact: true });
    const redo = editTools.getByRole('button', { name: 'Redo', exact: true });
    await undo.click();
    await waitForCount(3);
    await expect(uploaded).toBeVisible();
    await redo.click();
    await waitForCount(2);
    await undo.click();
    await waitForCount(3);

    await window.getByRole('button', { name: 'Connector', exact: true }).click();
    await drag(page, canvas, [65, 75], [225, 75]);
    await waitForCount(4);
    const connector = (await elements()).find(element => element.type === 'arrow-line');
    expect(connector).toBeDefined();
    await window.getByRole('button', { name: 'Select', exact: true }).click();
    await canvas.click({ position: { x: 145, y: 75 } });
    await editTools.getByRole('button', { name: 'Delete Selection' }).click();
    await waitForCount(3);
    expect((await elements()).some(element => element.id === connector.id)).toBe(false);
    await page.keyboard.press('Meta+z');
    await waitForCount(4);
    await page.keyboard.press('Meta+Shift+z');
    await waitForCount(3);
    result.deleteAndHistory = true;

    const deleteSelection = editTools.getByRole('button', { name: 'Delete Selection' });
    const shapeBox = await drawn.first().boundingBox();
    await page.mouse.click(shapeBox.x + shapeBox.width / 2, shapeBox.y + 1);
    const overlay = canvas.locator('.board-active-svg');
    const shapeRotate = overlay.locator('.rotate-handle');
    await expect(shapeRotate).toBeVisible();
    await expect
      .poll(() =>
        shapeRotate.evaluate(handle => {
          const { x, y, width, height } = handle.getBoundingClientRect();
          const layer = handle.ownerSVGElement.getBoundingClientRect();
          return x >= layer.left && y >= layer.top && x + width <= layer.right && y + height <= layer.bottom;
        })
      )
      .toBe(true);
    await uploaded.click({ modifiers: ['Shift'] });
    await deleteSelection.click();
    await waitForCount(1);
    await undo.click();
    await waitForCount(3);
    await canvas.focus();
    await page.keyboard.press('Control+a');
    await expect(overlay.locator('.selection-rectangle-bounding')).toBeVisible();
    await page.keyboard.press('Delete');
    await waitForCount(0);
    await expect(canvas).toBeFocused();
    await page.keyboard.press('Control+z');
    await waitForCount(3);
    const imageBox = await uploaded.boundingBox();
    const boardBox = await canvas.boundingBox();
    await page.mouse.move(boardBox.x + 25, boardBox.y + 55);
    await page.mouse.down();
    try {
      await page.mouse.move(imageBox.x + imageBox.width + 14, imageBox.y + imageBox.height + 14, { steps: 6 });
      const marquee = overlay.locator('.active-host-g > g > path[stroke="#6698FF"]');
      await expect
        .poll(() =>
          marquee.evaluateAll(paths =>
            paths.some(path => {
              const box = path.getBoundingClientRect();
              const layer = path.ownerSVGElement.getBoundingClientRect();
              return box.width > 100 && box.height > 100 && box.right <= layer.right && box.bottom <= layer.bottom;
            })
          )
        )
        .toBe(true);
    } finally {
      await page.mouse.up();
    }
    await deleteSelection.click();
    await expect.poll(async () => (await elements()).length).toBeLessThan(3);
    await undo.click();
    await waitForCount(3);
    result.multiSelect = true;

    const imageBefore = (await elements()).find(element => element.type === 'image');
    await uploaded.click();
    await expect(canvas.locator('..')).toHaveClass(/pointer-selection/);
    const corner = canvas.locator('.resize-handle').last();
    await dragHandle(page, corner, 30, 35);
    expect(
      (await elements()).some(element => element.id === connector.id),
      '缩放后保持已删除的线条'
    ).toBe(false);
    await expect
      .poll(async () => (await elements()).find(element => element.id === imageBefore.id)?.points)
      .not.toEqual(imageBefore.points);
    await undo.click();
    await expect
      .poll(async () => (await elements()).find(element => element.id === imageBefore.id)?.points)
      .toEqual(imageBefore.points);
    await uploaded.click();
    const rotate = canvas.locator('.rotate-handle');
    await dragHandle(page, rotate, 95, 32);
    expect(
      (await elements()).some(element => element.id === connector.id),
      '旋转后保持已删除的线条'
    ).toBe(false);
    await expect
      .poll(async () => (await elements()).find(element => element.id === imageBefore.id)?.angle ?? 0)
      .not.toBe(0);
    await undo.click();
    await expect
      .poll(async () => (await elements()).find(element => element.id === imageBefore.id)?.angle ?? 0)
      .toBe(0);
    await uploaded.click();
    expect(
      (await elements()).map(element => element.type),
      '拖动前的对象'
    ).toEqual(['geometry', 'geometry', 'image']);
    await dragHandle(page, canvas.locator('.line-auto-complete-1'), 108, -100);
    await expect
      .poll(async () => (await elements()).map(element => [element.type, element.shape]), {
        message: '从图片拉出一根连接线'
      })
      .toEqual([
        ['geometry', 'rectangle'],
        ['geometry', 'rectangle'],
        ['image', undefined],
        ['arrow-line', 'elbow']
      ]);
    expect((await elements()).find(element => element.type === 'arrow-line')?.source.boundId).toBe(imageBefore.id);
    await undo.click();
    await waitForCount(3);

    await window.getByRole('button', { name: 'Insert Text Box' }).click();
    await canvas.click({ position: { x: 365, y: 65 } });
    await expect
      .poll(async () => (await elements()).map(element => element.shape), { message: '插入单个文本框' })
      .toEqual(['rectangle', 'rectangle', undefined, 'text']);
    const text = canvas.getByText('Text', { exact: true });
    await expect(text).toBeVisible();
    await canvas.click({ position: { x: 355, y: 340 } });
    await text.click();
    await dragHandle(page, canvas.locator('.rotate-handle'), 37, 20);
    await expect.poll(async () => (await elements()).find(element => element.shape === 'text')?.angle ?? 0).not.toBe(0);
    await undo.click();
    await expect.poll(async () => (await elements()).find(element => element.shape === 'text')?.angle ?? 0).toBe(0);
    const textBefore = (await elements()).find(element => element.shape === 'text');
    await text.click();
    await dragHandle(page, canvas.locator('.resize-handle').last(), 40, 24);
    await expect
      .poll(async () => (await elements()).find(element => element.id === textBefore.id)?.points)
      .not.toEqual(textBefore.points);
    await undo.click();
    await expect
      .poll(async () => (await elements()).find(element => element.id === textBefore.id)?.points)
      .toEqual(textBefore.points);
    await text.click();
    await dragHandle(page, canvas.locator('.line-auto-complete-3'), 99, 87);
    await waitForCount(5);
    expect((await elements()).find(element => element.type === 'arrow-line')?.source.boundId).toBe(textBefore.id);
    await undo.click();
    await waitForCount(4);
    await undo.click();
    await waitForCount(3);
    result.transformObjects = true;

    const mind = window.getByRole('button', { name: 'Insert Mind Map' });
    await mind.click();
    await canvas.click({ position: { x: 380, y: 100 } });
    await waitForCount(4);
    await expect(canvas.getByText('Central Topic', { exact: true })).toBeVisible();
    await canvas.getByText('Central Topic', { exact: true }).click();
    await window.getByRole('button', { name: 'Add Branch' }).click();
    const branch = canvas.locator('[contenteditable="true"]');
    await expect(branch).toHaveCount(1);
    await branch.fill('Planning branch');
    await canvas.click({ position: { x: 510, y: 310 } });
    await expect.poll(async () => (await elements()).find(element => element.type === 'mind')?.children.length).toBe(1);
    await session.reloadDesktop(page, { finder: false });
    await open();
    await expect(canvas.getByText('Central Topic', { exact: true })).toBeVisible();
    await expect(canvas.getByText('Planning branch', { exact: true })).toBeVisible();
    result.mindMapPersists = true;

    await window.getByRole('button', { name: 'Zoom In' }).click();
    await expect(window.getByRole('button', { name: 'Zoom 125%' })).toBeVisible();
    const grid = window.getByRole('button', { name: 'Dot Grid' });
    await grid.click();
    await expect(grid).toHaveAttribute('aria-pressed', 'false');
    await grid.click();
    const sidebar = window.getByRole('navigation', { name: 'Board Library' });
    const divider = window.getByRole('separator', { name: 'Sidebar' });
    await expect(sidebar.getByRole('button', { name: 'All Boards' })).toHaveClass(/\bsi\b/);
    await expect(divider).toHaveAttribute('aria-valuenow', '200');
    await drag(page, divider, [5, 130], [65, 130]);
    await expect(divider).toHaveAttribute('aria-valuenow', '260');
    await expect(sidebar).toHaveCSS('width', '260px');
    await drag(page, divider, [5, 130], [-200, 130]);
    await expect(divider).toHaveAttribute('aria-valuenow', '0');
    await expect(sidebar).toHaveCount(0);
    await window.getByRole('button', { name: 'Show Sidebar' }).click();
    await expect(divider).toHaveAttribute('aria-valuenow', '260');
    await divider.press('Home');
    await expect(divider).toHaveAttribute('aria-valuenow', '0');
    await drag(page, divider, [5, 130], [185, 130]);
    await expect(divider).toHaveAttribute('aria-valuenow', '180');
    await expect(sidebar).toBeVisible();
    result.sidebarResizesAndCollapses = true;
    await expect(window.getByRole('button', { name: 'New Board' })).toHaveAttribute('title', 'New Board (⌘N / Ctrl+N)');
    await page.keyboard.press('Control+n');
    await expect(drawn).toHaveCount(0);
    const title = window.getByRole('textbox', { name: 'Board Name' });
    await title.click();
    await expect(title).toHaveCSS('margin-right', '8px');
    await expect(title).toHaveCSS('border-right-width', '1px');
    await expect(title).toHaveCSS('border-right-color', 'rgb(100, 100, 106)');
    await title.fill('Sketches');
    await title.press('Tab');
    await window.getByRole('button', { name: 'Back to Boards' }).click();
    await expect(window.getByRole('button', { name: 'Sketches' })).toBeVisible();
    await window.getByRole('button', { name: 'Untitled Board', exact: true }).click();
    await expect(drawn).toHaveCount(4);
    result.workspaceControls = true;

    const hand = window.getByRole('button', { name: 'Pan Canvas', exact: true });
    await expect(hand).toHaveAttribute('title', 'Pan Canvas (H)');
    await hand.click();
    await expect(hand).toHaveAttribute('aria-pressed', 'true');
    await expect(canvas.locator('.board-host-svg')).toHaveCSS('cursor', 'grab');
    const previousElements = await elements();
    const previousImageBox = await uploaded.boundingBox();
    await drag(page, canvas, [140, 180], [190, 216]);
    await expect
      .poll(async () => {
        const { x, y } = await uploaded.boundingBox();
        return Math.hypot(x - previousImageBox.x - 50, y - previousImageBox.y - 36);
      })
      .toBeLessThanOrEqual(2);
    expect(await elements()).toEqual(previousElements);
    await page.keyboard.press('v');
    await expect(window.getByRole('button', { name: 'Select', exact: true })).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('h');
    await expect(hand).toHaveAttribute('aria-pressed', 'true');

    const shortcutsButton = window.getByRole('button', { name: 'Keyboard Shortcuts', exact: true });
    await expect(undo).toHaveAttribute('title', 'Undo (⌘Z / Ctrl+Z)');
    await shortcutsButton.press('Enter');
    const shortcuts = page.getByRole('dialog', { name: 'Keyboard Shortcuts' });
    const closeShortcuts = shortcuts.getByRole('button', { name: 'Close', exact: true });
    await expect(shortcuts.locator('dt:text-is("Pan Canvas") + dd')).toHaveText('H');
    await expect(shortcuts.locator('dt:text-is("Delete Selection") + dd')).toHaveText('Delete / Backspace');
    await expect(closeShortcuts).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(closeShortcuts).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(shortcuts).toHaveCount(0);
    await expect(shortcutsButton).toBeFocused();

    await helpers.launch('Settings');
    const settings = helpers.win('settings');
    await settings.locator('[data-sec]').filter({ hasText: 'General' }).click();
    await settings.locator('[data-sec]').filter({ hasText: 'Language & Region' }).click();
    await settings.locator('[data-lang="zh-Hans"]').click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-Hans');
    await settings.locator('[data-w="close"]').click();
    await expect(window.getByRole('group', { name: '编辑画布' })).toBeVisible();
    await expect(canvas).toHaveAttribute('aria-label', '无边记画布');
    await expect(window.getByRole('button', { name: '平移画布' })).toHaveAttribute('title', '平移画布 (H)');
    await window.getByRole('button', { name: '键盘快捷键' }).click();
    const localizedShortcuts = page.getByRole('dialog', { name: '键盘快捷键' });
    await expect(localizedShortcuts.locator('dt:text-is("平移画布") + dd')).toHaveText('H');
    await localizedShortcuts.getByRole('button', { name: '关闭', exact: true }).click();
    await expect(localizedShortcuts).toHaveCount(0);
    await window.getByRole('button', { name: '插入思维导图' }).click();
    await canvas.click({ position: { x: 495, y: 110 } });
    await expect(canvas.getByText('中心主题', { exact: true })).toBeVisible();
    await expect(canvas.getByText('Planning branch', { exact: true })).toBeVisible();
    result.localizedTools = true;

    if (process.env.E2E_FREEFORM_SCREENSHOT) await window.screenshot({ path: process.env.E2E_FREEFORM_SCREENSHOT });
    await helpers.closeAll();
    return { freeformWorkflow: result };
  }
};
