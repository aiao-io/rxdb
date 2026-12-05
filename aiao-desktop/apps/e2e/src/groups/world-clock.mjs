import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const worldClock = {
  name: 'world-clock',
  description: '验证世界时钟的冬夏时差与存储重试、秒表计圈、计时器暂停与结束、窄屏标签',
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
    const winter = new Date('2026-01-15T12:00:00Z');
    const summer = new Date('2026-07-15T12:00:00Z');
    await page.clock.install({ time: winter });
    await page.clock.setFixedTime(winter);
    await session.openDesktop();
    await helpers.launch('Clock');
    const win = helpers.win('clock');
    const face = offset => win.locator(`[data-ct="${offset}"]`);
    await expect(face(-4.5)).toHaveText(/12:00\s*PM/i);
    await expect(face(0)).toHaveText(/5:30\s*PM/i);
    const hourHand = win.locator('[data-cw="-4.5"] line[stroke-width="4.4"]');
    await expect(hourHand).toHaveAttribute('y2', '25');
    const london = win.locator('.clock-city').filter({ hasText: 'London' });
    await expect(london).toContainText('today · +10:00');
    await page.clock.setFixedTime(summer);
    await expect(face(-4.5)).toHaveText(/1:00\s*PM/i);
    await expect(hourHand).toHaveAttribute('x2', '62.5');
    await expect(london).toContainText('today · +11:00');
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
    const worldTab = win.getByRole('tab', { name: 'World Clock' });
    await worldTab.focus();
    await worldTab.press('ArrowRight');
    await expect(win.getByRole('tab', { name: 'Alarm', exact: true })).toBeFocused();
    await page.keyboard.press('ArrowRight');
    await expect(win.getByRole('tab', { name: 'Stopwatch' })).toHaveAttribute('aria-selected', 'true');
    await page.clock.setSystemTime(summer);
    await page.clock.pauseAt(new Date('2026-07-15T12:05:00Z'));
    const readout = win.getByRole('timer');
    const render = () => page.clock.runFor(20);
    await win.locator('[data-stop-toggle]').click();
    await page.clock.runFor(1240);
    await expect(readout).toHaveText(/^\s*00:01\.2[2-4]\s*$/);
    await win.locator('[data-stop-lap]').click();
    await page.clock.runFor(1200);
    await win.locator('[data-stop-lap]').click();
    await render();
    await expect(win.getByRole('row').nth(1).getByRole('cell').nth(1)).toHaveText('00:01.20');
    await win.locator('[data-stop-toggle]').click();
    await page.clock.runFor(1000);
    await expect(readout).toHaveText('00:02.46');
    await win.locator('[data-stop-reset]').click();
    await render();
    await expect(readout).toHaveText('00:00.00');
    await expect(win.getByRole('cell')).toHaveCount(0);
    await win.locator('[data-ctab="timer"]').click();
    await render();
    const duration = win.locator('[data-timer-input]');
    await duration.fill('1:99');
    await win.locator('[data-timer-start]').click();
    await render();
    await expect(duration).toHaveAttribute('aria-invalid', 'true');
    await duration.fill('0:04');
    await duration.press('Enter');
    await render();
    await expect(readout).toHaveText('0:04');
    await page.clock.runFor(1100);
    await win.getByRole('button', { name: 'Pause', exact: true }).click();
    await render();
    await expect(readout).toHaveText('0:03');
    await page.clock.runFor(10_000);
    await expect(readout).toHaveText('0:03');
    await expect(page.locator('[data-nb-title]', { hasText: 'Timer finished' })).toHaveCount(0);
    await win.getByRole('button', { name: 'Resume', exact: true }).click();
    await win.locator('[data-ctab="world"]').click();
    await page.clock.runFor(3000);
    const banner = page.locator('[data-nb-title]', { hasText: 'Timer finished' });
    await expect
      .poll(async () => {
        await render();
        return banner.isVisible();
      })
      .toBe(true);
    await win.locator('[data-ctab="timer"]').click();
    await render();
    await expect(readout).toHaveText('0:00');
    await expect(win.getByRole('status')).toHaveText('Timer finished');
    await win.getByRole('button', { name: 'Done', exact: true }).click();
    await render();
    await win.locator('[data-timer-start]').click();
    await render();
    await win.locator('[data-timer-cancel]').click();
    await render();
    await expect(duration).toHaveValue('0:04');
    await page.clock.resume();
    await helpers.closeAll();
    await page.setViewportSize({ width: 390, height: 680 });
    await helpers.launch('Clock');
    const view = win.getByRole('combobox', { name: 'Clock', exact: true });
    await expect(view).toBeInViewport({ ratio: 1 });
    await expect(view.getByRole('option')).toHaveText(['World Clock', 'Alarm', 'Stopwatch', 'Timer']);
    await expect(view).toHaveValue('world');
    await expect(win.getByRole('tab')).toHaveCount(0);
    await view.selectOption('timer');
    await expect(win.locator('[data-timer-input]')).toBeVisible();
    await view.selectOption('world');
    await expect(face(-4.5)).toBeVisible();
    return { worldClock: { winter: true, summer: true, cityRetry: true, stopwatch: true, countdown: true } };
  }
};
