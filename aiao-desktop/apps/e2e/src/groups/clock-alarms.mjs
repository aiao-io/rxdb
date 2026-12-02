import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const clockAlarms = {
  name: 'clock-alarms',
  description: '闹钟写入失败可见，重试持久化，切换与删除失败保持已保存值',
  keys: ['clockAlarms.retry', 'clockAlarms.reload', 'clockAlarms.failedToggle'],
  async run(session) {
    const { helpers } = session;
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
    const time = win.locator('[data-calarm-time]');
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
    await win.locator('.tl .c').click();
    await session.reloadDesktop();
    await show();
    await expect(toggle).toBeChecked();
    await reject('UPDATE');
    await toggle.click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(toggle).toBeChecked();
    await sql('DROP TRIGGER reject_alarm_UPDATE');
    await toggle.click();
    await expect(toggle).not.toBeChecked();
    await win.locator('[data-alarm] button:not([role=switch])').click();
    await expect(toggle).toHaveCount(0);
    return { clockAlarms: { retry: true, reload: true, failedToggle: true } };
  }
};
