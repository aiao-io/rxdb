import { expect as playwrightExpect } from 'playwright/test';

const expect = playwrightExpect.configure({ timeout: 10_000 });

async function expectScrollUnder(header, scroller, content) {
  await expect(content).toBeVisible();
  await expect.poll(() => scroller.evaluate(element => element.scrollHeight - element.clientHeight)).toBeGreaterThan(0);
  const before = await header.boundingBox();
  const start = await content.boundingBox();
  expect(start.y).toBeGreaterThanOrEqual(before.y + before.height - 1);

  const distance = start.y - before.y - 8;
  await scroller.evaluate((element, offset) => (element.scrollTop = offset), distance);
  await expect.poll(() => scroller.evaluate(element => element.scrollTop)).toBeGreaterThan(0);
  await expect
    .poll(async () => {
      const box = await content.boundingBox();
      return !!box && box.y < before.y + before.height && box.y + box.height > before.y;
    })
    .toBe(true);
  expect((await scroller.boundingBox()).y).toBeLessThanOrEqual(before.y + before.height / 2);
  expect((await header.boundingBox()).y).toBeCloseTo(before.y, 0);
  await expect(header).not.toHaveCSS('backdrop-filter', 'none');
  await header.click({ trial: true });
}

export const scrollingHeaders = {
  name: 'scrolling-headers',
  description: 'Finder 和系统设置的内容滚过顶部工具栏时从毛玻璃下透出',
  context: { reducedMotion: 'reduce', viewport: { width: 1280, height: 560 } },
  keys: ['scrollingHeaders.finder', 'scrollingHeaders.settings'],
  async run(session) {
    const { helpers, page } = session;
    await session.openDesktop();

    const finder = helpers.win('finder');
    const toolbar = finder.locator('.fx-tb');
    const body = finder.locator('[data-body]');
    await finder.getByRole('button', { name: 'Desktop', exact: true }).click();
    const files = Array.from({ length: 48 }, (_, index) => ({
      name: `toolbar-scroll-${String(index).padStart(2, '0')}.txt`,
      mimeType: 'text/plain',
      buffer: Buffer.from('Scroll under the toolbar')
    }));
    await body.drop({ files });
    await expect(finder.locator('.fitem[data-name^="toolbar-scroll-"]')).toHaveCount(files.length);
    await expectScrollUnder(toolbar, body, finder.locator('.fitem').first());

    await finder.getByRole('button', { name: 'List', exact: true }).click();
    const tableHeader = finder.locator('.fv-list-wrap .hd');
    await expect(tableHeader.getByRole('button')).toHaveCount(4);
    const toolbarBox = await toolbar.boundingBox();
    const toolbarBottom = toolbarBox.y + toolbarBox.height;
    expect((await tableHeader.boundingBox()).y).toBeCloseTo(toolbarBottom, 0);
    await expectScrollUnder(toolbar, finder.locator('.fv-list-scroll'), finder.locator('.fv-list .r').first());
    expect((await tableHeader.boundingBox()).y).toBeCloseTo(toolbarBottom, 0);
    await expect(tableHeader).not.toHaveCSS('backdrop-filter', 'none');
    await tableHeader.getByRole('button', { name: 'Sort by Name' }).click({ trial: true });

    await finder.getByRole('button', { name: 'Columns', exact: true }).click();
    const column = finder.locator('cdk-virtual-scroll-viewport.col').last();
    await expectScrollUnder(toolbar, column, column.locator('.ci').first());

    await page.locator('#dock .di[data-app="settings"]').click();
    const settings = helpers.win('settings');
    await settings.locator('[data-sec="general"]').click();
    await expect(settings.locator('[data-sttitle]')).toHaveText('General');
    await expectScrollUnder(settings.locator('.st-head'), settings.locator('.st-main'), settings.locator('.st-body'));

    return { scrollingHeaders: { finder: true, settings: true } };
  }
};
