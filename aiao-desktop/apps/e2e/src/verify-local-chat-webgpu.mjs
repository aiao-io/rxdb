import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';
import { mkdir, rename, writeFile } from 'node:fs/promises';
import { arch, release } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { expect as baseExpect } from 'playwright/test';

import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { createPersistentProfile } from './fixtures/persistent-profile.mjs';
import { expectedIndexDigest, observeEntrypoint } from './harness/desktop-entrypoint.mjs';
import { createHelpers } from './harness/helpers.mjs';
import {
  failureKind,
  permittedModelRequest,
  realModelStages,
  recordModelStages
} from './harness/local-chat-webgpu.mjs';

const expect = baseExpect.configure({ timeout: 25_000 });
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();
const count = (map, key, amount = 1) => {
  map[key] = (map[key] ?? 0) + amount;
};

function artifactFor(stages, expected) {
  const models = new Set(stages.map(stage => stage.model.id));
  const files = globSync('worker-*.js', { cwd: outputRoot });
  const workers = files.filter(file => {
    const source = readFileSync(join(outputRoot, file), 'utf8');
    return [...models].every(id => source.includes(id));
  });
  assert.equal(workers.length, 1, 'Expected exactly one production model worker.');
  const indexSha256 = sha256(readFileSync(join(outputRoot, 'index.html')));
  assert.equal(indexSha256, expected, 'Unexpected Web entry digest.');
  return { indexSha256, worker: workers[0], workerSha256: sha256(readFileSync(join(outputRoot, workers[0]))) };
}

function monitorNetwork(context, localOrigin) {
  const owners = new WeakMap();
  let active;
  function recordResponse(response) {
    const request = response.request();
    const url = new URL(request.url());
    const stage = owners.get(request);
    if (!stage || url.origin === localOrigin) return;
    count(stage.responses, `${url.hostname} ${response.status()}`);
    if (!permittedModelRequest(url, request.method(), stage.online)) count(stage.unexpectedResponses, url.hostname);
  }
  context.on('request', request => {
    const owner = owners.get(request.redirectedFrom()) ?? active;
    if (owner) owners.set(request, owner);
  });
  context.on('response', recordResponse);
  context.on('requestfinished', request => {
    const stage = owners.get(request);
    const url = new URL(request.url());
    if (!stage || !permittedModelRequest(url, request.method(), stage.online)) return;
    count(stage.finished, url.hostname);
    const sizes = request.sizes().then(
      ({ responseBodySize }) => count(stage.bytes, url.hostname, responseBodySize),
      () => undefined
    );
    stage.pending.add(sizes);
    void sizes.finally(() => stage.pending.delete(sizes));
  });
  context.on('requestfailed', request => {
    const url = new URL(request.url());
    const stage = owners.get(request);
    if (stage && permittedModelRequest(url, request.method(), true)) count(stage.failed, url.hostname);
  });
  return {
    intercept: () =>
      context.route('**/*', route => {
        const request = route.request();
        const url = new URL(request.url());
        if (url.origin === localOrigin) return route.continue();
        const stage = owners.get(request) ?? active;
        if (stage && permittedModelRequest(url, request.method(), stage.online)) {
          count(stage.allowed, url.hostname);
          return route.continue();
        }
        if (stage) count(stage.blocked, url.hostname);
        return route.abort();
      }),
    begin(receipt, online) {
      receipt.network = {
        allowed: {},
        blocked: {},
        responses: {},
        unexpectedResponses: {},
        finished: {},
        bytes: {},
        failed: {}
      };
      active = { ...receipt.network, online, pending: new Set() };
      return active;
    }
  };
}

function cacheEntries(page, modelId) {
  return page.evaluate(async id => {
    const groups = (await caches.keys()).filter(name => name.startsWith('webllm/'));
    const counts = await Promise.all(
      groups.map(async name => {
        const cache = await caches.open(name);
        const count = (await cache.keys()).filter(key => new URL(key.url).pathname.includes(id)).length;
        return [name, count];
      })
    );
    return Object.fromEntries(counts.filter(([, count]) => count > 0));
  }, modelId);
}

async function openChat(page, desktop, artifact) {
  const entry = await page.goto(`${desktop.origin}/?boot=0`, { waitUntil: 'load' });
  assert.deepEqual((await observeEntrypoint(page, desktop.origin, entry, artifact.indexSha256)).problems, []);
  const helpers = createHelpers(page);
  await helpers.restored();
  await helpers.closeAll();
  await helpers.launch('Local Chat');
  return helpers.win('local-chat').getByRole('region', { name: 'Local Chat' });
}

async function selectModel(page, chat, label) {
  const model = chat.getByRole('combobox', { name: 'Model', exact: true });
  if ((await model.textContent()).trim() !== label) {
    await model.click();
    await page.getByRole('listbox', { name: 'Model', exact: true }).getByRole('option', { name: label }).click();
  }
  await expect(model).toHaveText(label);
}

async function enableThinking(page, chat) {
  await chat.getByRole('button', { name: 'Generation settings', exact: true }).click();
  const panel = page.getByRole('dialog', { name: 'Generation settings', exact: true });
  const thinking = panel.getByRole('switch', { name: 'Thinking mode' });
  await expect(thinking).toHaveAttribute('aria-checked', 'false');
  await thinking.click();
  await expect(thinking).toHaveAttribute('aria-checked', 'true');
  await panel.getByRole('button', { name: 'Done', exact: true }).click();
}

async function send(chat, prompt) {
  await chat.getByRole('textbox', { name: 'Type a message', exact: true }).fill(prompt);
  await chat.getByRole('button', { name: 'Send', exact: true }).click();
}

async function observeReply(page, chat, stage, receipt, checkpoint) {
  const alert = chat.locator('.chat-main').getByRole('alert');
  const transcript = chat.getByRole('log', { name: 'Conversation', exact: true });
  const finished = chat.getByRole('status').filter({ hasText: /^Ready to chat$/u });
  const finish = finished.or(alert).first();
  const start = performance.now();
  const ended = finish.waitFor({ state: 'visible', timeout: stage.kind === 'download' ? 720_000 : 240_000 }).then(
    () => ({ done: true }),
    error => ({ done: true, error })
  );
  receipt.samples = [];
  for (;;) {
    let timer;
    const tick = new Promise(resolve => {
      timer = setTimeout(() => resolve({ done: false }), 15_000);
    });
    const result = await Promise.race([ended, tick]);
    clearTimeout(timer);
    const ui = await chat.evaluate(
      root => ({
        progress: root.querySelector('progress')?.value ?? null,
        hasError: Boolean(root.querySelector('.chat-main [role="alert"]')),
        replyCharacters: root.querySelector('.message.assistant > p')?.textContent?.trim().length ?? 0
      }),
      undefined,
      { timeout: 5_000 }
    );
    receipt.samples.push({
      elapsedMs: Math.round(performance.now() - start),
      ...ui,
      cache: await cacheEntries(page, stage.model.id),
      bytes: { ...receipt.network.bytes }
    });
    await checkpoint();
    if (result.error) throw result.error;
    if (result.done) break;
  }
  assert.equal(await alert.isVisible(), false, 'Local Chat reported a load or generation error.');
  const reply = transcript.locator('.message.assistant > p');
  await expect(reply).toBeVisible();
  await expect(reply).not.toHaveText('No reply generated.');
  const text = (await reply.textContent()).trim();
  assert(text);
  receipt.replyCharacters = text.length;
  const thought = transcript.locator('details.thought > p');
  if (stage.kind === 'thinking') {
    await expect(thought).toHaveText(/\S/u);
    receipt.reasoningCharacters = (await thought.textContent()).trim().length;
  } else {
    await expect(thought).toHaveCount(0);
  }
}

async function exercise(page, chat, stage, receipt, checkpoint) {
  const cached = stage.kind === 'cache' || stage.kind === 'thinking';
  const before = await cacheEntries(page, stage.model.id);
  receipt.cacheBefore = before;
  if (cached) assert(before['webllm/model'] > 0, 'Expected a cached model.');
  else assert.deepEqual(before, {});
  if (stage.kind === 'idle') {
    await expect(chat.getByRole('combobox', { name: 'Model', exact: true })).toHaveText(stage.model.label);
    await expect(chat.getByRole('status')).toHaveText('Send a message to load the model.');
    return;
  }
  await selectModel(page, chat, stage.model.label);
  if (stage.kind === 'cache-miss') {
    await send(chat, 'Say hello in one sentence.');
    await expect(chat.locator('.chat-main').getByRole('alert')).toContainText('The model could not load', {
      timeout: 45_000
    });
    assert.deepEqual(await cacheEntries(page, stage.model.id), {});
    return;
  }
  if (stage.kind === 'thinking') await enableThinking(page, chat);
  await send(
    chat,
    stage.kind === 'thinking' ? 'Calculate 2 + 3, then give the answer.' : 'What is a cat? Answer in one sentence.'
  );
  await observeReply(page, chat, stage, receipt, checkpoint);
  receipt.cacheAfter = await cacheEntries(page, stage.model.id);
  assert(receipt.cacheAfter['webllm/model'] > 0);
  if (cached) assert.deepEqual(receipt.cacheAfter, before);
}

function checkTransport(stage, receipt) {
  const { network, workers } = receipt;
  assert.equal(workers, stage.kind === 'idle' ? 0 : 1, 'Incorrect number of new production Workers.');
  assert.deepEqual(network.unexpectedResponses, {});
  if (stage.kind === 'download') {
    assert(Object.keys(network.responses).some(key => key.endsWith(' 200')));
    assert(Object.values(network.bytes).some(bytes => bytes > 0));
    return;
  }
  assert.deepEqual(network.allowed, {});
  assert.deepEqual(network.responses, {});
  const blockedModel = Object.keys(network.blocked).some(host =>
    permittedModelRequest(new URL(`https://${host}`), 'GET', true)
  );
  assert.equal(blockedModel, stage.kind === 'cache-miss', 'Unexpected attempt to fetch model resources.');
}

async function browserPass(desktop, profile, artifact, stages, report, checkpoint) {
  const context = await profile.open();
  const network = monitorNetwork(context, desktop.origin);
  await network.intercept();
  const passed = await recordModelStages(
    stages,
    report.stages,
    async (stage, receipt) => {
      console.log(`>>> ${stage.name}`);
      const transport = network.begin(receipt, stage.kind === 'download');
      const page = await context.newPage();
      receipt.workers = 0;
      page.on('pageerror', error => report.errors.push(failureKind(error)));
      page.on('worker', worker => {
        if (worker.url() === `${desktop.origin}/${artifact.worker}`) receipt.workers++;
      });
      const errorsBefore = report.errors.length;
      try {
        const chat = await openChat(page, desktop, artifact);
        report.environment.chrome ??=
          context.browser()?.version() ??
          (await page.evaluate(async () => {
            const data = await navigator.userAgentData?.getHighEntropyValues(['fullVersionList']);
            return data?.fullVersionList?.find(({ brand }) => brand === 'Google Chrome')?.version ?? null;
          }));
        report.environment.webgpu ??= await page.evaluate(async () => {
          const adapter = await navigator.gpu?.requestAdapter({ powerPreference: 'high-performance' });
          if (!adapter) return null;
          return { fallback: adapter.info.isFallbackAdapter, shaderF16: adapter.features.has('shader-f16') };
        });
        assert(report.environment.chrome);
        assert.deepEqual(report.environment.webgpu, { fallback: false, shaderF16: true });
        await exercise(page, chat, stage, receipt, checkpoint);
      } finally {
        await page.close();
        await Promise.allSettled([...transport.pending]);
      }
      checkTransport(stage, receipt);
      assert.equal(report.errors.length, errorsBefore);
    },
    checkpoint
  );
  return passed && report.errors.length === 0;
}

async function main() {
  const { values } = parseArgs({
    options: {
      'control-only': { type: 'boolean' },
      'expected-index-sha256': { type: 'string' },
      output: { type: 'string' }
    }
  });
  const expected = expectedIndexDigest(values['expected-index-sha256']);
  assert(expected && values.output, 'Pass --expected-index-sha256=<digest> and --output=<json>.');
  assert(!git('status', '--porcelain'), 'Use a clean source checkout.');
  const stages = realModelStages(values['control-only']);
  const artifact = artifactFor(stages, expected);
  const report = {
    date: new Date().toISOString(),
    source: git('rev-parse', 'HEAD'),
    artifact,
    mode: values['control-only'] ? 'control-only' : 'all-models',
    environment: { arch: arch(), release: release(), headless: false },
    scope:
      'Real Chrome and GPU; isolated profile, browser-level network restriction only. No prompt, reply, URL or model data in the report.',
    stages: [],
    errors: [],
    passed: false
  };
  const output = resolve(values.output);
  await mkdir(dirname(output), { recursive: true });
  const checkpoint = async () => {
    const temporary = `${output}.${process.pid}.tmp`;
    await writeFile(temporary, `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600 });
    await rename(temporary, output);
  };
  const desktop = await startDesktopServer();
  let profile;
  try {
    profile = await createPersistentProfile({
      headless: false,
      contextOptions: { channel: 'chrome', serviceWorkers: 'block', locale: 'en-US' }
    });
    report.passed = await browserPass(desktop, profile, artifact, stages, report, checkpoint);
    assert.deepEqual(artifactFor(stages, expected), artifact);
    assert.equal(git('rev-parse', 'HEAD'), report.source);
  } catch (error) {
    report.errors.push(failureKind(error));
    report.passed = false;
  } finally {
    try {
      await profile?.dispose();
    } finally {
      await desktop.close();
    }
    await checkpoint();
  }
  console.log(report.stages.map(stage => `${stage.outcome}: ${stage.name}`).join('\n'));
  if (!report.passed) process.exitCode = 1;
}

if (import.meta.main) {
  try {
    await main();
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
