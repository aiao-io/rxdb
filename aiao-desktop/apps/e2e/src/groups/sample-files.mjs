import { expect } from 'playwright/test';

export const sampleFiles = {
  name: 'sample-files',
  description: '双击内置样例并核对对应应用读出的内容',
  keys: ['sampleFiles.opensBuiltInFiles'],
  async run(session) {
    const { page, helpers } = session;
    const { win } = helpers;
    await session.openDesktop();
    await helpers.closeAll();

    const close = async app => {
      await win(app).locator('.tl .c').click();
      await expect(win(app)).toHaveCount(0);
    };
    const fromDesktop = name => page.locator(`#desktop [data-id=${JSON.stringify(`file:${name}`)}]`).dblclick();

    await fromDesktop('prasenx.txt');
    await expect(win('textedit').locator('[data-te-doc]')).toContainText('cat prasenx.txt');
    await close('textedit');

    await fromDesktop('Screenshot 2026-07-27 at 4.34.11 PM.png');
    const image = win('preview').locator('[data-pv-image]');
    await expect(image).toBeVisible();
    await expect.poll(() => image.evaluate(img => img.naturalWidth)).toBe(720);
    await close('preview');

    await fromDesktop('Interface Guidelines.pdf');
    await expect(win('preview').locator('[data-pv-canvas]')).toBeVisible();
    await expect(win('preview').locator('[data-pv-nav]')).toContainText('Page 1 of');
    await close('preview');

    await page.locator('#dock .di[data-app="finder"]').click();
    const finder = win('finder');
    const item = (name, scope = finder) => scope.locator(`[role="option"][data-name=${JSON.stringify(name)}]`);
    const go = async path => {
      await finder.press('Meta+Shift+g');
      const input = page.getByRole('textbox', { name: 'Go to folder', exact: true });
      await input.fill(path);
      await input.press('Enter');
      await expect(finder.locator('[data-title]')).toHaveText(path.split('/').at(-1));
    };

    await go('~/Desktop/Projects/desktop-web');
    await item('index.html').dblclick();
    const frame = win('safari').frameLocator('iframe[data-sf-file]');
    await expect(frame.getByRole('heading', { name: 'desktop-web' })).toBeVisible();
    await close('safari');

    await go('~/Documents');
    await finder.getByRole('button', { name: 'Columns', exact: true }).click();
    await item('Writing').click();
    const writing = finder.getByRole('listbox', { name: 'Writing', exact: true });
    await item('on-restraint.md', writing).dblclick();
    await expect(win('textedit').locator('[data-te-doc]')).toContainText('# On restraint');
    await close('textedit');

    await go('~/Music');
    await item('lofi-loop.mp3').dblclick();
    await expect(win('music').locator('[data-npt]')).toHaveText('lofi-loop.mp3');
    await expect
      .poll(() =>
        win('music')
          .locator('audio')
          .evaluate(audio => audio.currentTime)
      )
      .toBeGreaterThan(0);
    await close('music');

    await go('~/Movies');
    for (const [name, width, height] of [
      ['interaction-study.mp4', 160, 96],
      ['capture-timelapse.mov', 128, 72]
    ]) {
      await item(name).dblclick();
      const video = win('preview').getByLabel(name, { exact: true }).and(win('preview').locator('video'));
      await expect(video).toBeVisible();
      await expect.poll(() => video.evaluate(media => [media.videoWidth, media.videoHeight])).toEqual([width, height]);
      await video.evaluate(media => media.play());
      await expect.poll(() => video.evaluate(media => media.currentTime)).toBeGreaterThan(0);
      await close('preview');
    }
    return { sampleFiles: { opensBuiltInFiles: true } };
  }
};
