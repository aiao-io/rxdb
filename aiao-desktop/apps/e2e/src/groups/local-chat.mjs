import { globSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import AxeBuilder from '@axe-core/playwright';
import { expect } from 'playwright/test';
import { componentScripts, scriptNameOf } from '../harness/chunks.mjs';

const MODELS = [
  { name: 'LFM2.5 350M', downloadMB: 210.4 },
  { name: 'SmolLM2 360M', downloadMB: 212.5 },
  { name: 'SmolLM2 135M', downloadMB: 277.5 },
  { name: 'Qwen3 0.6B', downloadMB: 353.5 }
];

function modelWorker(fail) {
  self.onmessage = ({ data }) => {
    if (data.type === 'load') {
      const result = fail ? { type: 'error', reason: 'load', detail: 'Model fixture is offline' } : { type: 'ready' };
      self.postMessage({ type: 'progress', progress: 0.6 });
      self.postMessage(result);
    }
    if (data.type === 'generate') {
      const context = data.messages.map(message => message.content).join(' / ');
      const { thinking, temperature, topP, maxTokens } = data.options;
      const prefix = thinking ? '<think>Sampling ' + [temperature, topP, maxTokens].join(' / ') + '</think>' : '';
      self.postMessage({ type: 'delta', content: prefix + 'Reply to ' + context });
    }
    if (data.type === 'stop') self.postMessage({ type: 'ready' });
  };
}

async function mockModelWorker(session, failOnLoad = 0) {
  const workers = globSync('worker-*.js', { cwd: session.distRoot }).filter(file =>
    readFileSync(join(session.distRoot, file), 'utf8').includes('SmolLM2-135M-Instruct-q0f16-MLC')
  );
  expect(workers).toHaveLength(1);
  await session.page.evaluate(
    ({ filename, source, failOnLoad }) => {
      window.localChatWorkerLoads = 0;
      window.Worker = new Proxy(window.Worker, {
        construct(target, [url, options]) {
          if (new URL(url, location.href).pathname !== `/${filename}`) return new target(url, options);
          const failed = ++window.localChatWorkerLoads === failOnLoad;
          const fixture = URL.createObjectURL(new Blob([`${source}(${failed});`], { type: 'text/javascript' }));
          const worker = new target(fixture, options);
          worker.addEventListener('message', () => URL.revokeObjectURL(fixture), { once: true });
          return worker;
        }
      });
    },
    { filename: workers[0], source: `(${modelWorker.toString()})`, failOnLoad }
  );
  return () => session.page.evaluate(() => window.localChatWorkerLoads);
}

function controls({ helpers }) {
  const chat = helpers.win('local-chat').getByRole('region', { name: 'Local Chat' });
  return {
    chat,
    model: chat.getByRole('combobox', { name: 'Model', exact: true }),
    gear: chat.getByRole('button', { name: 'Generation settings', exact: true }),
    list: chat.getByRole('listbox', { name: 'Chats', exact: true }),
    prompt: chat.getByRole('textbox', { name: 'Type a message', exact: true }),
    transcript: chat.getByRole('log', { name: 'Conversation', exact: true }),
    status: chat.getByRole('status')
  };
}

export async function checkLocalChatAccessibility(session) {
  await session.helpers.closeAll();
  const requests = await mockModelWorker(session);
  await session.helpers.launch('Local Chat');
  const { chat, model, gear, prompt, transcript, status } = controls(session);
  await expect(chat).toBeVisible();
  await model.focus();
  await session.page.keyboard.press('Enter');
  const choices = session.page.getByRole('listbox', { name: 'Model', exact: true });
  await expect(choices).toBeVisible();
  const selectionAxe = await new AxeBuilder({ page: session.page }).include('.model-menu').analyze();
  await session.page.keyboard.press('Home');
  await session.page.keyboard.press('Enter');
  await expect(model).toHaveText('LFM2.5 350M');
  await expect(model).toBeFocused();
  await session.page.keyboard.press('Tab');
  await expect(chat.getByRole('button', { name: 'New chat', exact: true })).toBeFocused();
  await gear.focus();
  await session.page.keyboard.press('Enter');
  const settings = session.page.getByRole('dialog', { name: 'Generation settings' });
  await expect(settings).toBeVisible();
  await expect(settings.getByRole('switch', { name: 'Thinking mode' })).toBeDisabled();
  const temperature = settings.getByRole('slider', { name: 'Temperature' });
  await session.page.keyboard.press('Tab');
  await expect(temperature).toBeFocused();
  await session.page.keyboard.press('ArrowRight');
  await expect(temperature).toHaveValue('0.8');
  const settingsAxe = await new AxeBuilder({ page: session.page }).include('.settings-window').analyze();
  await session.page.keyboard.press('Escape');
  await expect(settings).not.toBeVisible();
  await expect(gear).toBeFocused();
  expect(await requests()).toBe(0);

  await prompt.focus();
  await session.page.keyboard.type('Hello');
  await session.page.keyboard.press('Shift+Enter');
  await session.page.keyboard.type('world');
  await expect(prompt).toHaveValue('Hello\nworld');
  await session.page.keyboard.press('Enter');
  await expect(transcript.getByText(/Reply to Hello\s+world/)).toBeVisible();
  await session.page.keyboard.press('Tab');
  await expect(chat.getByRole('button', { name: 'Stop', exact: true })).toBeFocused();
  await session.page.keyboard.press('Space');
  await expect(status).toHaveText('Ready to chat');
  const axe = await new AxeBuilder({ page: session.page }).include('app-local-chat').analyze();
  await session.helpers.closeAll();
  return {
    keyboardControls: [],
    noViolations: [...axe.violations, ...selectionAxe.violations, ...settingsAxe.violations].map(
      violation => violation.id
    )
  };
}

export const localChat = {
  name: 'local-chat',
  keys: ['localChat.onDemand', 'localChat.modelSwitch', 'localChat.streaming', 'localChat.retry', 'localChat.clear'],
  async run(session) {
    const settingsFiles = [...componentScripts(session.distRoot)]
      .filter(([, selectors]) => selectors.includes('app-local-chat-settings'))
      .map(([file]) => file);
    expect(settingsFiles).toHaveLength(1);
    const settingsRequests = [];
    session.page.on('request', request => {
      const file = scriptNameOf(request.url(), session.origin);
      if (settingsFiles.includes(file)) settingsRequests.push(file);
    });
    await session.openDesktop();
    const requests = await mockModelWorker(session, 2);
    await session.helpers.launch('Local Chat');
    const { chat, model, gear, list, prompt, transcript, status } = controls(session);
    const send = chat.getByRole('button', { name: 'Send', exact: true });
    const stop = chat.getByRole('button', { name: 'Stop', exact: true });
    await expect(model).toHaveText('SmolLM2 135M');
    await model.click();
    const choices = session.page.getByRole('listbox', { name: 'Model', exact: true });
    await expect(choices.getByRole('option')).toHaveCount(MODELS.length);
    for (const { name, downloadMB } of MODELS) {
      await expect(choices.getByRole('option', { name: new RegExp(name) })).toContainText(
        `≈ ${downloadMB} MB download`
      );
    }
    await expect(choices.getByRole('option', { name: /SmolLM2 135M/ })).toHaveAttribute('aria-selected', 'true');
    await session.page.keyboard.press('Escape');
    await expect(choices).not.toBeVisible();
    expect(settingsRequests).toEqual([]);
    await expect(send).toBeDisabled();
    await prompt.fill('first');
    expect(await requests()).toBe(0);
    await prompt.press('Enter');
    await expect(transcript.getByText('Reply to first', { exact: true })).toBeVisible();
    await expect(status).toHaveText('Generating reply…');
    await stop.click();
    await expect(status).toHaveText('Ready to chat');

    await chat.getByRole('button', { name: 'New chat', exact: true }).click();
    await expect(transcript.getByText('first', { exact: true })).toHaveCount(0);
    await prompt.fill('second');
    await send.click();
    await expect(transcript.getByText('Reply to second', { exact: true })).toBeVisible();
    await stop.click();
    await expect(status).toHaveText('Ready to chat');
    await list.getByRole('option', { name: 'first' }).click();
    await expect(transcript.getByText('Reply to first', { exact: true })).toBeVisible();
    await expect(transcript.getByText('second', { exact: true })).toHaveCount(0);

    await model.click();
    await choices.getByRole('option', { name: /Qwen3 0.6B/ }).click();
    await expect(model).toHaveText('Qwen3 0.6B');
    await expect(choices).not.toBeVisible();
    await gear.click();
    const settings = session.page.getByRole('dialog', { name: 'Generation settings' });
    await expect(settings.getByText(MODELS[3].name, { exact: true })).toBeVisible();
    expect(settingsRequests).toEqual(settingsFiles);
    await settings.getByRole('slider', { name: 'Temperature' }).press('End');
    await settings.getByRole('slider', { name: 'Top-p' }).press('Home');
    await settings.getByRole('slider', { name: 'Max output tokens' }).press('End');
    await settings.getByRole('switch', { name: 'Thinking mode' }).click();
    const done = settings.getByRole('button', { name: 'Done' });
    await done.click();
    await expect(settings).not.toBeVisible();
    await gear.click();
    await expect(settings.getByRole('switch', { name: 'Thinking mode' })).toHaveAttribute('aria-checked', 'true');
    expect(settingsRequests).toEqual(settingsFiles);
    await done.click();
    expect(await requests()).toBe(1);

    await prompt.fill('third');
    await send.click();
    await expect(chat.getByRole('alert')).toContainText('The model could not load');
    await chat.getByRole('button', { name: 'Retry message' }).click();
    await expect(transcript.getByText('Reply to first / Reply to first / third', { exact: true })).toBeVisible();
    await transcript.getByText('Model reasoning', { exact: true }).click();
    await expect(transcript.getByText('Sampling 2 / 0.05 / 2048', { exact: true })).toBeVisible();
    await stop.click();
    await expect(status).toHaveText('Ready to chat');
    return { localChat: { onDemand: true, modelSwitch: true, streaming: true, retry: true, clear: true } };
  }
};
