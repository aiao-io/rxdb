import { readFile } from 'node:fs/promises';
import { expect } from 'playwright/test';

export const mediaShelves = {
  name: 'media-shelves',
  description: '三个本地内容书架均可搜索样例、打开自己的文件、关闭与从格式错误恢复',
  keys: ['mediaShelves.podcasts', 'mediaShelves.tv', 'mediaShelves.books'],
  async run(session) {
    const { helpers } = session;
    await session.openDesktop();
    const video = await readFile(new URL('../fixtures/preview-video.mp4', import.meta.url));
    const audio = Buffer.alloc(44 + 16000);
    audio.write('RIFF');
    audio.writeUInt32LE(audio.length - 8, 4);
    audio.write('WAVEfmt ', 8);
    audio.writeUInt32LE(16, 16);
    audio.writeUInt16LE(1, 20);
    audio.writeUInt16LE(1, 22);
    audio.writeUInt32LE(8000, 24);
    audio.writeUInt32LE(16000, 28);
    audio.writeUInt16LE(2, 32);
    audio.writeUInt16LE(16, 34);
    audio.write('data', 36);
    audio.writeUInt32LE(16000, 40);
    const text = Buffer.from('Reader line 1\n读到这里 <script>literal</script>');
    const mediaShelves = {};
    for (const [id, title, query, hit, name, mimeType, buffer] of [
      ['podcasts', 'Podcasts', 'liquid GLASS', 'Design Details', 'episode.wav', 'audio/wav', audio],
      ['tv', 'TV', 'thriller', 'Presumed Innocent', 'movie.mp4', 'video/mp4', video],
      ['books', 'Books', 'norman', 'The Design of Everyday Things', 'book.txt', 'text/plain', text]
    ]) {
      await helpers.launch(title);
      const win = helpers.win(id);
      const search = win.getByRole('searchbox', { name: 'Search' });
      await search.fill(query);
      await expect(win.locator('.alb')).toHaveCount(1);
      await expect(win.locator('.alb')).toContainText(hit);
      await search.fill('zz_unmatched');
      await expect(win.getByRole('status')).toContainText('No matching samples');
      await search.fill('');
      await expect(win.locator('.alb')).toHaveCount(8);
      const file = win.locator('input[type=file]');
      await file.setInputFiles({ name, mimeType, buffer: Buffer.from([0xff, 0xfe, 0xff]) });
      await expect(win.getByRole('alert')).toBeVisible();
      await file.setInputFiles({ name, mimeType, buffer });
      await expect(win.getByRole('alert')).toHaveCount(0);
      if (id === 'books') await expect(win.locator('pre')).toHaveText(text.toString());
      else {
        const player = win.locator('audio,video');
        await expect.poll(() => player.evaluate(el => el.readyState)).toBeGreaterThan(1);
        await player.focus();
        await player.press('Space');
        await expect.poll(() => player.evaluate(el => el.currentTime)).toBeGreaterThan(0);
      }
      await win.getByRole('button', { name: 'Close file' }).click();
      await expect(win.locator('audio,video,pre')).toHaveCount(0);
      await win.locator('.tl .c').click();
      await expect(win).toHaveCount(0);
      mediaShelves[id] = true;
    }
    return { mediaShelves };
  }
};
