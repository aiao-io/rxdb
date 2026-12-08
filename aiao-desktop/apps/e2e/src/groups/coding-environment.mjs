import { expect as playwrightExpect } from 'playwright/test';

const expect = playwrightExpect.configure({ timeout: 5_000 });

async function openEnvironmentMenu(page, coding) {
  const row = coding.locator('.endpoint .env');
  await expect(row).toBeVisible();
  await row.click();
  return page.locator('.pop[role="menu"]');
}

export const codingEnvironment = {
  name: 'coding-environment',
  description: 'cladue 侧栏环境行：点开环境列表、最下面新建环境、本地/远程选择与登记远程机器',
  keys: ['codingEnvironment.menuAndNewEnvironment', 'codingEnvironment.registerRemote'],
  async run(session) {
    const { page } = session;
    await session.openDesktop();
    await session.helpers.launch('cladue');
    const coding = session.helpers.win('coding');

    /* 环境行显示本机（This computer）与连接状态，点开是环境列表，最下面是 New environment。 */
    const row = coding.locator('.endpoint .env');
    await expect(row).toContainText('This computer');
    await expect(row.locator('.env-status')).toContainText('Disconnected');
    await expect(row).toHaveAttribute('aria-haspopup', 'menu');
    let menu = await openEnvironmentMenu(page, coding);
    await expect(menu.locator('[data-act="local"]')).toBeVisible();
    await expect(menu.locator('[data-act="local"]')).toHaveClass(/on/);
    await expect(menu.locator('[data-act="new-environment"]')).toBeVisible();

    /* New environment → 选 Use this computer：对话框关闭，留在本机配对表单。 */
    await menu.locator('[data-act="new-environment"]').click();
    const dialog = coding.locator('[role="dialog"][aria-label="New environment"]');
    await expect(dialog).toBeVisible();
    await expect(dialog).toContainText('Use this computer');
    await expect(dialog).toContainText('Register a remote machine');
    await dialog.getByRole('button', { name: 'Use this computer' }).click();
    await expect(dialog).toHaveCount(0);

    /* New environment → 登记远程机器：登记后新目标出现在配对目标选项与环境列表里。 */
    menu = await openEnvironmentMenu(page, coding);
    await menu.locator('[data-act="new-environment"]').click();
    await expect(dialog).toBeVisible();
    await dialog.getByRole('button', { name: 'Register a remote machine' }).click();
    const form = dialog.locator('form');
    await expect(form).toBeVisible();
    await form.locator('input[name="name"]').fill('E2E Box');
    await form.locator('input[name="system"]').fill('macOS');
    await form.locator('input[name="address"]').fill('https://e2e-box.example');
    await form.locator('input[name="cap"][value="coding"]').check();
    await form.locator('input[name="authorized"]').check();
    await form.getByRole('button', { name: 'Register target' }).click();
    await expect(dialog).toHaveCount(0);
    const targetSelect = coding.locator('.pairing-form .coding-select-trigger');
    await targetSelect.click();
    await expect(page.locator('[uiSelectItem]', { hasText: 'E2E Box' })).toBeVisible();
    await page.keyboard.press('Escape');
    menu = await openEnvironmentMenu(page, coding);
    await expect(menu.locator('[data-act^="target:"]')).toContainText('E2E Box');

    return {
      codingEnvironment: {
        menuAndNewEnvironment: true,
        registerRemote: true
      }
    };
  }
};
