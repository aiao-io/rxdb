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
  test('不展示已下线的媒体工具入口', async ({ page }) => {
    await page.goto('/images');
    await expect(page.locator('.media-nav')).toHaveCount(0);
    await expect(page.locator('.media-creation-section')).toHaveCount(0);
    await expect(page.getByText('媒体工具', { exact: true })).toHaveCount(0);
    for (const path of ['/tts', '/asr', '/music', '/video']) {
      await expect(page.locator(`a[href="${path}"]`)).toHaveCount(0);
    }
  });
});
