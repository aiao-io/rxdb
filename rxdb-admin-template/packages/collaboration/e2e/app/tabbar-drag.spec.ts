import { expect, openApp, test } from './app-support.js';

test('页签拖拽显示完整页签和占位，邻近页签动画让位', async ({ page, workbench }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await openApp(page, workbench, '/search');
  const menu = page.getByTestId('admin-menu');
  await menu.getByRole('link', { name: '资产分类' }).click();
  await expect(page).toHaveURL(/\/entities\/assets\/AssetCategory$/);
  await menu.getByRole('link', { name: '备份' }).click();
  await expect(page).toHaveURL(/\/backup$/);

  const tabs = page.getByTestId('admin-tab');
  await expect(tabs).toHaveText(['搜索', '资产分类', '备份']);
  const source = tabs.filter({ hasText: '备份' });
  const link = source.getByRole('link');
  const target = tabs.filter({ hasText: '搜索' });
  await source.evaluate(tab => {
    const events: unknown[] = [];
    const record = (event: DragEvent): void => {
      if (!(event.target instanceof Element)) return;
      events.push([
        event.type, event.clientX, event.clientY, event.defaultPrevented, event.dataTransfer?.dropEffect,
        event.target.className, event.target.closest('.admin-tab')?.textContent,
        tab.hasAttribute('data-reorder-placeholder')
      ]);
      document.body.dataset['e2eDragEvents'] = JSON.stringify(events);
    };
    document.addEventListener('dragstart', record);
    document.addEventListener('dragenter', record);
    document.addEventListener('dragleave', record);
    document.addEventListener('dragover', record);
    document.addEventListener('drop', record);
    document.addEventListener('dragend', record);
    const setDragImage = DataTransfer.prototype.setDragImage;
    DataTransfer.prototype.setDragImage = function (image, x, y) {
      if (image === tab && !tab.hasAttribute('data-reorder-placeholder')) tab.setAttribute('data-drag-image', 'true');
      setDragImage.call(this, image, x, y);
    };
  });

  const [from, to] = await Promise.all([link.boundingBox(), target.boundingBox()]);
  if (!from || !to) throw new Error('拖拽页签必须可见');
  const y = from.y + from.height / 2;
  await page.mouse.move(from.x + from.width / 2, y);
  await page.mouse.down();
  try {
    const x = to.x + to.width / 4;
    await page.mouse.move(x, y, { steps: 12 });
    await page.mouse.move(x, y);
    await expect(source).toHaveAttribute('data-drag-image', 'true');
    await expect(source).toHaveAttribute('data-reorder-placeholder', '');
    await expect(link).toHaveCSS('opacity', '0');
    await expect(target).toHaveCSS('transition-property', /translate/);
    await expect
      .poll(() => source.evaluate((tab, left) => Math.abs(tab.getBoundingClientRect().left - left), to.x))
      .toBeLessThan(1);
    await expect.poll(() => target.evaluate(tab => tab.getBoundingClientRect().left)).toBeGreaterThan(to.x);
    await expect(tabs).toHaveText(['搜索', '资产分类', '备份']);
  } finally {
    await page.mouse.up();
  }

  console.log('TAB DRAG EVENTS', await page.locator('body').getAttribute('data-e2e-drag-events'));
  await expect(tabs).toHaveText(['备份', '搜索', '资产分类']);
  await expect(source).not.toHaveAttribute('data-reorder-placeholder');
  await expect(link).toHaveAttribute('aria-current', 'page');
});
