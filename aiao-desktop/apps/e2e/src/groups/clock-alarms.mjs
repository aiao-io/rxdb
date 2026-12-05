import AxeBuilder from '@axe-core/playwright';
import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

/** 时钟标签与闹钟表单的键盘和无障碍树检查（ADESK-US-108）。 */
export async function checkClockAccessibility(session) {
  const { page, helpers } = session;
  await helpers.closeAll();
  await helpers.launch('Clock');
  const win = helpers.win('clock');
  const world = win.getByRole('tab', { name: 'World Clock' });
  const alarm = win.getByRole('tab', { name: 'Alarm', exact: true });
  await world.focus();
  await world.press('ArrowRight');
  await expect(alarm).toBeFocused();
  await expect(alarm).toHaveAttribute('aria-selected', 'true');
  await expect(win.getByRole('tabpanel', { name: 'Alarm' })).toBeVisible();
  const add = win.getByRole('button', { name: 'Add Alarm', exact: true });
  await page.keyboard.press('Tab');
  await expect(add).toBeFocused();
  await page.keyboard.press('Enter');
  const dialog = win.getByRole('dialog', { name: 'Add Alarm', exact: true });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByLabel('Alarm time')).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Save', exact: true })).toBeFocused();
  const axe = await new AxeBuilder({ page }).include('.clock-sheet').analyze();
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(add).toBeFocused();
  await helpers.closeAll();
  return { keyboardControls: true, noViolations: axe.violations.map(violation => violation.id) };
}

export const clockAlarms = {
  name: 'clock-alarms',
  description: '闹钟新增与编辑可重试并持久化，到点可见通知，开关失败保留已保存值',
  context: { timezoneId: 'Etc/UTC' },
  keys: ['clockAlarms.retry', 'clockAlarms.reload', 'clockAlarms.failedToggle'],
  async run(session) {
    const { page, helpers } = session;
    await page.clock.setFixedTime(new Date('2026-01-15T06:00:00Z'));
    await session.openDesktop();
    const win = helpers.win('clock');
    const show = async () => {
      await helpers.launch('Clock');
      await win.locator('[data-ctab="alarm"]').click();
    };
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    const reject = verb =>
      sql(
        `CREATE TRIGGER reject_alarm_${verb} BEFORE ${verb} ON "desktop$system_preference" WHEN NEW.key = 'clock:alarms' BEGIN SELECT RAISE(ABORT,'alarm write failed'); END`
      );
    await show();
    await reject('INSERT');
    await reject('UPDATE');
    const add = win.getByRole('button', { name: 'Add Alarm', exact: true });
    const time = win.locator('[data-calarm-time]');
    await add.click();
    await time.fill('07:18');
    await win.locator('[data-calarm-add]').click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(time).toHaveValue('07:18');
    await expect(win.locator('[data-alarm]')).toHaveCount(0);
    await sql('DROP TRIGGER reject_alarm_INSERT');
    await sql('DROP TRIGGER reject_alarm_UPDATE');
    await win.locator('[data-calarm-add]').click();
    const toggle = win.getByRole('switch');
    await expect(toggle).toHaveCount(1);
    await win.getByRole('button', { name: 'Edit alarm at 7:18 AM' }).click();
    await time.fill('');
    await win.locator('[data-calarm-add]').click();
    await expect(time).toHaveAttribute('aria-invalid', 'true');
    await time.fill('09:41');
    await win.getByRole('textbox', { name: 'Label', exact: true }).fill('Coffee');
    await win.locator('[data-calarm-add]').click();
    await expect(win.locator('[data-alarm]')).toHaveCount(1);
    await expect(win.getByRole('button', { name: 'Edit alarm at 9:41 AM' })).toContainText('Coffee');
    await win.locator('.tl .c').click();
    await session.reloadDesktop();
    await show();
    await expect(toggle).toBeChecked();
    await expect(win.getByRole('button', { name: 'Edit alarm at 9:41 AM' })).toContainText('Coffee');
    await page.clock.setFixedTime(new Date('2026-01-15T09:41:00Z'));
    await expect(page.locator('[data-nb-title]', { hasText: 'Coffee' })).toBeVisible();
    await reject('UPDATE');
    await toggle.click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(toggle).toBeChecked();
    await sql('DROP TRIGGER reject_alarm_UPDATE');
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await win.getByRole('button', { name: 'Delete alarm at 9:41 AM' }).click();
    await expect(toggle).toHaveCount(0);
    return { clockAlarms: { retry: true, reload: true, failedToggle: true } };
  }
};
