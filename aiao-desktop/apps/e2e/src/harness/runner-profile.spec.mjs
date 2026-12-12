import assert from 'node:assert/strict';
import test from 'node:test';

import { chromium } from 'playwright';

import { pwa } from '../groups/pwa.mjs';
import { runGroups } from './runner.mjs';

function fakeContext() {
  return {
    closed: false,
    route: async () => undefined,
    async newPage() {
      return { on: () => undefined };
    },
    async close() {
      this.closed = true;
    }
  };
}

test('只有 PWA 每次尝试都用新建的正常 profile，继承本次冒烟的浏览器参数', async t => {
  const profiles = [];
  const launches = t.mock.method(chromium, 'launchPersistentContext', async () => {
    const context = fakeContext();
    profiles.push(context);
    return context;
  });
  const ephemeral = fakeContext();
  const browser = { newContext: t.mock.fn(async () => ephemeral) };
  const launchOptions = { headless: true, channel: 'chromium', args: ['--disable-audio-output'] };
  const visited = [];
  const { outcomes } = await runGroups({
    groups: [
      {
        ...pwa,
        keys: ['installable'],
        async run({ context }) {
          visited.push(context);
          return { installable: visited.length === 2 };
        }
      },
      { name: 'shell', keys: ['shell'], run: async ({ context }) => ({ shell: context === ephemeral }) }
    ],
    browser,
    origin: 'http://127.0.0.1:9000',
    launchOptions,
    retries: 1
  });

  assert.equal(launches.mock.callCount(), 2);
  for (const { arguments: args } of launches.mock.calls) {
    assert.equal(args[0], '', '由 Playwright 每次创建并清理一个新临时目录，而不是复用用户目录');
    assert.deepEqual(args[1], {
      ...launchOptions,
      viewport: { width: 1440, height: 900 },
      locale: 'en-US',
      serviceWorkers: 'allow'
    });
  }
  assert.equal(browser.newContext.mock.callCount(), 1);
  assert.equal(browser.newContext.mock.calls[0].arguments[0].serviceWorkers, 'block');
  assert.deepEqual(visited, profiles);
  assert.notEqual(profiles[0], profiles[1]);
  assert.ok([...profiles, ephemeral].every(context => context.closed));
  assert.equal(outcomes[0].attempts, 2);
  assert.deepEqual(outcomes[0].failedAttempts[0].problems, ['检查项未通过：installable = false']);
  assert.deepEqual(
    outcomes.map(outcome => outcome.problems),
    [[], []]
  );
});

test('持久上下文创建页面失败时关闭上下文和对应的服务器', async t => {
  const context = fakeContext();
  const setupError = new Error('页面创建失败');
  t.mock.method(context, 'newPage', async () => {
    throw setupError;
  });
  t.mock.method(chromium, 'launchPersistentContext', async () => context);
  const closeServer = t.mock.fn();
  await assert.rejects(
    runGroups({
      groups: [pwa],
      serve: async () => ({ origin: 'http://127.0.0.1:9000', close: closeServer })
    }),
    error => error === setupError
  );
  assert.equal(context.closed, true);
  assert.equal(closeServer.mock.callCount(), 1);
});

test('重试前的异常同时保留通用操作位置和检查组调用点，不输出机器目录', async () => {
  const context = fakeContext();
  const browser = { newContext: async () => context };
  const error = new Error('waiting for event "filechooser"');
  error.stack = [
    `Error: ${error.message}`,
    '    at selectBackup (file:///private/tmp/workspace/groups/backup-storage.mjs:41:43)',
    '    at async Object.run (file:///private/tmp/workspace/groups/backup-storage.mjs:173:5)',
    '    at async runGroup (file:///private/tmp/workspace/harness/runner.mjs:65:22)'
  ].join('\n');
  let attempts = 0;
  const { outcomes } = await runGroups({
    groups: [
      {
        name: 'backup-import',
        keys: ['imported'],
        async run() {
          if (++attempts === 1) throw error;
          return { imported: true };
        }
      }
    ],
    browser,
    origin: 'http://127.0.0.1:9000',
    retries: 1
  });

  const [outcome] = outcomes;
  assert.deepEqual(outcome.problems, []);
  assert.equal(outcome.attempts, 2);
  const [problem] = outcome.failedAttempts[0].problems;
  assert.match(problem, /waiting for event "filechooser"/u);
  assert.match(problem, /groups\/backup-storage\.mjs:41.*groups\/backup-storage\.mjs:173/u);
  assert.doesNotMatch(problem, /private\/tmp|harness\/runner/u);
});
