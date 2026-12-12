import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import { chromium, expect } from 'playwright/test';
import { startDesktopServer } from '../../apps/e2e/src/desktop-server.mjs';
import { createHelpers } from '../../apps/e2e/src/harness/helpers.mjs';
import { beginDelivery } from '../delivery-journal.mjs';
import { modelGateway, questionReply, startReply, textReply, transcriptReply } from '../test-support/model-fixture.mjs';

test('Claude Desktop DeepSeek 交互：会话右栏和原序对话在回放时保持一致', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  const model = 'deepseek-v4-pro';
  const { gateway, requests } = await modelGateway(t, desktop.origin, transcriptReply, undefined, {
    listModels: (_req, res) =>
      res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: [{ id: model }] }))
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
  const prompt = 'DeepSeek test: ask me which theme.';
  await app.getByLabel('Message').fill(prompt);
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const rail = app.getByRole('region', { name: 'Session details' });
  const context = rail.locator('summary').filter({ hasText: /^Context$/u });
  const contextButton = app.getByRole('button', { name: /^Context (usage|\d+(?:\.\d+)?% used)$/u });
  await expect(rail.getByText('Environment', { exact: true })).toBeVisible({ timeout: 20_000 });
  await expect(rail.getByText('This computer', { exact: true })).toBeVisible();
  const runtime = rail.locator('summary').filter({ hasText: /^Runtime details$/u });
  await runtime.press('Enter');
  await expect(rail.getByText(model, { exact: true })).toBeVisible();
  await runtime.press('Enter');
  await expect(rail).toContainText('The breakdown loads when this turn ends.');
  await app.getByRole('radio', { name: 'Dark', exact: true }).check();
  await app.getByRole('button', { name: 'Answer', exact: true }).press('Enter');
  const turns = app.locator('article');
  const visibleOrder = root =>
    root.locator('app-coding-transcript-activity app-coding-reply-text, app-coding-transcript-activity summary');
  const order = ['I will ask which theme.', 'Ask a question · Completed', 'The theme is dark.'];
  await expect(visibleOrder(turns)).toHaveText(order, { timeout: 20_000 });
  const transcriptView = app.getByRole('combobox', { name: 'Transcript view', exact: true });
  await transcriptView.click();
  await page.getByRole('option', { name: 'Thinking', exact: true }).click();
  await expect(visibleOrder(turns)).toHaveText([...order.slice(0, 2), 'Thinking summary', order[2]]);
  const thinking = turns.locator('details').filter({ hasText: 'Thinking summary' });
  await expect(thinking.locator('pre')).toBeHidden();
  await thinking.locator('summary').press('Enter');
  await expect(thinking.locator('pre')).toBeVisible();
  await transcriptView.click();
  await page.getByRole('option', { name: 'Normal', exact: true }).click();
  await expect(visibleOrder(turns)).toHaveText(order);
  const copy = turns.getByRole('button', { name: 'Copy response', exact: true });
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: desktop.origin });
  await copy.press('Enter');
  await expect(turns.locator('.response-actions [aria-live="polite"]')).toHaveText('Copied response');
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    'I will ask which theme.\n\nThe theme is dark.'
  );
  const meter = rail.getByRole('meter', { name: 'Context usage' });
  await expect(meter).toBeVisible();
  const usage = await meter.getAttribute('value');
  const limit = await meter.getAttribute('max');
  assert.ok(Number(usage) > 0 && Number(limit) > 0);
  assert.deepEqual(
    requests.map(request => request.model),
    [model, model]
  );

  const toggle = app.getByRole('button', { name: 'Session details' });
  await toggle.press('Enter');
  await expect(rail).toHaveCount(0);
  await contextButton.press('Enter');
  await expect(context).toBeFocused();
  await expect(rail).toBeVisible();
  await app.getByRole('button', { name: 'Session history' }).click();
  await app.getByRole('button', { name: prompt, exact: true }).click();
  const history = app.getByRole('region', { name: 'Conversation history' });
  await expect(visibleOrder(history)).toHaveText(order);
  await transcriptView.click();
  await page.getByRole('option', { name: 'Thinking', exact: true }).click();
  await expect(visibleOrder(history)).toHaveText([...order.slice(0, 2), 'Thinking summary', order[2]]);
  await expect(history.locator('p.user-message')).toHaveText(prompt);
  await expect(history.getByRole('button', { name: 'Copy response', exact: true }).last()).toBeVisible();
  await expect(meter).toHaveAttribute('value', usage);
  await expect(meter).toHaveAttribute('max', limit);
});

test('流式回复与历史回放都渲染原生 Markdown 结构及可独立复制的代码块', { timeout: 60_000 }, async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  const more = Promise.withResolvers();
  t.after(more.resolve);
  const code = '// 待办\nconst task = "水 & <茶>";';
  const prose = [
    '## 待办列表',
    '使用 **示例** 的 `task`。',
    '1. 创建事项\n2. 标记完成',
    '| 事项 | 状态 |\n| --- | --- |\n| 文档 | 完成 |'
  ].join('\n\n');
  const first = `${prose}\n\n\`\`\`typescript\n${code.slice(0, -4)}`;
  const last = `${code.slice(-4)}\n\`\`\`\n\n完成。`;
  const { gateway } = await modelGateway(t, desktop.origin, async (body, res) => {
    const send = startReply(body, res);
    send({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: first } });
    await more.promise;
    send({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: last } });
    send({ type: 'content_block_stop', index: 0 });
    send({ type: 'message_delta', delta: { stop_reason: 'end_turn' }, usage: { output_tokens: 24 } });
    send({ type: 'message_stop' });
    res.end();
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
  const prompt = 'Show a Markdown task list';
  await app.getByLabel('Message').fill(prompt);
  await app.getByRole('button', { name: 'Send', exact: true }).click();

  const live = app.locator('[data-reply]');
  await expect(live.getByRole('heading', { name: '待办列表', level: 2 })).toBeVisible();
  await expect(live.getByRole('listitem')).toHaveCount(2);
  await expect(live.getByRole('table').getByRole('cell', { name: '完成' })).toBeVisible();
  const copyCode = live.getByRole('button', { name: 'Copy code', exact: true });
  await copyCode.focus();
  await expect(live.locator('pre > code')).toHaveJSProperty('textContent', code.slice(0, -4));
  more.resolve();
  await expect(app.getByRole('button', { name: 'Copy response', exact: true })).toBeVisible();
  await expect(copyCode).toBeFocused();
  await expect(live.locator('.tok-string')).toHaveText('"水 & <茶>"');
  await page.context().grantPermissions(['clipboard-read', 'clipboard-write'], { origin: desktop.origin });
  await copyCode.press('Enter');
  await expect(live.getByRole('status')).toHaveText('Copied code');
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), code);

  await app.getByRole('button', { name: 'Session history' }).click();
  await app.getByRole('button', { name: prompt, exact: true }).click();
  const history = app.getByRole('region', { name: 'Conversation history' });
  await expect(history.getByRole('table')).toBeVisible();
  await expect(history.locator('pre > code')).toHaveJSProperty('textContent', code);
  await history.getByRole('button', { name: 'Copy response', exact: true }).press('Enter');
  await expect(history.getByText('Copied response', { exact: true })).toBeVisible();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), first + last);
});

test('Launchpad → pair → ask and answer → usage → cancel → revoke', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  let mode = 'question';
  let stopped = false;
  const { gateway, requests, cwd } = await modelGateway(t, desktop.origin, (body, res) => {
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
  await launch('cladue');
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
  await expect(tool.locator('summary')).toHaveText('Ask a question · In progress', { timeout: 20_000 });
  await expect(tool.locator('dl')).toBeHidden();
  await tool.locator('summary').press('Enter');
  await expect(tool.locator('dd')).toHaveText(['AskUserQuestion', 'Which theme?']);
  await app.locator('.tl .c').click();
  await expect(app).toHaveCount(0);
  await launch('cladue');
  const pendingQuestion = app.getByRole('button', { name: 'Answer pending question', exact: true });
  await expect(pendingQuestion).toBeVisible();
  await pendingQuestion.press('Enter');
  await expect(app.getByRole('form', { name: 'Question from cladue' })).toBeFocused();
  await expect(app.getByRole('radio', { name: 'Dark', exact: true })).toBeInViewport();
  await app.getByRole('radio', { name: 'Dark', exact: true }).check();
  await app.getByRole('button', { name: 'Answer', exact: true }).press('Enter');
  await expect(app.locator('[data-reply]')).toHaveText('桌面');
  await expect(app.locator('[data-usage]')).toHaveText('Tokens: 34 in / 6 out');
  await expect(pendingQuestion).toHaveCount(0);
  await expect(tool.locator('summary')).toHaveText('Ask a question · Completed');
  const view = app.getByRole('combobox', { name: 'Transcript view', exact: true });
  await view.click();
  await expect(page.getByRole('option', { name: 'Normal', exact: true, selected: true })).toBeVisible();
  await expect(page.getByRole('option', { name: 'Thinking', exact: true })).toHaveCount(0);
  await page.keyboard.press('Escape');
  await app.getByLabel('Message').press('Control+o');
  await expect(tool.locator('dl')).toBeVisible();
  await expect(tool.locator('dd')).toHaveText(['AskUserQuestion', 'Which theme?', /Dark/u]);
  await app.getByLabel('Message').press('Control+o');
  await expect(tool.locator('dl')).toBeHidden();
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
  await expect(app.locator('.composer-controls')).toContainText('Running…');
  await app.getByRole('button', { name: 'Cancel', exact: true }).click();
  await expect(app.getByRole('status')).toHaveText('Cancelled');
  await expect.poll(() => stopped).toBe(true);
  await expect(app.getByRole('button', { name: 'Cancel', exact: true })).toHaveCount(0);
  gateway.revoke();
  const connectionStatus = app.locator('.endpoint').getByRole('status');
  await expect(connectionStatus).toHaveText('Disconnected');
  await app.locator('.tl .c').click();
  await expect(app).toHaveCount(0);
  await launch('cladue');
  await expect(connectionStatus).toHaveText('Pairing rejected');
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
  await expect(savedTool.locator('summary')).toHaveText('Ask a question · Completed');
  await expect(savedTool.locator('dl')).toBeHidden();
  await view.click();
  await page.getByRole('option', { name: 'Verbose', exact: true }).click();
  await expect(savedTool.locator('dl')).toBeVisible();
  await expect(savedTool.locator('dl')).toContainText('Dark');
  await playback.getByRole('button', { name: 'Continue this conversation' }).click();
  mode = 'question';
  await app.getByLabel('Message').fill('Continue after pairing again');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  const continued = app.locator('article').filter({ hasText: 'Continue after pairing again' });
  await expect(continued.locator('[data-usage]')).toHaveText('Tokens: 17 in / 2 out', { timeout: 20_000 });
  assert.match(JSON.stringify(requests.at(-1).messages), /Remember my theme/u);
  await app.getByLabel('Message').fill('Draft while away');
  await app.locator('.tl .c').click();
  await expect(app).toHaveCount(0);
  await launch('cladue');
  await expect(playback).toContainText('Remember my theme?');
  await expect(app.getByLabel('Message')).toHaveValue('Draft while away');
  const rename = app.getByRole('button', { name: 'Rename session', exact: true });
  await expect(rename).toBeEnabled();
  await rename.press('Enter');
  const title = app.getByRole('textbox', { name: 'Session title', exact: true });
  await expect(title).toBeFocused();
  await title.fill('Discarded draft title');
  await title.press('Escape');
  await expect(rename).toBeFocused();
  await rename.press('Enter');
  await title.fill('Theme investigation');
  await title.press('Enter');
  await expect(rename).toHaveText('Theme investigation');
  await app.getByRole('button', { name: 'Session history' }).click();
  const renamedSession = app.getByRole('button', { name: 'Theme investigation', exact: true });
  await expect(renamedSession).toBeVisible();

  const message = app.getByLabel('Message');
  await app.getByRole('button', { name: 'New', exact: true }).click();
  await expect(message).toHaveValue('');
  await message.fill('Unsent new task');
  await renamedSession.click();
  await expect(message).toHaveValue('Draft while away');
  await app.getByRole('button', { name: 'New', exact: true }).click();
  await expect(message).toHaveValue('Unsent new task');
  const back = app.getByRole('button', { name: 'Back to previous session', exact: true });
  const forward = app.getByRole('button', { name: 'Forward to next session', exact: true });
  await expect(forward).toBeDisabled();
  await back.press('Enter');
  await expect(playback).toContainText('Remember my theme?');
  await expect(message).toHaveValue('Draft while away');
  await expect(rename).toHaveText('Theme investigation');
  await forward.press('Enter');
  await expect(message).toHaveValue('Unsent new task');
  await expect(playback).toHaveCount(0);
  await expect(forward).toBeDisabled();
  for (let index = 0; index < 21; index++) {
    beginDelivery(cwd, { id: randomUUID(), sessionId: randomUUID() }, `Later conversation ${index}`).close();
  }
  await app.getByRole('button', { name: 'Session history' }).click();
  await expect(app.getByRole('button', { name: 'Later conversation 20', exact: true })).toBeVisible();
  await expect(renamedSession).toHaveCount(0);
  await app.getByLabel('Message').press('ControlOrMeta+k');
  const searchDialog = app.getByRole('dialog', { name: 'Search sessions' });
  const search = searchDialog.getByRole('searchbox', { name: 'Search session titles' });
  await expect(search).toBeFocused();
  await search.fill('THEME INVESTIGATION');
  await searchDialog.getByRole('button', { name: 'Theme investigation', exact: true }).click();
  await expect(playback).toContainText('Remember my theme?');
  await expect(message).toHaveValue('Draft while away');
  await expect(searchDialog).toHaveCount(0);
  await expect(rename).toHaveText('Theme investigation');
  await expect(renamedSession).toHaveCount(0);
  await playback.getByRole('button', { name: 'Continue this conversation' }).click();
  await app.getByLabel('Message').fill('Continue the older conversation');
  await app.getByRole('button', { name: 'Send', exact: true }).click();
  await expect(app.locator('[data-reply]')).toHaveText('桌面');
  assert.match(JSON.stringify(requests.at(-1).messages), /Remember my theme/u);
  await app.getByRole('button', { name: 'New', exact: true }).click();
  await expect(message).toHaveValue('Unsent new task');
});

test('cladue opens the latest history and preserves the visible message when loading earlier turns', async t => {
  const desktop = await startDesktopServer();
  t.after(() => desktop.close());
  const { gateway, cwd } = await modelGateway(t, desktop.origin, textReply);
  const sessionId = randomUUID();
  const firstPrompt = 'Long conversation turn 1';
  for (let index = 1; index <= 16; index++) {
    const turn = beginDelivery(cwd, { id: randomUUID(), sessionId }, `Long conversation turn ${index}`);
    turn.append(`Saved answer ${index}\n\n${'A line from the previous task.\n\n'.repeat(4)}`);
    turn.close();
  }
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
  await app.getByRole('button', { name: 'Session history' }).click();
  await app.getByRole('button', { name: firstPrompt, exact: true }).click();
  const history = app.getByRole('region', { name: 'Conversation history' });
  await expect(history.getByText('Long conversation turn 16', { exact: true })).toBeInViewport();
  await expect(history.getByRole('button', { name: 'Continue this conversation' })).toHaveCount(0);
  await expect(app.getByRole('button', { name: 'Send', exact: true })).toBeDisabled();
  await expect(history.getByText(firstPrompt, { exact: true })).toHaveCount(0);
  const previous = history.getByRole('button', { name: 'Load earlier messages', exact: true });
  await previous.scrollIntoViewIfNeeded();
  const anchor = history.getByText('Long conversation turn 7', { exact: true });
  const top = () => anchor.evaluate(element => element.getBoundingClientRect().top);
  const originalTop = await top();
  await previous.click();
  await expect(history.getByText(firstPrompt, { exact: true })).toBeAttached();
  await expect(previous).toHaveCount(0);
  await expect.poll(async () => Math.abs((await top()) - originalTop)).toBeLessThan(3);
  await expect(history.getByText('Long conversation turn 16', { exact: true })).toHaveCount(1);
});

test(
  'cladue reconnects after a transport loss without pairing again and restores the partial reply',
  { timeout: 30_000 },
  async t => {
    const desktop = await startDesktopServer();
    t.after(() => desktop.close());
    const stopped = Promise.withResolvers();
    const { gateway, requests } = await modelGateway(t, desktop.origin, (body, res) => {
      if (JSON.stringify(body.messages).includes('Continue after reconnect')) {
        return textReply(body, res, true, false, ['Resumed']);
      }
      res.once('close', stopped.resolve);
      textReply(body, res, false);
    });
    const browser = await chromium.launch({ args: ['--disable-gpu'] });
    t.after(() => browser.close());
    const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
    const socketUrl = new URL('/chat', gateway.url);
    socketUrl.protocol = 'ws:';
    let browserSocket;
    let upstream;
    let pairingAttempts = 0;
    await page.routeWebSocket(socketUrl.href, route => {
      browserSocket = route;
      upstream = route.connectToServer();
    });
    await page.route('**/*', route => {
      const { origin, pathname } = new URL(route.request().url());
      if (origin === gateway.url && pathname === '/pair') pairingAttempts++;
      return [desktop.origin, gateway.url].includes(origin) ? route.continue() : route.abort();
    });
    const { launch, win } = createHelpers(page);
    await page.goto(desktop.origin + '/?boot=0');
    await win('finder').waitFor();
    await launch('cladue');
    const app = win('coding');
    await app.getByLabel('Gateway port').fill(new URL(gateway.url).port);
    await app.getByLabel('Pairing code').fill(gateway.issue());
    await app.getByRole('button', { name: 'Connect', exact: true }).click();
    await expect(app.getByRole('status')).toHaveText('Connected');
    await app.getByLabel('Message').fill('Interrupted by the network');
    await app.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(app.locator('[data-reply]')).toHaveText('桌面', { timeout: 20_000 });
    assert.ok(browserSocket && upstream);
    await upstream.close({ code: 4001 });
    await browserSocket.close({ code: 4001 });
    await expect(app.locator('.endpoint').getByRole('status')).toHaveText('Disconnected');
    await stopped.promise;
    await app.getByRole('button', { name: 'Reconnect', exact: true }).click();
    const history = app.getByRole('region', { name: 'Conversation history' });
    await expect(history).toContainText('Interrupted by the network');
    await expect(history).toContainText('桌面');
    await expect(history).toContainText('Reply interrupted');
    await expect(app.locator('[data-reply]')).toHaveCount(0);
    await expect(app.getByRole('button', { name: 'Send', exact: true })).toBeEnabled();
    assert.equal(pairingAttempts, 1);
    assert.equal(requests.length, 1);
    await history.getByRole('button', { name: 'Continue this conversation' }).click();
    await app.getByLabel('Message').fill('Continue after reconnect');
    await app.getByRole('button', { name: 'Send', exact: true }).click();
    await expect(app.locator('[data-reply]')).toHaveText('Resumed', { timeout: 20_000 });
    assert.match(JSON.stringify(requests.at(-1).messages), /Interrupted by the network/u);
  }
);
