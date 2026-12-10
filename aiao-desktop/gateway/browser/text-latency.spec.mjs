import assert from 'node:assert/strict';
import { channel } from 'node:diagnostics_channel';
import { test } from 'node:test';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { modelGateway, startReply, thinkingSummary } from '../test-support/model-fixture.mjs';

const alphabet = 'abcdefghijklmnopqrstuvwxyz0123';
async function stream(body, response) {
  const send = startReply(body, response);
  thinkingSummary(send);
  send({ type: 'content_block_start', index: 2, content_block: { type: 'text', text: '' } });
  for (const text of alphabet) {
    send({ type: 'content_block_delta', index: 2, delta: { type: 'text_delta', text } });
    await delay(35);
  }
  send({ type: 'content_block_stop', index: 2 });
  send({
    type: 'message_delta',
    delta: { stop_reason: 'end_turn', stop_sequence: null },
    usage: { output_tokens: 30 }
  });
  send({ type: 'message_stop' });
  response.end();
}

test('本机 SDK 收到连续 30 个增量到对应 DOM 更新的 P95 在 200ms 内', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  const { gateway, requests } = await modelGateway(t, desktop.origin, stream);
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
  await expect(app.getByRole('status')).toHaveText('Connected');
  const clock = channel('aiao.desktop.gateway.text-delta');
  const events = [];
  const received = () => events.push(performance.timeOrigin + performance.now());
  clock.subscribe(received);
  t.after(() => {
    clock.unsubscribe(received);
  });
  await app.evaluate(element => {
    window.__renderedDeltas = [];
    window.__renderedPrefixes = new Set();
    const observer = new MutationObserver(() => {
      const text = element.querySelector('[data-reply]')?.textContent ?? '';
      const length = text.length;
      const now = performance.timeOrigin + performance.now();
      if (text) window.__renderedPrefixes.add(text);
      while (window.__renderedDeltas.length < length) window.__renderedDeltas.push(now);
    });
    observer.observe(element, { subtree: true, childList: true, characterData: true });
  });
  await app.getByLabel('Message').fill('Stream the sample.');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.locator('[data-reply]')).toHaveText(alphabet);
  await expect(app.getByRole('status')).toHaveText('Connected');
  assert.equal(events.length, 30);
  const details = app.locator('article details');
  const view = app.getByRole('combobox', { name: 'Transcript view', exact: true });
  await expect(details).toHaveCount(0);
  await view.press('Control+o');
  await expect(details.locator('summary')).toHaveText('Thinking summary');
  await expect(details.locator('pre')).toBeHidden();
  await details.locator('summary').press('Enter');
  await expect(details.locator('pre')).toBeVisible();
  await expect(details.locator('pre')).toHaveText('Comparing the options.');
  await details.locator('summary').press('Space');
  await expect(details.locator('pre')).toBeHidden();
  assert.equal(requests[0].thinking.display, 'summarized');
  await expect(app).not.toContainText('fixture-opaque');
  const rendered = await page.evaluate(() => window.__renderedDeltas);
  assert.equal(rendered.length, 30);
  const prefixes = await page.evaluate(() => Array.from(window.__renderedPrefixes));
  assert.ok(prefixes.length > 1, 'Expected visible text before the final snapshot');
  assert.deepEqual(
    prefixes,
    prefixes.map(text => alphabet.slice(0, text.length))
  );
  assert.deepEqual(
    prefixes.map(text => text.length),
    prefixes.map(text => text.length).toSorted((a, b) => a - b)
  );
  const samplesMs = rendered.map((end, i) => Math.round((end - events[i]) * 100) / 100);
  const p95Ms = samplesMs.toSorted((a, b) => a - b)[28];
  console.log(
    JSON.stringify({
      measurement: 'local-sdk-text-to-dom',
      date: new Date().toISOString(),
      browser: browser.version(),
      samplesMs,
      p95Ms
    })
  );
  assert.ok(samplesMs.every(ms => ms >= 0));
  assert.ok(p95Ms <= 200);
  await view.click();
  await page.getByRole('option', { name: 'Normal', exact: true }).click();
  await app.getByRole('button', { name: 'Session history' }).click();
  await app.getByRole('button', { name: 'Stream the sample.', exact: true }).click();
  const replay = app.getByRole('region', { name: 'Conversation history' });
  const saved = replay.locator('details');
  await expect(saved).toHaveCount(0);
  await view.click();
  await page.getByRole('option', { name: 'Thinking', exact: true }).click();
  await expect(saved.locator('summary')).toBeVisible();
  await expect(saved.locator('pre')).toBeHidden();
  await saved.locator('summary').press('Enter');
  await expect(saved.locator('pre')).toBeVisible();
  await expect(saved.locator('pre')).toHaveText('Comparing the options.');
  for (const name of ['Verbose', 'Normal']) {
    await view.press('Control+o');
    await view.click();
    await expect(page.getByRole('option', { name, exact: true, selected: true })).toBeVisible();
    if (name === 'Verbose') {
      await expect(saved.locator('pre')).toBeVisible();
      await expect(saved.locator('pre')).toHaveText('Comparing the options.');
    }
    await page.keyboard.press('Escape');
  }
  await expect(saved).toHaveCount(0);
  await expect(replay.locator('app-coding-reply-text').filter({ hasText: alphabet })).toHaveText(alphabet);
  await expect(replay).not.toContainText('fixture-opaque');
});
