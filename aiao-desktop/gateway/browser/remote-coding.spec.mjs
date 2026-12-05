import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { modelGateway, questionReply, textReply } from '../test-support/model-fixture.mjs';

test('Launchpad → pair → ask and answer → usage → cancel → revoke', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  let mode = 'question';
  let stopped = false;
  const { gateway, requests } = await modelGateway(t, desktop.origin, (body, res) => {
    if (mode === 'reject') {
      res.writeHead(400, { 'Content-Type': 'application/json' });
      return res.end(
        JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fixture rejection' } })
      );
    }
    if (mode === 'hold') {
      res.once('close', () => {
        stopped = true;
      });
      return textReply(body, res, false);
    }
    if (body.messages.some(m => Array.isArray(m.content) && m.content.some(c => c.type === 'tool_result')))
      return textReply(body, res);
    questionReply(body, res);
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
  await launch('Remote Coding');
  const app = win('coding');
  await expect(app).toBeVisible();
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill('invalid');
  await page.route(gateway.url + '/pair', route => route.abort('connectionrefused'), { times: 1 });
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Gateway unavailable');
  await expect(app.getByRole('button', { name: 'Session history' })).toHaveCount(0);
  await expect(app.getByLabel('Message')).toHaveCount(0);
  await app.getByLabel('Pairing code').fill('invalid');
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Pairing rejected');
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Connected');
  await app.getByRole('button', { name: 'Session history' }).click();
  await expect(app).toContainText('No saved conversations');
  await app.getByLabel('Message').fill('Ask about my theme');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const tool = app.locator('[data-tool]');
  await expect(tool).toContainText('AskUserQuestion: In progress');
  await expect(tool.locator('dd')).toHaveText(['Which theme?']);
  await app.getByRole('radio', { name: 'Dark', exact: true }).check();
  await app.getByRole('button', { name: 'Answer', exact: true }).press('Enter');
  await expect(app.locator('[data-reply]')).toHaveText('桌面');
  await expect(app.locator('[data-usage]')).toHaveText('Tokens: 34 in / 6 out');
  await expect(tool).toContainText('AskUserQuestion: Completed');
  await expect(tool.locator('dd')).toHaveText(['Which theme?', /Dark/u]);
  assert.match(JSON.stringify(requests.at(-1).messages), /Dark/u);
  await app.getByRole('button', { name: 'Continue this conversation' }).click();
  await app.getByLabel('Message').fill('Remember my theme?');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const resumed = app.locator('article').filter({ hasText: 'Remember my theme?' });
  await expect(resumed.locator('[data-usage]')).toBeVisible();
  await expect(resumed.locator('[data-reply]')).toHaveText('桌面');
  const history = JSON.stringify(requests.at(-1).messages);
  assert.match(history, /Ask about my theme/u);
  assert.match(history, /Remember my theme/u);
  assert.match(history, /Dark/u);
  mode = 'reject';
  await app.getByLabel('Message').fill('Reject this turn');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Request failed');
  const rejected = app.locator('article').last();
  await expect(rejected).toContainText('The model rejected this request');
  await expect(rejected.locator('[data-usage]')).toHaveText('Tokens: 0 in / 0 out');
  mode = 'hold';
  await app.getByLabel('Message').fill('Keep streaming');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.locator('[data-reply]').last()).toHaveText('桌面');
  await app.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Cancelled');
  await expect.poll(() => stopped).toBe(true);
  await expect(app.getByRole('button', { name: 'Cancel', exact: true })).toHaveCount(0);
  gateway.revoke();
  await expect(app.getByRole('status')).toHaveText('Disconnected');
  await app.locator('.tl .c').click();
  await expect(app).toHaveCount(0);
  await launch('Remote Coding');
  await expect(app.getByRole('status')).toHaveText('Disconnected');
  await expect(app.locator('[data-usage]').first()).toHaveText('Tokens: 34 in / 6 out');
  await expect(app.getByRole('button', { name: 'Continue this conversation' })).toHaveCount(0);
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  await app.getByRole('button', { name: 'Session history' }).click();
  const archived = app.getByRole('button', { name: 'Ask about my theme', exact: true });
  await expect(archived, await app.ariaSnapshot()).toBeVisible();
  await archived.click();
  const playback = app.getByRole('region', { name: 'Conversation history' });
  await expect(playback).toContainText('Ask about my theme');
  await expect(playback).toContainText('Remember my theme?');
  await expect(playback).toContainText('桌面');
  await expect(playback).toContainText('Which theme?');
  await expect(playback).toContainText('Dark');
  await expect(playback.locator('[data-history-usage]')).toHaveText(['Tokens: 34 in / 6 out', 'Tokens: 17 in / 2 out']);
  const savedTool = playback.locator('[data-history-tool]');
  await expect(savedTool).toHaveCount(1);
  await expect(savedTool).toContainText('AskUserQuestion: Completed');
  await expect(savedTool).toContainText('Dark');
  await playback.getByRole('button', { name: 'Continue this conversation' }).click();
  mode = 'question';
  await app.getByLabel('Message').fill('Continue after pairing again');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const continued = app.locator('article').filter({ hasText: 'Continue after pairing again' });
  await expect(continued.locator('[data-usage]')).toHaveText('Tokens: 17 in / 2 out', { timeout: 20_000 });
  assert.match(JSON.stringify(requests.at(-1).messages), /Remember my theme/u);
});
