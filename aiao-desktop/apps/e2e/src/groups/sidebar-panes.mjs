import { expect } from '@playwright/test';

const panes = [
  { id: 'voice', name: 'Voice Memos', pane: '.sbar', list: '.list' },
  { id: 'contacts', name: 'Contacts', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'messages', name: 'Messages', pane: '.msg-list', list: '.msg-conversations', handle: '.msg-divider' },
  { id: 'finder', pane: '[data-fsb]', list: '.sidebar-scroll', handle: '.fx-divider' },
  { id: 'mail', name: 'Mail', pane: '.mail-sidebar', list: '.sidebar-scroll', handle: '.mail-sidebar-divider' },
  { id: 'notes', name: 'Notes', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'reminders', name: 'Reminders', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'photos', name: 'Photos', pane: '.sbar', list: '.ph-sidebar-scroll' },
  { id: 'music', name: 'Music', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'stocks', name: 'Stocks', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'facetime', name: 'FaceTime', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'fontbook', name: 'Font Book', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'diskutil', name: 'Disk Utility', pane: '.sbar', list: '.sidebar-scroll' },
  { id: 'calendar', name: 'Calendar', pane: '.cal-side', list: '.sidebar-scroll' },
  { id: 'settings', name: 'System Settings', pane: '.st-side', list: '.st-scroll' },
  { id: 'safari', name: 'Safari', pane: '.sf-side', list: '.in', toggle: '[data-sb]' }
];

async function checkDrag(page, win, pane, handle, id) {
  const width = () => pane.evaluate(el => el.offsetWidth);
  const initial = await width();
  const frame = await win.boundingBox();
  await expect(handle, `${id} sidebar splitter`).toBeVisible();
  const box = await handle.boundingBox();
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + 40, y, { steps: 4 });
  await expect.poll(width, { message: `${id} sidebar follows the pointer` }).toBeCloseTo(initial + 40, 0);
  await page.mouse.move(x - 24, y, { steps: 4 });
  await page.mouse.up();
  await expect.poll(width).toBeCloseTo(initial - 24, 0);
  expect(await win.boundingBox()).toEqual(frame);
  await expect(handle).toBeFocused();
  await handle.press('ArrowRight');
  await expect.poll(width).toBeCloseTo(initial - 8, 0);
}

async function checkNativeThumb(page, list, id) {
  const thumb = await list.evaluate(el => {
    el.scrollTop = 0;
    const gutter = el.offsetWidth - el.clientWidth;
    if (!gutter) return null;
    const box = el.getBoundingClientRect();
    return {
      x: box.right - gutter / 2,
      y: box.top + el.clientHeight ** 2 / el.scrollHeight / 2
    };
  });
  if (!thumb) return;
  await page.mouse.move(thumb.x, thumb.y);
  await page.mouse.down();
  await page.mouse.move(thumb.x, thumb.y + 45, { steps: 5 });
  await page.mouse.up();
  await expect
    .poll(() => list.evaluate(el => el.scrollTop), { message: `${id} classic scrollbar thumb` })
    .toBeGreaterThan(0);
}

async function checkScroll(page, win, pane, list, id) {
  await expect(pane).toHaveCSS('backdrop-filter', /blur\(/);
  await expect(list, `${id} sidebar list`).toHaveCSS('overflow-y', 'auto');
  await list.evaluate(el => {
    // 小列表也必须能容纳溢出内容，构造超长列表避免依赖演示数据的条数。
    const rows = Array.from({ length: 40 }, (_, index) => {
      const row = document.createElement('div');
      row.style.cssText = 'height: 28px; flex: none';
      row.textContent = `Test row ${index + 1}`;
      return row;
    });
    el.append(...rows);
  });
  const frame = await win.boundingBox();
  await list.hover();
  await page.mouse.wheel(0, 240);
  await expect.poll(() => list.evaluate(el => el.scrollTop), { message: `${id} sidebar scrolls` }).toBeGreaterThan(0);
  await checkNativeThumb(page, list, id);
  expect(await win.boundingBox()).toEqual(frame);
  const colors = await list.evaluate(el => {
    // 稳定槽位让经典滚动条的轨道在有预留宽度时也接受检查。
    el.style.scrollbarGutter = 'stable';
    return getComputedStyle(el).scrollbarColor;
  });
  expect(colors, `${id} sidebar scrollbar track`).toMatch(/rgba\(0, 0, 0, 0\)$/);
  await expect(list).toHaveCSS('scrollbar-width', 'thin');
}

export const sidebarPanes = {
  name: 'sidebar-panes',
  description: '逐一验证毛玻璃侧栏的拖动、键盘调宽与鼠标滚动',
  keys: ['sidebarPanes.resizeAndScroll'],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    for (const { id, name, pane, list, handle = '.sidebar-splitter', toggle } of panes) {
      if (name) await helpers.launch(name);
      else await page.locator('#dock .di[data-app="finder"]').click();
      const win = helpers.win(id).last();
      const sidebar = win.locator(pane);
      await expect(win).toBeVisible();
      await expect(win).not.toHaveClass(/\bopening\b/);
      const splitter = win.locator(handle);
      if (toggle && !(await splitter.isVisible())) {
        await win.locator(toggle).click();
        await expect(splitter).toHaveAttribute('aria-valuenow', '198');
      }
      await checkDrag(page, win, sidebar, splitter, id);
      await checkScroll(page, win, sidebar, sidebar.locator(list), id);
      if (name) await win.getByRole('button', { name: 'Close', exact: true }).click();
    }
    return { sidebarPanes: { resizeAndScroll: true } };
  }
};
