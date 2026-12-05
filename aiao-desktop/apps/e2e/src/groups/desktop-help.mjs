import AxeBuilder from '@axe-core/playwright';
import { expect } from 'playwright/test';

export const desktopHelp = {
  name: 'desktop-help',
  description: '无需外部服务的桌面帮助：从菜单搜索、区分数据和权限范围、用键盘关闭并返回工作窗口',
  keys: [
    'desktopHelp.disclosure',
    'desktopHelp.menuSearch',
    'desktopHelp.emptyAndRecover',
    'desktopHelp.keyboard',
    'desktopHelp.noViolations'
  ],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    const menu = page.getByRole('menubar').getByRole('menuitem', { name: 'Help', exact: true });
    await menu.click();
    const search = page.getByRole('menu').getByRole('textbox', { name: 'Search' });
    await search.fill('clipboard');
    await search.press('Enter');
    const panel = page.getByRole('dialog', { name: 'Desktop Help', exact: true });
    await expect(panel).toBeVisible();
    const filter = panel.getByRole('searchbox', { name: 'Search help' });
    await expect(filter).toHaveValue('clipboard');
    await expect(filter).toBeFocused();
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(['Permissions']);
    await filter.fill('no-such-topic');
    await expect(panel.getByRole('status')).toHaveText('No matching topics. Try a different word.');
    await filter.fill('');
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText([
      'Local files and backups',
      'Erase or reset',
      'Remote data',
      'Permissions',
      'Keyboard and menu alternatives'
    ]);
    for (const text of ['Disk Utility', 'Sign Out', 'External Content', 'clipboard', 'Launchpad'])
      await expect(panel).toContainText(text);
    const { violations } = await new AxeBuilder({ page }).include('app-desktop-help').analyze();
    await filter.press('Escape');
    await expect(panel).toBeHidden();
    await helpers.launch('Notes');
    await expect(helpers.win('notes').locator('app-notes')).toBeVisible();
    await expect(page.locator('#lpad')).toHaveCount(0);
    await menu.focus();
    await menu.press('Enter');
    await page.getByRole('menuitem', { name: 'Keyboard Shortcuts', exact: true }).press('Enter');
    await expect(panel.getByRole('heading', { level: 3 })).toHaveText(['Keyboard and menu alternatives']);
    await panel.getByRole('button', { name: 'Done' }).press('Enter');
    await expect(panel).toBeHidden();
    await expect.poll(() => helpers.win('notes').evaluate(el => el.contains(document.activeElement))).toBe(true);
    return {
      desktopHelp: {
        disclosure: true,
        menuSearch: true,
        emptyAndRecover: true,
        keyboard: true,
        noViolations: violations.map(v => v.id)
      }
    };
  }
};
