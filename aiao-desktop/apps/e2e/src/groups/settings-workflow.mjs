import { expect as playwrightExpect } from 'playwright/test';

import { surgery } from '../harness/database.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

export const settingsWorkflow = {
  name: 'settings-workflow',
  description: 'Settings 本地分区搜索、空结果、分区选择与账户退出',
  keys: [
    'settingsWorkflow.initialSections',
    'settingsWorkflow.searchesBySection',
    'settingsWorkflow.emptySearch',
    'settingsWorkflow.clearsSearch',
    'settingsWorkflow.sectionFollowsSelection',
    'settingsWorkflow.preferenceRetry',
    'settingsWorkflow.panelWrites',
    'settingsWorkflow.noDeviceScopeHint',
    'settingsWorkflow.notificationWriteRetry',
    'settingsWorkflow.accountMenu',
    'settingsWorkflow.accountMenuKeyboard',
    'settingsWorkflow.signOutConfirmCancel',
    'settingsWorkflow.muteSwitchMutesSystem',
    'settingsWorkflow.signOutErasesAndReloads'
  ],
  async run(session) {
    const { helpers, page } = session;
    const result = traced('settings-workflow');

    await session.openDesktop();
    await helpers.closeAll();
    await helpers.launch('Settings');

    const window = helpers.win('settings');
    await expect(window).toBeVisible();
    await expect(window).not.toHaveClass(/opening/);

    const search = window.getByRole('textbox', { name: 'Search settings', exact: true });
    const rows = () => window.locator('[data-sec]');
    const title = window.locator('[data-sttitle]');

    await expect(rows()).toHaveCount(13);
    result.initialSections = true;

    await search.fill('Network');
    await expect(rows()).toHaveCount(1);
    await expect(rows().first()).toContainText('Network');
    await rows().first().click();
    await expect(title).toHaveText('Network');
    result.searchesBySection = true;

    await search.fill('missing');
    await expect(rows()).toHaveCount(0);
    await expect(window.locator('[data-settings-empty]')).toHaveText('No matching settings');
    result.emptySearch = true;

    await search.fill('');
    await expect(rows()).toHaveCount(13);
    result.clearsSearch = true;

    await rows().filter({ hasText: 'General' }).click();
    await expect(title).toHaveText('General');
    result.sectionFollowsSelection = true;

    await window.locator('[data-sec="wifi"]').click();
    const network = 'CoffeeHouse Guest';
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    for (const operation of ['INSERT', 'UPDATE']) {
      await sql(
        `CREATE TRIGGER reject_settings_${operation} BEFORE ${operation} ON "desktop$system_preference" WHEN NEW.key = 'system:settings' BEGIN SELECT RAISE(ABORT,'settings write refused'); END`
      );
    }
    await window.locator(`[data-net="${network}"]`).click();
    const unsaved = window.locator('[data-settings-unsaved]');
    await expect(unsaved).toContainText('could not be saved');
    for (const operation of ['INSERT', 'UPDATE']) await sql(`DROP TRIGGER reject_settings_${operation}`);
    await unsaved.getByRole('button', { name: 'Try Again' }).press('Enter');
    await expect
      .poll(() =>
        surgery(
          session,
          async db =>
            (
              await db.shell.rows(
                `SELECT json_extract(value, '$.wifiName') FROM "desktop$system_preference" WHERE key = 'system:settings'`
              )
            )[0]?.[0]
        )
      )
      .toBe(network);
    await page.reload();
    await helpers.restored();
    if (!(await window.count())) await helpers.launch('Settings');
    await window.locator('[data-sec="wifi"]').click();
    await expect(window.locator('app-wifi-pane .st-group').nth(1)).toContainText(network);
    result.preferenceRetry = true;

    await window.locator('[data-sec="notifications"]').click();
    for (const operation of ['INSERT', 'UPDATE']) {
      await sql(
        `CREATE TRIGGER reject_notification_${operation} BEFORE ${operation} ON "desktop$system_preference" WHEN NEW.key = 'focus:dnd' BEGIN SELECT RAISE(ABORT,'DND write refused'); END`
      );
    }
    const dnd = window.getByRole('switch', { name: 'Do Not Disturb' });
    await dnd.press('Enter');
    await expect(window.getByRole('alert')).toContainText('could not be saved');
    await expect(dnd).toHaveAttribute('aria-checked', 'false');
    for (const operation of ['INSERT', 'UPDATE']) await sql(`DROP TRIGGER reject_notification_${operation}`);
    await dnd.press('Space');
    await expect(dnd).toHaveAttribute('aria-checked', 'true');
    await expect(window.getByRole('alert')).toHaveCount(0);
    result.notificationWriteRetry = true;

    const select = id => window.locator(`[data-sec="${id}"]`).click();
    await select('bluetooth');
    const bluetooth = window.getByRole('switch', { name: 'Bluetooth', exact: true });
    await expect(bluetooth).toBeChecked();
    await expect(bluetooth).toHaveAttribute('tabindex', '0');
    await bluetooth.press('Space');
    await expect(bluetooth).not.toBeChecked();
    await bluetooth.press('Enter');
    await expect(bluetooth).toBeChecked();
    for (const [section, selector] of [
      ['appearance', '[data-accent="green"]'],
      ['dock', '[data-k="ind"]'],
      ['displays', '[data-k="tt"]'],
      ['sound', '[data-k="ui"]'],
      ['bluetooth', '[data-k="bt"]'],
      ['battery', '[data-k="obc"]'],
      ['wallpaper', '[data-wp="forest"]']
    ]) {
      await select(section);
      await window.locator(selector).click();
    }
    await expect
      .poll(() =>
        surgery(session, async db =>
          JSON.parse(
            (await db.shell.rows(`SELECT value FROM "desktop$system_preference" WHERE key = 'system:settings'`))[0][0]
          )
        )
      )
      .toMatchObject({
        accent: 'green',
        dockShowIndicators: false,
        trueTone: false,
        uiSounds: false,
        bluetooth: false,
        optimisedCharging: false,
        wallpaper: 'forest'
      });
    result.panelWrites = true;
    for (const section of ['wifi', 'bluetooth', 'network', 'general', 'displays', 'sound', 'battery', 'privacy']) {
      await select(section);
      await expect(window.locator('[data-stbody]')).not.toContainText('Device information is simulated');
    }
    result.noDeviceScopeHint = true;

    /* 头像账户详情页（ADESK-US-131）：点头像进 Apple Account 分区，内容信息在上、退出按钮在页尾。 */
    const account = window.locator('[data-account]');
    await account.click();
    await expect(title).toHaveText('Apple Account');
    await expect(window.locator('[data-account-pane]')).toBeVisible();
    await expect(window.locator('[data-account-pane]')).toContainText('Sign-In & Security');
    await expect(window.locator('[data-account-signout]')).toBeVisible();
    result.accountMenu = true;

    /* 键盘路径：焦点在头像行上按 Enter 同样进入账户页。 */
    await rows().filter({ hasText: 'General' }).click();
    await expect(title).toHaveText('General');
    await account.focus();
    await page.keyboard.press('Enter');
    await expect(title).toHaveText('Apple Account');
    result.accountMenuKeyboard = true;

    /* Sign Out… 先要确认：取消不改变任何数据，页面留在原地。 */
    await window.locator('[data-account-signout]').click();
    await expect(window.locator('[data-account-warning]')).toContainText('permanently removed');
    await window.locator('[data-account-cancel]').click();
    await expect(window.locator('[data-account-warning]')).toHaveCount(0);
    result.signOutConfirmCancel = true;

    /* Mute 开关写回系统的静音状态：菜单栏音量图标跟着变，最后停在静音（后面退出用「数据被清掉」验证）。 */
    await rows().filter({ hasText: 'Sound' }).click();
    await expect(title).toHaveText('Sound');
    const mute = window.locator('[data-k="mute"]');
    const volume = page.locator('[data-st="vol"]');
    const slider = window.getByRole('slider', { name: 'Output volume', exact: true });
    await slider.press('Home');
    await expect(slider).toHaveAttribute('aria-valuetext', '0%');
    await slider.press('ArrowRight');
    await expect(slider).toHaveAttribute('aria-valuetext', '5%');
    await slider.press('PageUp');
    await expect(slider).toHaveAttribute('aria-valuetext', '15%');
    await expect(mute).not.toHaveClass(/\bon\b/);
    await mute.click();
    await expect(mute).toHaveClass(/\bon\b/);
    await expect(volume).toHaveAttribute('aria-label', 'Sound, muted');
    await mute.click();
    await expect(mute).not.toHaveClass(/\bon\b/);
    await expect(volume).toHaveAttribute('aria-label', /^Sound, \d+%$/);
    await mute.click();
    await expect(volume).toHaveAttribute('aria-label', 'Sound, muted');
    result.muteSwitchMutesSystem = true;

    /* 退出：确认后抹掉全部本地数据并刷新页面，新的桌面回到默认状态（刚开的静音随数据一起没了）。 */
    await account.click();
    await expect(title).toHaveText('Apple Account');
    await window.locator('[data-account-signout]').click();
    const confirm = window.locator('[data-account-confirm]');
    await expect(confirm).toBeVisible();
    const reloaded = page.waitForEvent('domcontentloaded');
    await confirm.click();
    await reloaded;
    await helpers.win('finder').waitFor();
    await expect(page.locator('[data-st="vol"]')).toHaveAttribute('aria-label', /^Sound, \d+%$/);
    result.signOutErasesAndReloads = true;

    await helpers.closeAll();
    return { settingsWorkflow: result };
  }
};
