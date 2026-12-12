import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { forkGateway } from '../test-support/fork-gateway.mjs';
import { modelFixture, textReply, toolReply } from '../test-support/model-fixture.mjs';

test('桌面重新配对后区分主动取消、模型拒绝与网关意外退出', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  let reject = false;
  let file = false;
  const fixture = await modelFixture(t, (body, res) => {
    if (file)
      return toolReply(body, res, 'mcp__workspace__create_file', { name: 'pending.txt', content: 'not yet approved' });
    if (!reject) return textReply(body, res, false, true);
    res.writeHead(400, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fixture rejection' } }));
  });
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
  const allowed = new Set([desktop.origin]);
  await page.route('**/*', route =>
    allowed.has(new URL(route.request().url()).origin) ? route.continue() : route.abort()
  );
  const { launch, win } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  const connectionStatus = app.locator('.endpoint').getByRole('status');
  async function pair() {
    const gateway = await forkGateway(t, desktop.origin, fixture);
    allowed.add(gateway.url);
    await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
    await app.getByLabel('Pairing code').fill(gateway.code);
    await app.getByRole('button', { name: 'Connect', exact: true }).click();
    await expect(connectionStatus).toHaveText('Connected');
    await expect(app).toContainText('This gateway keeps conversations on disk after it stops.');
    return gateway;
  }
  const first = await pair();
  async function submit(prompt) {
    await app.getByLabel('Message').fill(prompt);
    await app.getByRole('button', { name: 'Send', exact: true }).click();
  }
  await submit('Cancel this request.');
  await expect(app.locator('[data-reply]').last()).toHaveText('桌面', { timeout: 20_000 });
  await app.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(connectionStatus).toHaveText('Cancelled');
  reject = true;
  await submit('Reject this request.');
  await expect(connectionStatus).toHaveText('Request failed');
  reject = false;
  await submit('Keep this partial answer.');
  await expect(
    app.locator('article').filter({ hasText: 'Keep this partial answer.' }).locator('[data-reply]')
  ).toHaveText('桌面', { timeout: 20_000 });
  await first.kill();
  await expect(connectionStatus).toHaveText('Disconnected');
  const second = await pair();
  await app.getByRole('button', { name: 'Session history' }).click();
  const replay = app.getByRole('region', { name: 'Conversation history' });
  for (const [title, status] of [
    ['Reject this request.', 'Request failed'],
    ['Cancel this request.', 'Cancelled'],
    ['Keep this partial answer.', 'Reply interrupted']
  ]) {
    await app.getByRole('button', { name: title, exact: true }).click();
    await expect(replay).toContainText(title);
    await expect(replay.locator('[data-outcome], [role="status"]')).toHaveText([status]);
    if (title === 'Reject this request.') {
      await expect(replay.locator('[data-history-usage]')).toHaveText('Tokens: 0 in / 0 out');
      await expect(replay).toContainText('The model rejected this request');
    }
  }
  await expect(replay).toContainText('桌面');
  const summary = replay.locator('details');
  await expect(summary).toHaveCount(0);
  const view = app.getByRole('combobox', { name: 'Transcript view', exact: true });
  await view.press('Control+o');
  await expect(summary).toHaveCount(1);
  await expect(summary.locator('pre')).toBeHidden();
  await summary.locator('summary').press('Enter');
  await expect(summary.locator('pre')).toBeVisible();
  await expect(summary.locator('pre')).toHaveText('Comparing the options.');
  await expect(replay).not.toContainText('fixture-opaque');
  file = true;
  await submit('Draft a file.');
  await expect(app.getByLabel('File name', { exact: true })).toHaveValue('pending.txt', { timeout: 20_000 });
  await second.kill();
  await expect(connectionStatus).toHaveText('Disconnected');
  await pair();
  await app.getByRole('button', { name: 'Session history' }).click();
  await app.getByRole('button', { name: 'Draft a file.', exact: true }).click();
  const historicalTool = replay.locator('[data-history-tool]');
  await expect(historicalTool).toHaveCount(1);
  await expect(historicalTool.locator('summary')).toHaveText('Create file · Interrupted');
  await historicalTool.locator('summary').press('Enter');
  await expect(historicalTool.locator('dl')).toBeVisible();
  await expect(historicalTool.locator('dl')).toContainText('pending.txt');
  await expect(app.getByRole('button', { name: 'Allow creation' })).toHaveCount(0);
});
