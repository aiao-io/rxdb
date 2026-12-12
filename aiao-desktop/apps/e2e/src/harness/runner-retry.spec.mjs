import assert from 'node:assert/strict';
import test from 'node:test';

import { runGroupWithRetry } from './runner.mjs';

/** 造一个干净的组结果（无问题）。 */
const clean = name => ({ group: name, result: {}, problems: [], seconds: 1 });
/** 造一个带问题的组结果。 */
const broken = name => ({ group: name, result: {}, problems: [`检查项未通过：${name} = false`], seconds: 1 });

test('首次通过就不再重试', async () => {
  const calls = [];
  const outcome = await runGroupWithRetry({
    group: { name: 'demo' },
    environment: {},
    retries: 2,
    runOnce: async () => {
      calls.push(1);
      return clean('demo');
    }
  });
  assert.equal(calls.length, 1);
  assert.equal(outcome.attempts, 1);
  assert.deepEqual(outcome.problems, []);
  assert.deepEqual(outcome.failedAttempts, []);
});

test('前两次失败第三次通过：以最后一次为准', async () => {
  let calls = 0;
  const outcome = await runGroupWithRetry({
    group: { name: 'demo' },
    environment: {},
    retries: 2,
    runOnce: async () => {
      calls++;
      return calls < 3 ?
          { ...broken('demo'), problems: [`attempt ${calls} failed`], seconds: calls * 2 }
        : clean('demo');
    }
  });
  assert.equal(calls, 3);
  assert.equal(outcome.attempts, 3);
  assert.deepEqual(outcome.problems, []);
  assert.deepEqual(outcome.failedAttempts, [
    { attempt: 1, seconds: 2, problems: ['attempt 1 failed'] },
    { attempt: 2, seconds: 4, problems: ['attempt 2 failed'] }
  ]);
});

test('三次全败：保留最后的问题并报告三次尝试', async () => {
  const outcome = await runGroupWithRetry({
    group: { name: 'demo' },
    environment: {},
    retries: 2,
    runOnce: async () => broken('demo')
  });
  assert.equal(outcome.attempts, 3);
  assert.deepEqual(outcome.problems, ['检查项未通过：demo = false']);
  assert.deepEqual(
    outcome.failedAttempts.map(({ attempt }) => attempt),
    [1, 2, 3]
  );
});

test('retries=0 只跑一次，失败也照实报告', async () => {
  let calls = 0;
  const outcome = await runGroupWithRetry({
    group: { name: 'demo' },
    environment: {},
    retries: 0,
    runOnce: async () => {
      calls += 1;
      return broken('demo');
    }
  });
  assert.equal(calls, 1);
  assert.equal(outcome.attempts, 1);
  assert.equal(outcome.problems.length, 1);
  assert.deepEqual(outcome.failedAttempts, [{ attempt: 1, seconds: 1, problems: outcome.problems }]);
});

test('onFinish 每次尝试都回调，最终结果带最后一次的回调', async () => {
  const finished = [];
  let calls = 0;
  await runGroupWithRetry({
    group: { name: 'demo' },
    environment: {},
    retries: 1,
    onFinish: outcome => finished.push(outcome),
    runOnce: async () => (++calls === 1 ? broken('demo') : clean('demo'))
  });
  assert.equal(finished.length, 2);
  assert.equal(finished[0].attempts, 1);
  assert.equal(finished[1].attempts, 2);
  assert.deepEqual(finished[1].problems, []);
});

test('重试组拿到同一份环境参数，各自独立执行', async () => {
  const environments = [];
  const outcome = await runGroupWithRetry({
    group: { name: 'demo' },
    environment: { browser: 'fake', origin: 'https://desktop.test' },
    retries: 1,
    runOnce: async (group, environment) => {
      environments.push(environment);
      return environments.length === 1 ? broken('demo') : clean('demo');
    }
  });
  assert.equal(outcome.attempts, 2);
  assert.deepEqual(environments[0], { browser: 'fake', origin: 'https://desktop.test' });
  assert.deepEqual(environments[1], environments[0]);
});
