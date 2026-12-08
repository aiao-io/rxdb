import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { startGateway } from '../loopback.mjs';
import { modelFixture, modelGateway, textReply } from '../test-support/model-fixture.mjs';

test('cladue 在发送按钮旁刷新模型、选择 Effort 并用新设置续聊', { timeout: 45_000 }, async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  let catalogRequests = 0;
  const { gateway, requests } = await modelGateway(t, desktop.origin, textReply, undefined, {
    listModels(_request, response) {
      if (++catalogRequests === 1) return response.writeHead(503).end();
      const data = [
        { id: 'claude-opus-5-5', capabilities: { effort: { max: { supported: true } } } },
        { id: 'claude-sonnet-5-5', capabilities: { effort: { low: { supported: true } } } }
      ];
      response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data }));
    }
  });
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  await page.route('**/*', route =>
    [desktop.origin, gateway.url].includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { launch, win } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  const composer = app.locator('.composer');
  await expect(composer.getByText('Could not load models', { exact: true })).toBeVisible();
  const send = composer.getByRole('button', { name: 'Send', exact: true });
  await expect(send).toBeDisabled();
  await composer.getByRole('button', { name: 'Refresh model list' }).click();
  const model = composer.getByRole('combobox', { name: /^Model:/u });
  const effort = composer.getByRole('combobox', { name: /^Effort:/u });
  await expect(model).toBeEnabled();
  await expect(model).toHaveText('claude-opus-5-5');
  await model.click();
  await expect(page.getByRole('option')).toHaveText(['claude-opus-5-5', 'claude-sonnet-5-5']);
  await page.keyboard.press('Escape');
  await effort.click();
  await expect(page.getByRole('option', { name: 'Low', exact: true })).toHaveCount(0);
  await page.getByRole('option', { name: 'Maximum', exact: true }).click();
  await expect(effort).toHaveAccessibleName('Effort: Maximum');
  await composer.getByRole('textbox', { name: 'Message' }).fill('First turn with Opus');
  await send.click();
  await expect(app.locator('[data-reply]')).toHaveText('桌面', { timeout: 15_000 });
  await expect(send).toBeEnabled();
  await app.getByRole('button', { name: 'Continue this conversation' }).click();

  await model.click();
  await page.getByRole('option', { name: 'claude-sonnet-5-5', exact: true }).click();
  await expect(model).toHaveText('claude-sonnet-5-5');
  await expect(effort).toHaveAccessibleName('Effort: Default');
  await effort.click();
  await page.getByRole('option', { name: 'Low', exact: true }).click();
  await composer.getByRole('textbox', { name: 'Message' }).fill('Continue with Sonnet');
  await send.click();
  await expect(app.locator('[data-reply]')).toHaveText(['桌面', '桌面'], { timeout: 15_000 });
  assert.deepEqual(
    requests.map(({ model, output_config }) => [model, output_config?.effort]),
    [
      ['claude-opus-5-5', 'max'],
      ['claude-sonnet-5-5', 'low']
    ]
  );
  assert.ok(JSON.stringify(requests[1].messages).includes('First turn with Opus'));
});

test('退出 cladue 后自动恢复最近的本机运行时，切换已保存端口会重新读取目录', { timeout: 45_000 }, async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  async function makeRuntime(model, pairingCode) {
    const fixture = await modelFixture(t, textReply, {
      listModels(_request, response) {
        response.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: [{ id: model }] }));
      }
    });
    const gateway = await startGateway(desktop.origin, { ...fixture, pairingCode });
    t.after(() => gateway.close());
    gateway.issue();
    return { gateway, model, pairingCode, port: new URL(gateway.url).port };
  }
  const first = await makeRuntime('kimi-k3', 'fixture-first');
  const second = await makeRuntime('deepseek-flash', 'fixture-second');
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  const origins = [desktop.origin, first.gateway.url, second.gateway.url];
  await page.route('**/*', route =>
    origins.includes(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { launch, win } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  const model = app.locator('.composer').getByRole('combobox', { name: /^Model:/u });
  const settings = () => app.getByRole('button', { name: 'Settings', exact: true }).first().click();
  async function pair({ port, pairingCode }) {
    await app.getByLabel('Gateway port').fill(port);
    await app.getByLabel('Pairing code').fill(pairingCode);
    await app.getByRole('button', { name: 'Connect', exact: true }).click();
  }
  await pair(first);
  await expect(model).toHaveText(first.model);
  await app.locator('.composer-footer summary').click();
  await app.locator('.composer-footer').getByRole('button', { name: 'Change environment' }).click();
  await pair(second);
  await expect(model).toHaveText(second.model);
  await settings();
  await app.getByRole('button', { name: 'Quit app' }).click();
  await expect(app).toHaveCount(0);
  await launch('cladue');
  await expect(model).toHaveText(second.model);
  await settings();
  const saved = app.getByRole('list', { name: 'Saved runtimes' });
  await expect(saved.getByRole('button')).toHaveCount(2);
  await saved.getByRole('button', { name: new RegExp(first.port + '$', 'u') }).press('Enter');
  await expect(model).toHaveText(first.model);
});
