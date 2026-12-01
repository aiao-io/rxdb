import { expect, test, type Page } from '@playwright/test';
import { createClient } from '@supabase/supabase-js';
import { randomBytes, randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { isDeepStrictEqual } from 'node:util';
import { asrWav } from './multimodal-fixture.ts';

const transcript = '隔离环境识别成功';

async function sensitiveFill(page: Page, key: string) {
  await page.getByLabel('API Key', { exact: true }).evaluate((input: HTMLInputElement, value) => {
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }, key);
}

async function login(page: Page, credentials: { email: string; password: string }, admin: boolean) {
  await page.goto(admin ? '/admin/platforms' : '/images');
  if (!admin) await page.getByRole('button', { name: '登录账号', exact: true }).click();
  await page.getByLabel('邮箱', { exact: true }).fill(credentials.email);
  await page.getByLabel('密码', { exact: true }).fill(credentials.password);
  await page.getByRole('button', { name: admin ? '登录后台' : '登录', exact: true }).click();
  if (admin) {
    await page.waitForURL('**/admin/users');
    await page.goto('/admin/platforms');
  } else {
    await expect(page.getByRole('heading', { name: '已登录', exact: true })).toBeVisible();
    await page.getByRole('button', { name: '关闭账号窗口' }).click();
  }
}

test('从已有 TTS 逐条维护 MiniMax ASR，生成文本、找回作品并核对单次扣费', async ({
  page,
  browser,
  baseURL,
  request
}) => {
  const url = process.env['AIAO_FIXTURE_SUPABASE'];
  if (url !== 'http://127.0.0.1:55321') throw new Error('需要隔离 Supabase。');
  const db = createClient(url, process.env['AIAO_FIXTURE_SERVICE']!, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  const account = async () => {
    const credentials = { email: `ability-${randomUUID()}@example.test`, password: randomBytes(24).toString('hex') };
    const user = await db.auth.admin.createUser({ ...credentials, email_confirm: true });
    if (!user.data.user || user.error) throw new Error('无法创建隔离测试用户。');
    return { credentials, id: user.data.user.id };
  };
  const [administrator, member] = await Promise.all([account(), account()]);
  const baseUrl = 'https://fixture-media.example.test/v1';
  const tts = {
    providerInstanceId: randomUUID(),
    providerRevision: 1,
    operation: 'text-to-speech',
    kind: 'audio',
    label: '已有 MiniMax 配音',
    modelId: 'fixture-voice',
    model: 'speech-fixture',
    protocol: 'minimax',
    baseUrl,
    path: '/t2a_v2',
    apiKey: process.env['AIAO_FIXTURE_TTS'],
    credits: 1,
    input: { textMaxLength: 500 },
    parameters: { languages: ['zh-CN'], voices: [{ id: 'voice', label: '配音' }], speeds: [1] },
    output: { mediaTypes: ['audio/wav'], maxBytes: 8388608, maxDurationMs: 120000 }
  };
  expect(
    (await db.from('media_admin_memberships').insert({ user_id: administrator.id, enabled: true })).error
  ).toBeNull();
  expect(
    (
      await db.rpc('media_admin_adjust_credits', {
        p_actor: administrator.id,
        p_target: member.id,
        p_delta: 20,
        p_reason: '隔离回归',
        p_request_id: randomUUID()
      })
    ).error === null
  ).toBe(true);
  const seed = await db
    .from('media_platform_configuration')
    .insert({ id: 'default', revision: 1, capabilities: [tts] });
  expect(seed.error === null).toBe(true);
  const catalog = async () => {
    const response = await request.get('/api/media/capabilities');
    expect(response.ok()).toBe(true);
    const data = (await response.json()) as { capabilities: { operation: string; credits: number }[] };
    return data.capabilities;
  };
  const charges = async () => {
    const result = await db
      .from('media_credit_ledger')
      .select('delta')
      .eq('user_id', member.id)
      .eq('source', 'generation')
      .order('id');
    expect(result.error).toBeNull();
    return result.data?.map(entry => entry.delta);
  };

  await login(page, administrator.credentials, true);
  const add = page.getByRole('button', { name: '新增能力' });
  await expect(add).toBeVisible();
  await add.click();
  await expect(page.getByLabel('上游模型')).toHaveValue('asr-1.0');
  await page.getByLabel('供应商地址').fill(baseUrl);
  await expect(page.getByLabel('接口路径')).toHaveValue('/speech_to_text');
  await sensitiveFill(page, process.env['AIAO_FIXTURE_ASR']!);
  await page.getByRole('button', { name: '保存能力' }).click();
  const asr = page.getByRole('row').filter({ hasText: 'speech-to-text' });
  await expect(asr).toBeVisible();
  const privateRow = await db.from('media_platform_configuration').select('capabilities').eq('id', 'default').single();
  expect(isDeepStrictEqual(privateRow.data?.capabilities[0], tts)).toBe(true);
  const leaked = await page.evaluate(
    keys => {
      const stored = JSON.stringify([localStorage, sessionStorage]);
      return keys.some(key => stored.includes(key));
    },
    [process.env['AIAO_FIXTURE_ASR']!, process.env['AIAO_FIXTURE_TTS']!]
  );
  expect(leaked).toBe(false);
  await page.reload();
  await expect(asr).toBeVisible();
  await expect(page.getByRole('row').filter({ hasText: '已有 MiniMax 配音' })).toBeVisible();
  expect((await catalog()).map(item => item.operation)).toEqual(['text-to-speech', 'speech-to-text']);
  await asr.getByRole('button', { name: '编辑' }).click();
  await expect(page.getByText('密钥已配置', { exact: false }).last()).toBeVisible();
  await page
    .getByRole('group', { name: /每次积分/ })
    .getByRole('spinbutton')
    .fill('3');
  await page.getByRole('button', { name: '保存能力' }).click();
  await expect.poll(async () => (await catalog()).find(item => item.operation === 'speech-to-text')?.credits).toBe(3);

  const web = await browser.newPage({
    baseURL,
    permissions: ['clipboard-read', 'clipboard-write'],
    serviceWorkers: 'block'
  });
  await login(web, member.credentials, false);
  await web.getByRole('navigation', { name: '主导航' }).getByRole('link', { name: 'ASR 转写', exact: true }).click();
  await expect(web).toHaveURL(/\/asr$/);
  await expect(web.getByText('本次 3 积分')).toBeVisible();
  await web
    .locator('#media-audio-file')
    .setInputFiles({ name: 'broken.wav', mimeType: 'audio/wav', buffer: Buffer.from('RIFF') });
  await expect(web.getByRole('alert').filter({ hasText: /重新导出完整的 PCM WAV/ })).toBeVisible();
  await expect(web.getByRole('button', { name: '生成媒体' })).toBeDisabled();
  await web.locator('#media-audio-file').setInputFiles({ name: 'short.wav', mimeType: 'audio/wav', buffer: asrWav() });
  await web.getByRole('button', { name: '生成媒体' }).click();
  await expect(web.getByLabel('识别文本')).toHaveValue(transcript);
  await expect(web.getByRole('status').filter({ hasText: '已保存到本机' })).toBeVisible();
  await web.getByRole('button', { name: '复制文本' }).click();
  expect(await web.evaluate(() => navigator.clipboard.readText())).toBe(transcript);
  const download = web.waitForEvent('download');
  await web.getByRole('link', { name: /下载.*txt/ }).click();
  expect(await readFile((await (await download).path())!, 'utf8')).toBe(transcript + '\n');
  await web.goto('/library');
  await web.reload();
  await expect(web.getByRole('article').filter({ hasText: transcript })).toBeVisible();
  expect(await charges()).toEqual([-3]);

  const session = createClient(url, process.env['AIAO_FIXTURE_ANON']!, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  expect((await session.auth.signInWithPassword(administrator.credentials)).error === null).toBe(true);
  const current = await session.rpc('media_admin_platform_configuration_self_read');
  expect(current.error === null).toBe(true);
  const { providerInstanceId, providerRevision, modelId, operation } = current.data.capabilities.find(
    (item: { operation: string }) => item.operation === 'speech-to-text'
  );
  const target = { providerInstanceId, providerRevision, modelId, operation };
  const mutations = [4, 5].map(credits => ({
    p_revision: current.data.revision,
    p_request_id: randomUUID(),
    p_change: { action: 'update', entry: { target, changes: { credits } } }
  }));
  const mutate = (args: (typeof mutations)[number]) =>
    session.rpc('media_admin_platform_configuration_self_write', args);
  const concurrent = await Promise.all(mutations.map(mutate));
  expect(concurrent.map(result => result.status).sort()).toEqual([200, 409]);
  const winner = concurrent.findIndex(result => result.status === 200);
  expect((await mutate(mutations[winner])).data).toEqual(concurrent[winner].data);
  const audits = await db.from('media_admin_audit').select('id').eq('request_id', mutations[winner].p_request_id);
  expect(audits.data).toHaveLength(1);
  await page.reload();
  await asr.getByRole('button', { name: '删除' }).click();
  await page.getByRole('button', { name: '确认删除' }).click();
  await expect(asr).toHaveCount(0);
  expect((await catalog()).map(item => item.operation)).toEqual(['text-to-speech']);
  const retained = await db.from('media_platform_configuration').select('capabilities').eq('id', 'default').single();
  expect(isDeepStrictEqual(retained.data?.capabilities, [tts])).toBe(true);
  await web.route('**/api/media/capabilities', route => route.fulfill({ status: 503 }), { times: 1 });
  await web.goto('/asr');
  await expect(web.getByRole('alert').filter({ hasText: /目录读取失败/ })).toBeVisible();
  await web.getByRole('button', { name: '重新读取' }).click();
  await expect(web.getByRole('status').filter({ hasText: /尚未配置语音转文字能力/ })).toBeVisible();
  await web.goto('/tts');
  await web.locator('#media-prompt').fill('检验原有配音');
  await web.getByRole('button', { name: '生成媒体' }).click();
  await expect(web.getByRole('status').filter({ hasText: '已保存到本机' })).toBeVisible();
  const audio = web.getByRole('region', { name: '媒体结果' }).locator('audio');
  await expect(audio).toBeVisible();
  await expect.poll(() => audio.evaluate(player => (player as HTMLAudioElement).duration)).toBeCloseTo(0.1, 2);
  expect(await charges()).toEqual([-3, -1]);
  await web.close();
});
