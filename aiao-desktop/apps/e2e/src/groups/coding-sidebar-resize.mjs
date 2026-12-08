import { expect as playwrightExpect } from 'playwright/test';

const expect = playwrightExpect.configure({ timeout: 5_000 });

async function checkSidebarDrag(page, coding) {
  const sidebar = coding.locator('.sessions');
  const splitter = coding.getByRole('separator', { name: 'Toggle sessions sidebar' });
  const toggle = coding.getByRole('button', { name: 'Toggle sessions sidebar' });
  await expect(sidebar).toBeVisible();
  await expect(splitter).toBeVisible();
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  const width = () => sidebar.evaluate(node => node.offsetWidth);
  const expectWidth = pixels => expect.poll(width).toBe(pixels);
  const startDrag = async atY => {
    const box = await splitter.boundingBox();
    const x = box.x + box.width / 2;
    const y = atY ?? box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    return (distance, vertical = 0) => page.mouse.move(x + distance, y + vertical);
  };

  /* 一次手势里先拖宽 64px，再拖到最大值之外验证夹紧。 */
  const initial = await width();
  const wider = initial + 64;
  const widen = await startDrag();
  await widen(64);
  await expectWidth(wider);
  const max = Number(await splitter.getAttribute('aria-valuemax'));
  expect(max).toBeGreaterThan(wider);
  await widen(max - wider + 64);
  await expectWidth(max);
  await page.mouse.up();

  /* 拖过 snap 点收起：侧栏从 DOM 移除，分隔条留在窗缘当把手。 */
  const collapse = await startDrag();
  await collapse(-max);
  await expect(sidebar).toHaveCount(0);
  await expect(splitter).toBeVisible();
  await page.mouse.up();
  await expect(sidebar).toHaveCount(0);
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');

  /* 从窗缘把手拖出：snap 距离内不动，越过即展开到最小宽。 */
  const reveal = await startDrag();
  await reveal(24);
  await expect(sidebar).toHaveCount(0);
  await reveal(25);
  await expectWidth(132);
  await reveal(175);
  await page.mouse.up();
  await expectWidth(175);
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');

  /* 键盘：方向键步进、Home 收起、ArrowRight 从收起展开、Enter 切换。 */
  await splitter.focus();
  await splitter.press('ArrowLeft');
  await expectWidth(159);
  await splitter.press('Home');
  await expect(sidebar).toHaveCount(0);
  await splitter.press('ArrowRight');
  await expectWidth(132);
  await splitter.press('Enter');
  await expect(sidebar).toHaveCount(0);
  await splitter.press('Enter');
  await expectWidth(132);

  /* 顶栏按钮与拖拽用同一份状态。 */
  await toggle.click();
  await expect(sidebar).toHaveCount(0);
  await toggle.click();
  await expectWidth(132);
}

export const codingSidebarResize = {
  name: 'coding-sidebar-resize',
  description: 'cladue 会话侧栏 Finder 式拖拽调宽、snap 收起与键盘调整',
  keys: ['codingSidebarResize.dragAndCollapse'],
  async run(session) {
    await session.openDesktop();
    await session.helpers.launch('cladue');
    const coding = session.helpers.win('coding');
    await checkSidebarDrag(session.page, coding);
    return { codingSidebarResize: { dragAndCollapse: true } };
  }
};
