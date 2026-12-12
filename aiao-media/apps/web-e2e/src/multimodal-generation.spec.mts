import { expect, test } from '@playwright/test';
import { installMediaFixture } from './multimodal-fixture.ts';

for (const width of [1280, 390]) {
  test(`作品库音频标签避开播放器，${width}px 下可点击播放已保存的 WAV`, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await installMediaFixture(page);
    await page.goto('/tts');
    await page.locator('#media-prompt').fill('播放按钮回归');
    await page.getByRole('button', { name: '生成媒体', exact: true }).click();
    await expect(page.getByRole('status').filter({ hasText: '已保存到本机' })).toBeVisible();
    await page.goto('/library');
    const card = page.getByRole('article').filter({ hasText: '播放按钮回归' });
    await card.getByRole('button', { name: '加载预览' }).click();
    const audio = card.getByLabel('播放音频：播放按钮回归');
    const player = (await audio.boundingBox())!;
    const tag = (await card.getByText('音频', { exact: true }).boundingBox())!;
    expect(tag.y + tag.height).toBeLessThanOrEqual(player.y);
    expect(player.x + player.width).toBeLessThanOrEqual(await card.evaluate(el => el.getBoundingClientRect().right));
    await audio.click({ position: { x: 24, y: player.height / 2 } });
    await expect.poll(() => audio.evaluate(el => (el as HTMLAudioElement).ended)).toBe(true);
  });
}

test.describe('aiao-media 图片工作台', () => {
  test('图片页只展示图片工作台，主导航可进入各自的媒体生成页', async ({ page }) => {
    await page.goto('/images');
    const nav = page.getByRole('navigation', { name: '主导航' });
    const panel = page.getByRole('region', { name: '多模态媒体生成' });
    await expect(nav).toBeVisible();
    await expect(panel).toHaveCount(0);
    for (const [path, label] of Object.entries({
      '/tts': 'TTS 配音',
      '/asr': 'ASR 转写',
      '/music': '生成音乐',
      '/video': '生成视频'
    })) {
      await nav.getByRole('link', { name: label, exact: true }).click();
      await expect(page).toHaveURL(path);
      await expect(panel.getByRole('heading', { name: label, exact: true })).toBeVisible();
    }
  });
});
