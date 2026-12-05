import { expect } from 'playwright/test';

export const appleMenu = {
  name: 'apple-menu',
  description: '关于本机、强制退出和关机确认的外观与操作',
  keys: ['appleMenuDialogs.about', 'appleMenuDialogs.forceQuit', 'appleMenuDialogs.shutdown'],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    await helpers.closeAll();
    const apple = page.getByRole('menuitem', { name: 'Apple', exact: true });
    const choose = async name => {
      await apple.click();
      await page.getByRole('menuitem', { name, exact: true }).click();
    };

    await choose('System Settings…');
    const settings = helpers.win('settings');
    await expect(settings.locator('app-appearance-pane')).toBeVisible();
    await choose('About This Mac');
    const about = helpers.win('about');
    await expect(about.getByRole('heading', { name: 'Aiao Desktop', exact: true })).toBeVisible();
    await expect(about.getByText('Web edition', { exact: true })).toBeVisible();
    await expect(about.getByText('Operating system', { exact: true })).toBeVisible();
    const display = await page.evaluate(() => `${screen.width} × ${screen.height} CSS px`);
    await expect(about.getByText(display, { exact: true })).toBeVisible();
    await expect(about.getByText(/serial number|Apple M4 Max|120 Hz|one HTML file/i)).toHaveCount(0);
    await expect(about.getByRole('button', { name: /System Report|External Content/ })).toHaveCount(0);
    await expect(about).toHaveCSS('backdrop-filter', /blur\(/);
    await about.getByRole('button', { name: 'More Info…' }).click();
    await expect(settings.locator('app-general-pane')).toBeVisible();
    await expect(settings).toHaveCount(1);
    await helpers.closeAll();

    await helpers.launch('Calculator');
    const calculator = helpers.win('calculator');
    await expect(calculator.locator('app-calculator')).toBeVisible();
    await helpers.launch('Notes');
    const notes = helpers.win('notes');
    await expect(notes.locator('app-notes')).toBeVisible();
    await choose('Force Quit…');
    const force = page.getByRole('dialog', { name: 'Force Quit Applications' });
    await expect(force.getByRole('heading', { name: 'Force Quit Applications' })).toBeVisible();
    const selection = force.getByRole('radio', { name: 'Calculator', exact: true });
    const front = force.getByRole('radio', { name: 'Notes', exact: true });
    await expect(front).toBeFocused();
    await front.press('ArrowUp');
    await expect(selection).toBeChecked();
    await expect(calculator).toBeVisible();
    await force.getByRole('button', { name: 'Force Quit', exact: true }).click();
    await expect(force).toBeHidden();
    await expect(calculator).toBeHidden();
    await expect(notes).toBeVisible();

    await choose('Shut Down…');
    const shutdown = page.getByRole('alertdialog', { name: 'Are you sure you want to shut down Aiao Desktop?' });
    await expect(shutdown).toBeVisible();
    await expect(shutdown).toHaveCSS('backdrop-filter', /blur\(/);
    await expect(shutdown.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(shutdown).toBeHidden();
    await expect(notes).toBeVisible();
    await choose('Shut Down…');
    await shutdown.getByRole('button', { name: 'Shut Down', exact: true }).click();
    await expect(shutdown).toBeHidden();
    await expect(page.getByRole('button', { name: 'Start up', exact: true })).toBeVisible();
    return { appleMenuDialogs: { about: true, forceQuit: true, shutdown: true } };
  }
};
