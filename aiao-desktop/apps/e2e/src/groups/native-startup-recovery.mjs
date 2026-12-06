import { glob, readFile } from 'node:fs/promises';
import { expect as playwrightExpect } from 'playwright/test';
import { readNativePolicy } from './native-csp.mjs';

const expect = playwrightExpect.configure({ timeout: 7000 });
const host = 'http://tauri.localhost';

async function nativeBackendChunk(distRoot) {
  for await (const file of glob('chunk-*.js', { cwd: distRoot })) {
    if ((await readFile(`${distRoot}/${file}`, 'utf8')).includes('desktop_workspace_metadata')) return `/${file}`;
  }
  throw new Error('The native workspace chunk is missing from the production build.');
}

async function serveNativePage(session, denied) {
  const { body, policy } = await readNativePolicy(session);
  const page = await session.context.newPage();
  await page.route(`${host}/**`, async route => {
    const { pathname, search } = new URL(route.request().url());
    if (pathname === denied.path) return route.abort('failed');
    const response = await route.fetch({ url: `${session.origin}${pathname}${search}` });
    if (pathname !== '/') return route.fulfill({ response });
    const headers = { ...response.headers(), 'content-security-policy': policy };
    delete headers['content-length'];
    await route.fulfill({ response, body, headers });
  });
  return page;
}

async function expectRecovery(page) {
  await expect(page.getByRole('heading', { name: 'Aiao Desktop could not start' })).toBeVisible();
  const retry = page.getByRole('button', { name: 'Retry startup' });
  await expect(retry).toBeFocused();
  await expect(page.locator('[data-data-problem], .win')).toHaveCount(0);
}

async function entryPath(distRoot) {
  const html = await readFile(`${distRoot}/index.html`, 'utf8');
  const entry = html.match(/<script src="(main-[^"]+\.js)" type="module"/u)?.[1];
  if (!entry) throw new Error('The production entry module is missing.');
  return `/${entry}`;
}

export async function openFailedNativeEntry(session) {
  const page = await serveNativePage(session, { path: await entryPath(session.distRoot) });
  await page.goto(`${host}/`);
  return page;
}

export const nativeStartupRecovery = {
  name: 'native-startup-recovery',
  description: '正式产物在安装版来源下的启动资源故障与原来源重试',
  keys: [
    'nativeStartupRecovery.backendChunkFailure',
    'nativeStartupRecovery.entryFailure',
    'nativeStartupRecovery.retryStaysNative'
  ],
  async run(session) {
    const entry = await entryPath(session.distRoot);
    const denied = { path: entry };
    const page = await serveNativePage(session, denied);
    const errors = [];
    page.on('pageerror', error => errors.push(String(error)));
    await page.goto(`${host}/`);
    await expectRecovery(page);
    denied.path = await nativeBackendChunk(session.distRoot);
    await page.goto(`${host}/?boot=0`);
    await expectRecovery(page);
    denied.path = '';
    await page.keyboard.press('Enter');
    const blocked = page.locator('[data-data-problem]');
    await expect(blocked.getByRole('heading', { name: 'The installed workspace is unavailable' })).toBeVisible();
    await expect(blocked.locator('[data-dp-ask-erase]')).toHaveCount(0);
    expect(await page.evaluate(async () => (await navigator.storage.getDirectory()).keys().next())).toMatchObject({
      done: true
    });
    await expect(page.getByRole('button', { name: 'Retry startup' })).toBeHidden();
    expect(page.url()).toBe(`${host}/?boot=0`);
    expect(errors).toEqual([]);

    denied.path = entry;
    const chinese = await serveNativePage(session, denied);
    await chinese.addInitScript(() => Object.defineProperty(navigator, 'language', { value: 'zh-CN' }));
    await chinese.goto(`${host}/`);
    await expect(chinese.getByRole('heading', { name: 'Aiao Desktop 无法启动' })).toBeVisible();
    await expect(chinese.getByRole('button', { name: '重试启动' })).toBeFocused();

    const web = await session.context.newPage();
    await web.route(`${session.origin}/${entry}`, route => route.abort('failed'));
    await web.goto(`${session.origin}/`);
    await expect(web.locator('#native-startup-problem')).toBeHidden();
    return { nativeStartupRecovery: { backendChunkFailure: true, entryFailure: true, retryStaysNative: true } };
  }
};
