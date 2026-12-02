import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const worldClock = {
  name: 'world-clock',
  description: '指定设备时区验证城市指针、冬夏数字时间、城市存储失败与重试、秒表与计时器',
  context: { timezoneId: 'Pacific/Honolulu' },
  keys: [
    'worldClock.winter',
    'worldClock.summer',
    'worldClock.cityRetry',
    'worldClock.stopwatch',
    'worldClock.countdown'
  ],
  async run(session) {
    const { page, helpers } = session;
    await page.clock.setFixedTime(new Date('2026-01-15T12:00:00Z'));
    await session.openDesktop();
    await helpers.launch('Clock');
    const win = helpers.win('clock');
    const face = offset => win.locator(`[data-ct="${offset}"]`);
    await expect(face(-4.5)).toHaveText(/12:00\s*PM/i);
    await expect(face(0)).toHaveText(/5:30\s*PM/i);
    const hourHand = win.locator('[data-cw="-4.5"] line[stroke-width="4.4"]');
    await expect(hourHand).toHaveAttribute('y2', '25');
    await page.clock.setFixedTime(new Date('2026-07-15T12:00:00Z'));
    await expect(face(-4.5)).toHaveText(/1:00\s*PM/i);
    await expect(hourHand).toHaveAttribute('x2', '62.5');
    const city = 'New York';
    const addCity = async () => {
      await win.locator('[data-cadd]').click();
      await page.getByRole('menuitem', { name: city, exact: true }).click();
    };
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    await sql(
      `CREATE TRIGGER reject_city BEFORE INSERT ON "desktop$world_clock" WHEN NEW.city = 'New York' BEGIN SELECT RAISE(ABORT,'city write failed'); END`
    );
    await addCity();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(face(-9.5)).toHaveCount(0);
    await sql('DROP TRIGGER reject_city');
    await addCity();
    await expect(face(-9.5)).toHaveText(/8:00\s*AM/i);
    await sql(
      `CREATE TRIGGER reject_delete_city BEFORE DELETE ON "desktop$world_clock" WHEN OLD.city = 'New York' BEGIN SELECT RAISE(ABORT,'city delete failed'); END`
    );
    const remove = win.getByRole('button', { name: /Remove New York/i });
    await remove.click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(face(-9.5)).toBeVisible();
    await sql('DROP TRIGGER reject_delete_city');
    await remove.click();
    await expect(face(-9.5)).toHaveCount(0);
    await win.locator('[data-ctab="stopwatch"]').click();
    await win.locator('[data-stop-toggle]').click();
    await page.clock.setFixedTime(new Date('2026-07-15T12:00:03Z'));
    await expect(win.getByRole('timer')).toHaveText('00:03.0');
    await win.locator('[data-stop-toggle]').click();
    await win.locator('[data-stop-reset]').click();
    await expect(win.getByRole('timer')).toHaveText('00:00.0');
    await win.locator('[data-ctab="timer"]').click();
    const duration = win.locator('[data-timer-input]');
    await duration.fill('1:99');
    await win.locator('[data-timer-start]').click();
    await expect(duration).toHaveAttribute('aria-invalid', 'true');
    await duration.fill('0:04');
    await win.locator('[data-timer-start]').click();
    await expect(win.getByRole('timer')).toHaveText('0:04');
    await win.locator('[data-timer-cancel]').click();
    await expect(duration).toHaveValue('0:04');
    return { worldClock: { winter: true, summer: true, cityRetry: true, stopwatch: true, countdown: true } };
  }
};
