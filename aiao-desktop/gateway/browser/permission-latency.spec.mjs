import assert from 'node:assert/strict';
import { channel } from 'node:diagnostics_channel';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { modelGateway, textReply, toolReply } from '../test-support/model-fixture.mjs';
import { fileTool } from '../workspace-file.mjs';

test('30 次文件权限回调到用户可见确认卡的本机 P95 在 200ms 内', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  let name;
  let syntax = false;
  const { gateway, requests } = await modelGateway(t, desktop.origin, (body, res) => {
    if (body.messages.flatMap(m => m.content).some(block => block.type === 'tool_result')) return textReply(body, res);
    if (syntax) return toolReply(body, res, 'mcp__workspace__check_script', { name });
    toolReply(body, res, fileTool, { name, content: 'const value = 1;' });
  });
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  t.after(() => browser.close());
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  const wire = { prompts: 0, starts: 0, failures: 0 };
  page.on('websocket', socket => {
    if (new URL(socket.url()).port !== new URL(gateway.url).port) return;
    socket.on('framesent', ({ payload }) => {
      if (typeof payload === 'string' && JSON.parse(payload).kind === 'prompt') wire.prompts++;
    });
    socket.on('framereceived', ({ payload }) => {
      if (typeof payload !== 'string') return;
      const { kind } = JSON.parse(payload);
      if (kind === 'started') wire.starts++;
      if (kind === 'failed' || kind === 'error') wire.failures++;
    });
  });
  const { win, launch } = createHelpers(page);
  await page.goto(desktop.origin + '/?boot=0');
  await win('finder').waitFor();
  await launch('cladue');
  const app = win('coding');
  await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
  await app.getByLabel('Pairing code').fill(gateway.issue());
  await app.getByRole('button', { name: 'Connect', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Connected');
  const start = [];
  const received = () => start.push(performance.timeOrigin + performance.now());
  const clock = channel('aiao.desktop.gateway.file-permission');
  clock.subscribe(received);
  t.after(() => clock.unsubscribe(received));
  await app.evaluate(element => {
    const probe = (window.__filePermission = {
      visible: [],
      observed: 0,
      lastIntersectionRatio: null,
      clicks: 0,
      submits: 0,
      invalid: 0
    });
    element.addEventListener(
      'click',
      event => {
        if (event.target.closest('button[type=submit]')?.form?.querySelector('textarea')) probe.clicks++;
      },
      true
    );
    element.addEventListener(
      'submit',
      event => {
        if (event.target.querySelector('textarea')) probe.submits++;
      },
      true
    );
    element.addEventListener(
      'invalid',
      event => {
        if (event.target.matches('textarea')) probe.invalid++;
      },
      true
    );
    const seen = new WeakSet();
    const visible = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          window.__filePermission.lastIntersectionRatio = entry.intersectionRatio;
          if (entry.intersectionRatio < 1) continue;
          window.__filePermission.visible.push(performance.timeOrigin + entry.time);
          visible.unobserve(entry.target);
        }
      },
      { threshold: 1 }
    );
    new MutationObserver(() => {
      const option = element.querySelector('fieldset input');
      if (!option || seen.has(option)) return;
      seen.add(option);
      window.__filePermission.observed++;
      visible.observe(option);
    }).observe(element, { subtree: true, childList: true });
  });
  for (let index = 0; index < 30; index++) {
    name = `sample-${index}.txt`;
    await app.getByLabel('Message').fill(`Create ${name}`);
    await app.getByRole('button', { name: 'Send', exact: true }).click();
    try {
      await expect
        .poll(() => page.evaluate(() => window.__filePermission.visible.length), { timeout: 20_000 })
        .toBe(index + 1);
    } catch (error) {
      const browserProbe = await app
        .evaluate(
          element => ({
            controlPresent: !!element.querySelector('fieldset input'),
            controlsObserved: window.__filePermission.observed,
            controlsFullyVisible: window.__filePermission.visible.length,
            lastIntersectionRatio: window.__filePermission.lastIntersectionRatio,
            clicks: window.__filePermission.clicks,
            submits: window.__filePermission.submits,
            invalid: window.__filePermission.invalid,
            composerLength: element.querySelector('textarea')?.value.length ?? null
          }),
          undefined,
          { timeout: 1_000 }
        )
        .catch(() => null);
      t.diagnostic(
        JSON.stringify({
          sample: index + 1,
          modelRequests: requests.length,
          sdkCallbacks: start.length,
          wire,
          browserProbe
        })
      );
      throw error;
    }
    const finalName = index === 1 ? 'edited.js' : name;
    if (index === 0) {
      await app.getByLabel('Reason for declining (optional)').fill('Different project');
      await app.getByRole('button', { name: 'Decline', exact: true }).click();
      await expect(app.locator('article').last()).toContainText('Different project');
    } else {
      await app.getByLabel('File name', { exact: true }).fill(finalName);
      await app.getByRole('button', { name: 'Allow creation', exact: true }).click();
      await expect(app.locator('article').last()).toContainText(`Created workspace/${finalName}`);
    }
    await expect(app.getByRole('status')).toHaveText('Connected');
  }
  name = '../outside.txt';
  await app.getByLabel('Message').fill('Check the workspace boundary');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.locator('article').last()).toContainText('Gateway workspace policy denied');
  await expect(app.getByRole('status')).toHaveText('Connected');
  const end = await page.evaluate(() => window.__filePermission.visible);
  assert.equal(start.length, 31);
  assert.equal(end.length, 30);
  const samplesMs = end.map((time, i) => Math.round((time - start[i]) * 100) / 100);
  const p95Ms = samplesMs.toSorted((a, b) => a - b)[28];
  console.log(
    JSON.stringify({
      measurement: 'local-sdk-file-permission-to-visible-control',
      date: new Date().toISOString(),
      browser: browser.version(),
      samplesMs,
      p95Ms
    })
  );
  assert.ok(samplesMs.every(ms => ms >= 0));
  assert.ok(p95Ms <= 200);
  syntax = true;
  name = 'proposed.js';
  await app.getByLabel('Message').fill('Check the edited script');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.getByText('Check JavaScript syntax (node --check)', { exact: true })).toBeVisible();
  await app.getByLabel('File name', { exact: true }).fill('edited.js');
  await app.getByRole('button', { name: 'Allow syntax check', exact: true }).click();
  await expect(app.locator('article').last()).toContainText('edited.js: syntax OK');
});
