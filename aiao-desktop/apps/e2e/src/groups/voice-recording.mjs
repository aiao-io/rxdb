import { expect } from 'playwright/test';
import { surgery } from '../harness/database.mjs';

export const voiceRecording = {
  name: 'voice-recording',
  description: '语音备忘录：拒绝/取消授权，浏览器实际编码，写失败后重试、重开解码播放',
  keys: [
    'voiceRecording.consent',
    'voiceRecording.cleanup',
    'voiceRecording.minimizeDiscard',
    'voiceRecording.diskRetry',
    'voiceRecording.replay',
    'voiceRecording.search'
  ],
  async run(session) {
    const { page, helpers } = session;
    await page.addInitScript(() => {
      const harness = { calls: 0, mode: 'deny', tracks: [] };
      window.__memoMic = harness;
      MediaDevices.prototype.getUserMedia = async options => {
        harness.calls++;
        if (options.video || !options.audio) throw new Error('Unexpected media request');
        if (harness.mode === 'deny') throw new DOMException('Denied by test', 'NotAllowedError');
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const dest = ctx.createMediaStreamDestination();
        osc.connect(dest);
        osc.start();
        const running = ctx.resume();
        if (harness.mode === 'hold') await new Promise(r => (harness.release = r));
        await running;
        harness.tracks.push(...dest.stream.getTracks());
        return dest.stream;
      };
    });
    await session.openDesktop();
    await helpers.launch('Voice Memos');
    const win = helpers.win('voice');
    const btn = name => win.getByRole('button', { name, exact: true });
    const sql = statement => surgery(session, db => db.shell.execute(statement));
    await expect(win.getByRole('heading', { name: 'All Recordings' })).toBeVisible();
    await expect(btn('Record')).toBeVisible();
    expect(await page.evaluate(() => window.__memoMic.calls)).toBe(0);
    await btn('Record').click();
    await expect(win.getByRole('alert')).toContainText('Microphone access was denied');
    await page.evaluate(() => (window.__memoMic.mode = 'hold'));
    await btn('Record').click();
    await btn('Cancel request').click();
    await page.evaluate(() => window.__memoMic.release());
    await expect.poll(() => page.evaluate(() => window.__memoMic.tracks[0]?.readyState)).toBe('ended');
    await page.evaluate(() => (window.__memoMic.mode = 'audio'));
    await btn('Record').click();
    await expect(btn('Stop recording')).toBeVisible();
    await expect.poll(() => win.locator('[data-record-elapsed]').textContent()).not.toBe('0:00');
    await expect
      .poll(() =>
        win.locator('.waveform.live span').evaluateAll(bars => bars.some(bar => parseFloat(bar.style.height) > 0))
      )
      .toBe(true);
    await win.locator('.tl .m').click();
    await expect.poll(() => page.evaluate(() => window.__memoMic.tracks.at(-1)?.readyState)).toBe('ended');
    await page.locator('#dock .di[data-app="voice"]').click();
    const title = win.getByRole('textbox', { name: 'Recording name' });
    await title.fill('B04 discarded');
    await btn('Discard recording').click();
    await expect(btn('Record')).toBeVisible();
    expect(
      await surgery(session, db =>
        db.shell.rows(`SELECT COUNT(*) FROM "desktop$desktop_file" WHERE name LIKE 'B04 discarded.%'`)
      )
    ).toEqual([[0]]);
    await win.getByRole('button', { name: /Standup notes/ }).click();
    await expect(win).toContainText('This older listing has no audio file');
    await expect(win.locator('audio')).toHaveCount(0);
    await btn('Record').click();
    await expect.poll(() => win.locator('[data-record-elapsed]').textContent()).not.toBe('0:00');
    await btn('Stop recording').click();
    await title.fill('B04 tone');
    const preview = win.locator('audio[aria-label="Preview recording"]');
    await expect(preview).toBeVisible();
    await expect.poll(() => preview.evaluate(el => el.readyState)).toBeGreaterThan(1);
    await expect
      .poll(() => page.evaluate(() => window.__memoMic.tracks.every(track => track.readyState === 'ended')))
      .toBe(true);
    await sql(
      `CREATE TRIGGER reject_voice_file BEFORE INSERT ON "desktop$desktop_file" WHEN NEW.name LIKE 'B04 tone.%' BEGIN SELECT RAISE(ABORT,'test write rejected'); END`
    );
    await btn('Save recording').click();
    await expect(win.getByRole('alert')).toContainText('Try again');
    await expect(title).toHaveValue('B04 tone');
    await win.locator('.tl .c').click();
    await expect(win.getByRole('alert')).toContainText('Save or discard this recording before closing.');
    await expect(title).toBeVisible();
    const draftSource = await preview.getAttribute('src');
    expect(draftSource).toMatch(/^blob:/u);
    await sql('DROP TRIGGER reject_voice_file');
    await btn('Save recording').click();
    const recording = win.getByRole('button', { name: /^B04 tone\./u });
    const audio = win.locator('audio[controls][aria-label^="B04 tone."]');
    await expect(title).toHaveCount(0);
    await expect(recording).toHaveAttribute('aria-pressed', 'true');
    await expect(preview).toHaveCount(0);
    await expect(audio).toBeVisible();
    await expect(audio).toHaveAttribute('src', /^blob:/u);
    await expect(audio).not.toHaveAttribute('src', draftSource);
    await expect.poll(() => audio.evaluate(el => el.readyState)).toBeGreaterThan(1);
    await expect
      .poll(() =>
        surgery(session, db =>
          db.shell.rows(`SELECT COUNT(*) FROM "desktop$desktop_file" WHERE name LIKE 'B04 tone.%'`)
        )
      )
      .toEqual([[1]]);
    await win.locator('.tl .c').click();
    await expect(win).toHaveCount(0);
    await session.reloadDesktop();
    await helpers.launch('Voice Memos');
    const search = win.getByRole('searchbox');
    await search.fill('no_such_memo');
    await expect(win).toContainText('No matching recordings');
    await search.fill('b04 tone');
    await win.getByRole('button', { name: /B04 tone/ }).click();
    await expect(audio).toBeVisible();
    await audio.focus();
    await audio.press('Space');
    await expect.poll(() => audio.evaluate(el => el.currentTime)).toBeGreaterThan(0);
    expect(await page.evaluate(() => window.__memoMic.calls)).toBe(0);
    return {
      voiceRecording: {
        consent: true,
        cleanup: true,
        minimizeDiscard: true,
        diskRetry: true,
        replay: true,
        search: true
      }
    };
  }
};
