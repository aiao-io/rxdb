import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { pressUntil } from '../harness/a11y.mjs';
import { surgery } from '../harness/database.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const MESSAGES = 'desktop$chat_message';
const THREADS = 'desktop$chat_thread';
const ASSISTANT_PROMPT = 'What are our names?';
const ASSISTANT_REPLY = 'I am Aiao. You are Steve Jobs.';

function assistantWorker(loadNumber, firstPrompt, firstReply) {
  self.onmessage = ({ data }) => {
    if (data.type === 'load') {
      self.postMessage({ type: 'progress', progress: 0.6 });
      if (loadNumber === 1) return;
      const ready = loadNumber !== 2 && data.model === 'LFM2.5-350M-q4f16_1-MLC';
      self.postMessage(ready ? { type: 'ready' } : { type: 'error', reason: 'load', detail: 'Fixture load failed' });
      return;
    }
    const [identity, ...history] = data.messages;
    if (identity.role !== 'system' || !identity.content.includes('Aiao') || !identity.content.includes('Steve Jobs')) {
      self.postMessage({ type: 'error', reason: 'generate', detail: 'Missing identity context' });
      return;
    }
    const reply =
      history.length === 1 && history[0].content === firstPrompt ? firstReply
      : history.length === 3 && history[0].content === firstPrompt && history[1].content === firstReply ?
        'I remember our names.\n' + 'A longer reply stays inside its own bubble.\n'.repeat(35)
      : 'Missing chat history.';
    self.postMessage({ type: 'delta', content: reply });
    self.postMessage({ type: 'ready' });
  };
}

async function mockAssistantWorker(session) {
  const workers = globSync('worker-*.js', { cwd: session.distRoot }).filter(file =>
    readFileSync(join(session.distRoot, file), 'utf8').includes('LFM2.5-350M-q4f16_1-MLC')
  );
  expect(workers).toHaveLength(1);
  let loads = 0;
  await session.page.route(`**/${workers[0]}`, route =>
    route.fulfill({
      contentType: 'text/javascript',
      headers: { 'Cross-Origin-Embedder-Policy': 'require-corp' },
      body: `(${assistantWorker.toString()})(${++loads}, ${JSON.stringify(ASSISTANT_PROMPT)}, ${JSON.stringify(ASSISTANT_REPLY)});`
    })
  );
  return () => loads;
}

const contrast = element => {
  const style = getComputedStyle(element);
  const luminance = color => {
    const values = color.match(/[\d.]+/g).map(Number);
    if (values.length > 3 && values[3] !== 1) return null;
    const linear = values.slice(0, 3).map(channel => {
      const value = channel / 255;
      return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
  };
  const ink = luminance(style.color);
  const colors = style.backgroundImage.match(/rgba?\([^)]*\)/g) ?? [style.backgroundColor];
  return Math.min(
    ...colors.map(color => {
      const surface = luminance(color);
      if (ink === null || surface === null) return 0;
      return (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05);
    })
  );
};

async function checkFixedSidebarHeader(page, win) {
  const grip = await win.locator('[data-rz="s"]').boundingBox();
  const x = grip.x + grip.width / 2;
  const y = grip.y + grip.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 240, { steps: 6 });
  await page.mouse.up();

  const search = win.getByRole('textbox', { name: 'Search conversations', exact: true });
  const compose = win.getByRole('button', { name: 'New Conversation', exact: true });
  const lights = win.locator('.tl');
  const list = win.locator('[data-clist]');
  const first = list.locator('[data-cid]').first();
  const last = list.locator('[data-cid]').last();
  await first.hover();
  const before = await Promise.all([
    search.boundingBox(),
    compose.boundingBox(),
    lights.boundingBox(),
    last.boundingBox()
  ]);
  await page.mouse.wheel(0, 650);
  await expect.poll(async () => (await last.boundingBox()).y).toBeLessThan(before[3].y - 20);
  expect(await Promise.all([search.boundingBox(), compose.boundingBox(), lights.boundingBox()])).toEqual(
    before.slice(0, 3)
  );
  await first.scrollIntoViewIfNeeded();
}

async function checkResizableSidebar(page, win) {
  const splitter = win.getByRole('separator', { name: 'Conversation Sidebar' });
  const sidebar = win.locator('.msg-list');
  const width = async () => Math.round((await sidebar.boundingBox()).width);
  const initial = await width();
  const windowBounds = await win.boundingBox();
  const drag = async (delta, finish) => {
    await splitter.hover();
    const box = await splitter.boundingBox();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x + delta, y, { steps: 6 });
    await finish();
    await page.mouse.up();
  };

  await drag(56, () => expect.poll(width).toBeGreaterThan(initial));
  const expanded = await width();
  await drag(-expanded + 85, async () => {
    await expect.poll(width).toBeLessThan(initial / 2);
    await page.keyboard.press('Escape');
  });
  await expect.poll(width).toBe(expanded);

  await drag(-expanded + 85, () => expect.poll(width).toBeLessThan(initial / 2));
  await expect(win.getByRole('textbox', { name: 'Search conversations', exact: true })).toBeHidden();
  const conversation = sidebar.getByRole('button', { name: 'John', exact: true });
  await conversation.click();
  await expect(conversation).toHaveAttribute('aria-pressed', 'true');

  await drag(160, () => expect.poll(width).toBeGreaterThan(initial / 2));
  await expect(win.getByRole('textbox', { name: 'Search conversations', exact: true })).toBeVisible();
  await expect(sidebar.locator('[data-cid].on')).toContainText('John');
  expect(await win.boundingBox()).toEqual(windowBounds);
}

export const localMessages = {
  name: 'local-messages',
  description: '发送即存储、刷新恢复、助手按需加载与多轮上下文',
  keys: [
    'localMessages.localScopeAndDetails',
    'localMessages.readableSelectionAndBubbles',
    'localMessages.draftsStayWithConversation',
    'localMessages.failedWriteKeepsDraft',
    'localMessages.closeIgnoresUnsentInput',
    'localMessages.retryCreatesOneMessage',
    'localMessages.pendingSaveBlocksClose',
    'localMessages.noSyntheticReply',
    'localMessages.createFailureAndRecovery',
    'localMessages.missingConversationKeepsDraft',
    'localMessages.composerOnlySend',
    'localMessages.persistenceAndKeyboard',
    'localMessages.assistantOnDemandAndIdentity',
    'localMessages.assistantRetryKeepsMessage',
    'localMessages.assistantPersistenceAndContext',
    'localMessages.cancelModelDownload',
    'localMessages.longReplyBubble',
    'localMessages.noViolations',
    'localMessages.fixedSidebarHeader',
    'localMessages.resizableSidebar'
  ],
  async run(session) {
    const { page, helpers } = session;
    const result = traced('local-messages');
    const sql = (statement, bindings) => surgery(session, db => db.shell.execute(statement, bindings));
    const rows = (statement, bindings) => surgery(session, db => db.shell.rows(statement, bindings));
    const win = () => helpers.win('messages');
    const input = () => win().getByRole('textbox', { name: 'Write a message', exact: true });
    const send = () => win().getByRole('button', { name: 'Send message', exact: true });
    const row = id => win().locator(`[data-cid="${id}"]`);
    const currentId = () => win().locator('.msg-c.on').getAttribute('data-cid');
    const open = async () => {
      await helpers.launch('Messages');
      await expect(input()).toBeEnabled();
      await expect(win().locator('.msg-c.on')).toHaveCount(1);
    };
    await session.openDesktop();
    await helpers.closeAll();
    const loads = await mockAssistantWorker(session);
    await open();
    await expect(win().locator('[data-cid]').nth(2)).toBeVisible();
    const ids = await win()
      .locator('[data-cid]')
      .evaluateAll(elements => elements.map(element => element.dataset.cid));
    const [assistantId, firstId, secondId] = ids;
    expect(await currentId()).toBe(assistantId);
    await expect(row(assistantId)).toContainText('Aiao');
    expect(loads()).toBe(0);
    await row(firstId).click();
    await expect(win()).not.toContainText('Local conversations, including sample data.');
    await expect(win().getByRole('button', { name: 'Calls unavailable' })).toBeDisabled();
    const details = win().getByRole('button', { name: 'Local conversation details', exact: true });
    await details.focus();
    await details.press('Enter');
    const dialog = page.getByRole('dialog', { name: 'Local conversation details', exact: true });
    await expect(dialog).toContainText(/\d+ local messages/);
    await expect(dialog).not.toContainText('Sample conversations are included.');
    await expect(dialog).not.toContainText('No messaging or calling service is connected.');
    await expect(dialog.getByRole('button', { name: 'Close Details' })).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(dialog).toHaveCount(0);
    await expect(details).toBeFocused();
    await win().getByRole('button', { name: 'Local conversation actions' }).click();
    await expect(page.getByRole('menuitem', { name: 'File sending unavailable', exact: true })).toHaveAttribute(
      'aria-disabled',
      'true'
    );
    await page.keyboard.press('Escape');
    result.localScopeAndDetails = true;
    expect(await win().locator('.msg-c.on').evaluate(contrast)).toBeGreaterThanOrEqual(4.5);
    expect(await win().locator('.bub.me').first().evaluate(contrast)).toBeGreaterThanOrEqual(4.5);
    result.readableSelectionAndBubbles = true;
    const initialCount = (await rows(`SELECT count(*) FROM "${MESSAGES}"`))[0][0];
    await input().fill('failed-first 🌏');
    const draftId = await input().getAttribute('data-message-draft-id');
    await row(secondId).click();
    await expect(input()).toHaveValue('');
    await input().fill('second-conversation-draft');
    await row(firstId).click();
    await expect(input()).toHaveValue('failed-first 🌏');
    await win().getByRole('textbox', { name: 'Search conversations' }).fill('second-conversation-draft');
    await expect(win().locator('[data-cid]')).toHaveCount(1);
    await row(secondId).click();
    await expect(input()).toHaveValue('second-conversation-draft');
    await win().getByRole('textbox', { name: 'Search conversations' }).fill('');
    await row(firstId).click();
    result.draftsStayWithConversation = true;
    expect(await page.evaluate(() => globalThis.dispatchEvent(new Event('beforeunload', { cancelable: true })))).toBe(
      true
    );
    await expect(win().getByRole('button', { name: /Save Locally|Discard Draft/ })).toHaveCount(0);
    await input().dispatchEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true });
    await expect(input()).toHaveValue('failed-first 🌏');
    expect(await rows(`SELECT count(*) FROM "${MESSAGES}"`)).toEqual([[initialCount]]);
    result.composerOnlySend = true;
    await sql(`CREATE TRIGGER fail_local_message BEFORE INSERT ON "${MESSAGES}"
      WHEN NEW.text LIKE 'failed-%' BEGIN SELECT RAISE(ABORT, 'Message storage unavailable'); END`);
    await input().press('Enter');
    await expect(win().getByRole('alert')).toContainText('Local storage could not complete this change. Try again.');
    await expect(input()).toHaveValue('failed-first 🌏');
    await expect(input()).toHaveAttribute('data-message-draft-id', draftId);
    expect(await rows(`SELECT id FROM "${MESSAGES}" WHERE id = ?`, [draftId])).toEqual([]);
    result.failedWriteKeepsDraft = true;
    const axe = await new AxeBuilder({ page }).include('.win[data-app="messages"]').analyze();
    result.noViolations = axe.violations;
    await sql('DROP TRIGGER fail_local_message');
    const reached = await pressUntil(page, focus => focus.app === 'messages' && focus.name === 'Send message');
    expect(reached.found).toBe(true);
    await page.keyboard.press('Enter');
    await expect(input()).toHaveValue('');
    await expect(win().locator('.bub.me').filter({ hasText: 'failed-first 🌏' })).toHaveCount(1);
    expect(await rows(`SELECT thread_id, text FROM "${MESSAGES}" WHERE id = ?`, [draftId])).toEqual([
      [firstId, 'failed-first 🌏']
    ]);
    await row(secondId).click();
    await expect(input()).toHaveValue('second-conversation-draft');
    result.retryCreatesOneMessage = true;
    await page.waitForTimeout(1500);
    expect(await rows(`SELECT count(*) FROM "${MESSAGES}"`)).toEqual([[initialCount + 1]]);
    expect(loads()).toBe(0);
    result.noSyntheticReply = true;
    await page.evaluate(
      () =>
        new Promise(resolve => {
          globalThis.__messageLock = navigator.locks.request(
            'aiao-desktop-data-write',
            () =>
              new Promise(release => {
                globalThis.__releaseMessageLock = release;
                resolve();
              })
          );
        })
    );
    await send().click();
    await expect(input()).toHaveAttribute('readonly', '');
    await expect(send()).toBeDisabled();
    await win().locator('.tl .c').click();
    await expect(win().getByRole('button', { name: 'New Conversation', exact: true })).toBeDisabled();
    await expect(win()).not.toHaveClass(/closing/);
    await page.evaluate(() => globalThis.__releaseMessageLock());
    await expect(win()).toHaveCount(0);
    expect(await rows(`SELECT thread_id FROM "${MESSAGES}" WHERE text = ?`, ['second-conversation-draft'])).toEqual([
      [secondId]
    ]);
    result.pendingSaveBlocksClose = true;
    await open();
    expect(await rows(`SELECT count(*) FROM "${MESSAGES}"`)).toEqual([[initialCount + 2]]);
    await session.reloadDesktop(page, { finder: false });
    await open();
    await row(firstId).click();
    await expect(win().locator('.bub.me').filter({ hasText: 'failed-first 🌏' })).toHaveCount(1);
    await row(secondId).click();
    await expect(win().locator('.bub.me').filter({ hasText: 'second-conversation-draft' })).toHaveCount(1);
    result.persistenceAndKeyboard = true;
    await sql(`CREATE TRIGGER fail_conversation_create BEFORE INSERT ON "${THREADS}"
      BEGIN SELECT RAISE(ABORT, 'Cannot create conversation'); END`);
    await win().getByRole('button', { name: 'New Conversation', exact: true }).click();
    await expect(win().getByRole('alert')).toContainText('Local storage could not complete this change');
    expect(await currentId()).toBe(secondId);
    await sql('DROP TRIGGER fail_conversation_create');
    await win().getByRole('button', { name: 'New Conversation', exact: true }).click();
    await expect
      .poll(async () => {
        const id = await currentId();
        return Boolean(id && !ids.includes(id));
      })
      .toBe(true);
    const created = await currentId();
    await expect(win().locator('.bub')).toHaveCount(0);
    expect(await rows(`SELECT id FROM "${MESSAGES}" WHERE thread_id = ?`, [created])).toEqual([]);
    result.createFailureAndRecovery = true;
    await input().fill('orphan draft must remain');
    await sql(`DELETE FROM "${THREADS}" WHERE id = ?`, [created]);
    await input().press('Enter');
    await expect(win().getByRole('alert')).toContainText('conversation is no longer available');
    await expect(input()).toHaveValue('orphan draft must remain');
    result.missingConversationKeepsDraft = true;
    await win().locator('.tl .c').click();
    await expect(win()).toHaveCount(0);
    expect(await rows(`SELECT text FROM "${MESSAGES}" WHERE text = ?`, ['orphan draft must remain'])).toEqual([]);
    result.closeIgnoresUnsentInput = true;
    await open();
    await checkFixedSidebarHeader(page, win());
    result.fixedSidebarHeader = true;
    await checkResizableSidebar(page, win());
    result.resizableSidebar = true;

    await row(assistantId).click();
    const transcript = () => win().getByRole('log', { name: 'Messages in this conversation' });
    const progress = () => win().getByRole('progressbar', { name: 'Loading LFM2.5 350M, about 210.4 MB' });
    const retry = () => win().getByRole('button', { name: 'Retry reply', exact: true });
    await expect(win()).not.toContainText('210.4 MB');
    await input().fill(ASSISTANT_PROMPT);
    expect(loads()).toBe(0);
    await input().press('Enter');
    await expect(progress()).toHaveAttribute('value', '60');
    await expect(win().getByText('Loading model… 60% · About 210.4 MB', { exact: true })).toBeVisible();
    await win().getByRole('button', { name: 'Cancel model download', exact: true }).click();
    await expect(progress()).toHaveCount(0);
    await expect(input()).toBeFocused();
    await expect(retry()).toBeEnabled();
    await expect(transcript().getByText(ASSISTANT_PROMPT, { exact: true })).toBeVisible();
    expect(await rows(`SELECT sender, text FROM "${MESSAGES}" WHERE thread_id = ?`, [assistantId])).toEqual([
      ['me', ASSISTANT_PROMPT]
    ]);
    expect(loads()).toBe(1);
    result.cancelModelDownload = true;
    await retry().click();
    await expect(win().getByRole('alert')).toContainText('The model could not load.');
    await retry().click();
    await expect(transcript().getByText(ASSISTANT_REPLY, { exact: true })).toBeVisible();
    expect(loads()).toBe(3);
    result.assistantOnDemandAndIdentity = true;
    expect(
      await rows(`SELECT sender, text FROM "${MESSAGES}" WHERE thread_id = ? ORDER BY position`, [assistantId])
    ).toEqual([
      ['me', ASSISTANT_PROMPT],
      ['them', ASSISTANT_REPLY]
    ]);
    result.assistantRetryKeepsMessage = true;
    const assistantAxe = await new AxeBuilder({ page }).include('.win[data-app="messages"]').analyze();
    result.noViolations = [...result.noViolations, ...assistantAxe.violations];

    await session.reloadDesktop(page, { finder: false });
    await open();
    await expect(transcript().getByText(ASSISTANT_PROMPT, { exact: true })).toBeVisible();
    await expect(transcript().getByText(ASSISTANT_REPLY, { exact: true })).toBeVisible();
    expect(loads()).toBe(3);
    await input().fill('Do you remember?');
    await send().click();
    const longReply = transcript().locator('.bub:not(.me)').filter({ hasText: 'I remember our names.' });
    await expect(longReply).toBeVisible();
    expect(
      await longReply.evaluate(bubble => {
        const log = bubble.parentElement;
        return bubble.clientHeight > log.clientHeight && bubble.scrollHeight <= bubble.clientHeight + 1;
      })
    ).toBe(true);
    await expect
      .poll(() =>
        longReply.evaluate(bubble => {
          const log = bubble.parentElement;
          return log.scrollHeight - log.clientHeight - log.scrollTop;
        })
      )
      .toBeLessThanOrEqual(1);
    result.longReplyBubble = true;
    result.assistantPersistenceAndContext = true;
    await helpers.closeAll();
    return { localMessages: result };
  }
};
