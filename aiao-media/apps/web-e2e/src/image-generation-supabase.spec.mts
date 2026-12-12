import { expect, test } from '@playwright/test';
import { strFromU8, unzipSync } from 'fflate';
import { createHash, randomUUID } from 'node:crypto';
import sharp from 'sharp';
import { fixtureAccount, isolatedDatabase, login } from './capability-fixture.mts';
import { downloadBackup, pngFixture, verifyImageDownload } from './local-first.helpers';

test('GPT Image 编辑与文生图、Gemini 宽屏图经真实任务交付；参考图只随当前请求传输', async ({ page }) => {
  const db = isolatedDatabase();
  const [actor, member] = await Promise.all([fixtureAccount(db), fixtureAccount(db)]);
  expect((await db.from('media_admin_memberships').insert({ user_id: actor.id })).error).toBeNull();
  expect(
    (
      await db.rpc('media_admin_adjust_credits', {
        p_actor: actor.id,
        p_target: member.id,
        p_delta: 20,
        p_reason: '图片交付验收',
        p_request_id: randomUUID()
      })
    ).error
  ).toBeNull();
  const provider = { baseUrl: 'https://fixture-media.example.test/v1', apiKey: 'local-image-fixture' };
  const models = [
    {
      ...provider,
      id: 'image-gpt',
      model: 'fixture-gpt',
      name: 'GPT Image',
      credits: 3,
      protocol: 'openai',
      sizes: ['1024x1024', '1536x1024'],
      qualities: ['medium', 'high'],
      counts: [1, 3],
      supportsImageEditing: true
    },
    {
      ...provider,
      id: 'image-gemini',
      model: 'fixture-gemini',
      name: 'Gemini',
      credits: 5,
      protocol: 'gemini',
      imageOptions: [
        { aspectRatio: '1:1', resolution: '1K', outputSize: '1024x1024' },
        { aspectRatio: '16:9', resolution: '2K', outputSize: '2048x1152' }
      ],
      counts: [1],
      thinkingLevels: ['minimal', 'high'],
      supportsImageEditing: false
    }
  ];
  expect((await db.from('media_platform_configuration').upsert({ id: 'default', models })).error).toBeNull();
  await login(page, member.credentials, false);
  const charges = async () => {
    const rows = await db
      .from('media_credit_ledger')
      .select('delta,request_id')
      .eq('user_id', member.id)
      .eq('source', 'generation')
      .order('id');
    expect(rows.error).toBeNull();
    return rows.data!;
  };
  const generate = async (prompt: string, expected: number[]) => {
    await page.locator('[contenteditable=true]').fill(prompt);
    const button = page.getByRole('button', { name: '✧ 生成图片' });
    await button.click();
    await expect.poll(async () => (await charges()).map(row => row.delta), { timeout: 20000 }).toEqual(expected);
    await expect(page.getByText('已保存到本机', { exact: true })).toBeVisible();
    await expect(button).toBeEnabled();
  };

  await page.locator('#selected-model').selectOption('image-gpt');
  await page.getByRole('button', { name: '3:2', exact: true }).click();
  await expect(page.locator('#image-size')).toHaveValue('1536x1024');
  await page.locator('#image-quality').selectOption('high');
  await expect(page.locator('#image-count option')).toHaveText(['1 张', '3 张']);
  const png = await pngFixture();
  const references = [
    { name: 'source.png', mimeType: 'image/png', buffer: png },
    { name: 'source.jpg', mimeType: 'image/jpeg', buffer: await sharp(png).jpeg().toBuffer() }
  ];
  for (const [index, file] of references.entries()) {
    await page.locator('#reference-image-upload').setInputFiles(file);
    await expect(page.getByAltText('参考图片预览')).toBeVisible();
    await generate(
      file.mimeType + ' ' + createHash('sha256').update(file.buffer).digest('hex'),
      Array(index + 1).fill(-3)
    );
    await page.getByRole('button', { name: '移除', exact: true }).click();
  }
  await page.locator('#image-count').selectOption('3');
  await expect(page.getByText(/本次最多预占 9 积分/)).toBeVisible();
  await generate('移除参考图片', [-3, -3, -3, -3, -3]);
  await page.locator('#selected-model').selectOption('image-gemini');
  await expect(page.locator('#reference-image-upload, #image-quality, #image-size')).toHaveCount(0);
  await expect(page.locator('#image-count option')).toHaveText(['1 张']);
  await expect(page.locator('#image-resolution option')).toHaveText(['1K']);
  await page.getByRole('button', { name: '16:9', exact: true }).click();
  await expect(page.locator('#image-resolution option')).toHaveText(['2K']);
  await page.locator('#image-thinking-level').selectOption('high');
  await generate('宽屏风景', [-3, -3, -3, -3, -3, -5]);

  const originals = {
    png: Buffer.from(process.env['AIAO_FIXTURE_PNG']!, 'base64'),
    jpg: Buffer.from(process.env['AIAO_FIXTURE_JPEG']!, 'base64')
  };
  await page.goto('/library');
  const cards = page.locator('.library-card');
  await expect(cards).toHaveCount(6);
  const batch = cards.filter({ hasText: '移除参考图片' });
  await expect(batch).toHaveCount(3);
  await verifyImageDownload(page, batch.first(), originals.png);
  await verifyImageDownload(page, cards.filter({ hasText: '宽屏风景' }), originals.jpg);
  const archive = unzipSync(await downloadBackup(page));
  const manifest = strFromU8(archive['backup.json']);
  for (const file of references) {
    expect(manifest).not.toContain(file.buffer.toString('base64'));
    expect(manifest).not.toContain(file.name);
  }
  const backup = JSON.parse(manifest) as {
    tasks: { id: string; request: { operation: string; modelId: string } }[];
    images: { path: string; job: { id: string } }[];
  };
  const chargedIds = (await charges()).map(row => row.request_id);
  expect(new Set(chargedIds).size).toBe(6);
  expect(backup.tasks.map(task => task.id).sort()).toEqual([...chargedIds].sort());
  expect(backup.images.map(image => image.job.id).sort()).toEqual([...chargedIds].sort());
  expect(backup.tasks.filter(task => task.request.operation === 'reference-image')).toHaveLength(2);
  expect(Object.keys(archive)).toHaveLength(7);
  for (const image of backup.images) {
    const task = backup.tasks.find(task => task.id === image.job.id)!;
    const original = task.request.modelId === 'image-gemini' ? originals.jpg : originals.png;
    expect(Buffer.from(archive[image.path])).toEqual(original);
  }
});
