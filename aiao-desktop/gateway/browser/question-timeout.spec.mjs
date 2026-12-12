import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { modelGateway, questionReply, textReply } from '../test-support/model-fixture.mjs';

test('提问超时后关闭表单、向模型反馈原因，并允许取消仍在执行的回合', { timeout: 110_000 }, async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  const { gateway, requests } = await modelGateway(t, desktop.origin, (body, res) => {
    if (body.messages.flatMap(message => message.content).some(block => block.type === 'tool_result'))
      return textReply(body, res, false);
    questionReply(body, res);
  });
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  t.after(() => browser.close());
  const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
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
  await app.getByLabel('Message').fill('Wait for an answer.');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const answer = app.getByRole('button', { name: 'Answer', exact: true });
  const pendingQuestion = app.getByRole('button', { name: 'Answer pending question', exact: true });
  await expect(answer).toBeVisible();
  await expect(pendingQuestion).toBeVisible();
  await expect(app).toContainText('The gateway declines unanswered questions after 60 seconds.');
  await expect(app.locator('[data-reply]')).toHaveText('桌面', { timeout: 80_000 });
  const result = requests
    .at(-1)
    .messages.flatMap(msg => msg.content)
    .find(block => block.type === 'tool_result');
  assert.equal(result.is_error, true);
  assert.match(result.content, /timed out/u);
  await expect(answer).toHaveCount(0);
  await expect(pendingQuestion).toHaveCount(0);
  await expect(app.locator('.composer-controls')).toContainText('Running…');
  const tool = app.locator('[data-tool]');
  await tool.locator('summary').click();
  await expect(tool.locator('dl')).toBeVisible();
  await expect(tool.locator('dl')).toContainText('Question timed out');
  await app.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Cancelled');
});
