import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const localFaceTime = {
  name: 'local-facetime',
  description: '本地 FaceTime 演示：不接入设备或联系人，写入失败保留名字和计时，可重试',
  keys: [
    'localFaceTime.scope',
    'localFaceTime.createRecovery',
    'localFaceTime.durationRecovery',
    'localFaceTime.noDeviceOrCall'
  ],
  async run(session) {
    const { page, helpers } = session;
    const table = '"desktop$facetime_call"';
    const exec = statement => surgery(session, db => db.shell.execute(statement));
    await session.openDesktop();
    await helpers.launch('FaceTime');
    const app = helpers.win('facetime');
    await expect(app.getByRole('button', { name: 'New Practice Call' })).toBeVisible();
    await expect(app).not.toContainText('Local simulation.');
    await page.evaluate(() => {
      window.__ftDevices = [];
      for (const [target, key] of [
        [navigator.mediaDevices, 'getUserMedia'],
        [window, 'RTCPeerConnection']
      ]) {
        Object.defineProperty(target, key, {
          configurable: true,
          value: function () {
            window.__ftDevices.push(key);
            throw new Error('Unexpected device or call access');
          }
        });
      }
    });
    const requests = [];
    page.on('request', r => {
      if ((r.url() + ' ' + (r.postData() ?? '')).includes('test-contact-440')) requests.push(r.method());
    });
    await app.locator('[data-ftnew]').click();
    const form = page.getByRole('dialog', { name: 'New practice call' });
    await expect(form).not.toContainText('Local simulation.');
    const name = form.getByRole('textbox', { name: 'Name for this local record' });
    await name.fill('test-contact-440');
    await exec(
      `CREATE TRIGGER fail_ft_insert BEFORE INSERT ON ${table} BEGIN SELECT RAISE(ABORT,'simulated write failure'); END`
    );
    await name.press('Enter');
    await expect(form.getByRole('alert')).toContainText('Try again');
    await expect(name).toHaveValue('test-contact-440');
    await exec('DROP TRIGGER fail_ft_insert');
    await name.press('Enter');
    await expect(form).toBeHidden();
    await expect(app.locator('[data-fttimer]')).toBeVisible();
    await app.locator('[data-ftmute]').click();
    await expect(app.locator('[data-ftmute]')).toHaveAttribute('aria-pressed', 'true');
    await app.locator('[data-ftcam]').click();
    await expect(app.locator('[data-ftcam]')).toHaveAttribute('aria-pressed', 'true');
    await expect(app.locator('[data-fttimer]')).not.toHaveText('0:00');
    await exec(
      `CREATE TRIGGER fail_ft_update BEFORE UPDATE ON ${table} BEGIN SELECT RAISE(ABORT,'simulated write failure'); END`
    );
    await app.locator('[data-ftend]').click();
    await expect(app.getByRole('alert')).toContainText('Try again');
    await exec('DROP TRIGGER fail_ft_update');
    await app.getByRole('button', { name: 'Retry saving record' }).click();
    await expect(app.getByRole('alert')).toHaveCount(0);
    const rows = await surgery(session, db =>
      db.shell.rows(`SELECT duration FROM ${table} WHERE name = ?`, ['test-contact-440'])
    );
    expect(rows).toHaveLength(1);
    expect(Number(rows[0][0])).toBeGreaterThan(0);
    expect(requests).toEqual([]);
    expect(await page.evaluate(() => window.__ftDevices)).toEqual([]);
    return { localFaceTime: { scope: true, createRecovery: true, durationRecovery: true, noDeviceOrCall: true } };
  }
};
