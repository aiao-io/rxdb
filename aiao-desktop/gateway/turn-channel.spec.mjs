import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { CODING_EFFORT_LEVELS, DEFAULT_CODING_MODELS } from './operator-config.mjs';
import { modelFixture, textReply, toolReply } from './test-support/model-fixture.mjs';
import { turnChannel } from './turn-channel.mjs';
import { checkTool } from './workspace-check.mjs';
import { privateWorkspace } from './workspace-path.mjs';

test('收到完成事件即可立即提交下个回合', { timeout: 20000 }, async t => {
  const config = await modelFixture(t, textReply);
  const results = [];
  const done = Promise.withResolvers();
  const channel = turnChannel(config, frame => {
    if (frame.kind === 'error' || frame.kind === 'failed') return done.reject(new Error(JSON.stringify(events)));
    if (frame.kind !== 'complete') return;
    results.push(frame);
    if (results.length === 1) channel.command({ kind: 'prompt', text: 'Second turn' });
    else done.resolve();
  });
  try {
    channel.command({ kind: 'prompt', text: 'First turn' });
    await done.promise;
    assert.equal(results.length, 2);
    assert.notEqual(results[0].turnId, results[1].turnId);
  } finally {
    await channel.cancel();
  }
});

test('真实 SDK 的检查许可只在当前连接和续聊中复用，下一段对话重新询问', { timeout: 20000 }, async t => {
  const config = await modelFixture(t, (body, res) => {
    if (body.messages.at(-1).content.some(block => block.type === 'tool_result')) return textReply(body, res);
    return toolReply(body, res, checkTool, { name: 'review.js' }, `toolu_${crypto.randomUUID()}`);
  });
  const root = await privateWorkspace(config.cwd);
  await writeFile(join(root, 'review.js'), 'throw Error("never execute")');
  const events = [];
  let done;
  const channel = turnChannel(config, frame => {
    events.push(frame);
    if (frame.kind === 'question')
      channel.command({
        kind: 'answer',
        turnId: frame.turnId,
        questionId: frame.questionId,
        answers: { action: 'allow', name: frame.file.name, remember: true }
      });
    if (frame.kind === 'complete') done.resolve(frame.sessionId);
    if (frame.kind === 'failed' || frame.kind === 'error') done.reject(new Error(JSON.stringify(events)));
  });
  async function submit(resume) {
    done = Promise.withResolvers();
    channel.command({ kind: 'prompt', text: 'Check this script', resume });
    return done.promise;
  }
  try {
    const session = await submit();
    await submit(session);
    await submit();
    assert.equal(events.filter(frame => frame.kind === 'question').length, 2);
    assert.deepEqual(
      events.filter(frame => frame.kind === 'tool_result').map(frame => frame.summary),
      Array(3).fill('review.js: syntax OK')
    );
  } finally {
    await channel.cancel();
  }
});

test('配对通道只读取操作者选择的工作树身份，不能由客户端指定路径', async () => {
  const events = [];
  const identity = { origin: 'https://github.com/example/notebook', branch: 'main', baseCommit: 'a'.repeat(40) };
  let reads = 0;
  const readRepository = async (...args) => {
    assert.equal(args.length, 0);
    reads++;
    if (reads === 2) throw new Error('private path');
    return identity;
  };
  const channel = turnChannel({ readRepository }, event => events.push(event));
  await channel.command({ kind: 'repository', directory: 'untrusted' });
  await channel.command({ kind: 'repository' });
  const disabled = turnChannel({}, event => events.push(event));
  await disabled.command({ kind: 'repository' });
  assert.deepEqual(events, [
    { kind: 'repository', identity },
    { kind: 'repository', error: 'unavailable' },
    { kind: 'repository', error: 'disabled' }
  ]);
});

test('失败与取消的终帧同样携带 sessionId，客户端可保留会话句柄', { timeout: 20000 }, async t => {
  const config = await modelFixture(t, (_body, res) =>
    res
      .writeHead(400, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fixture rejection' } }))
  );
  const events = [];
  let startedSession;
  const done = Promise.withResolvers();
  const channel = turnChannel(config, frame => {
    events.push(frame);
    if (frame.kind === 'started') startedSession = frame.sessionId;
    if (frame.kind === 'failed') done.resolve(frame);
  });
  try {
    channel.command({ kind: 'prompt', text: 'Will fail' });
    const failed = await done.promise;
    assert.equal(typeof startedSession, 'string');
    assert.equal(failed.sessionId, startedSession);
    assert.equal(failed.reason, 'model_error');
  } finally {
    await channel.cancel();
  }
});

for (const outcome of ['cancelled', 'failed']) {
  test(`有转录的首次${outcome}回合可以用原会话续聊`, { timeout: 20_000 }, async t => {
    let follow = false;
    const config = await modelFixture(t, (body, res) => {
      if (follow || outcome === 'cancelled') return textReply(body, res, follow);
      res.writeHead(400, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fixture rejection' } })
      );
    });
    let done = Promise.withResolvers();
    let interrupted = false;
    const channel = turnChannel(config, frame => {
      if (frame.kind === 'text' && !follow && !interrupted) {
        interrupted = true;
        channel.command({ kind: 'cancel', turnId: frame.turnId });
      }
      if (['cancelled', 'failed', 'complete', 'error'].includes(frame.kind)) done.resolve(frame);
    });
    try {
      channel.command({ kind: 'prompt', text: 'Remember the first task context.' });
      const first = await done.promise;
      assert.equal(first.kind, outcome);
      assert.equal(first.canResume, true);
      follow = true;
      done = Promise.withResolvers();
      channel.command({ kind: 'prompt', resume: first.sessionId, text: 'Continue the original task.' });
      const next = await done.promise;
      assert.equal(next.kind, 'complete', JSON.stringify(next));
      assert.equal(next.sessionId, first.sessionId);
      assert.match(JSON.stringify(config.requests.at(-1).messages), /Remember the first task context/u);
    } finally {
      await channel.cancel();
    }
  });
}

test('settings 帧只接受白名单内的模型与强度，逐字段回显快照', async () => {
  const events = [];
  const channel = turnChannel({ models: ['claude-opus-5-5'], efforts: ['high', 'max'] }, frame => events.push(frame));
  channel.command({ kind: 'settings', model: 'claude-opus-5-5' });
  channel.command({ kind: 'settings', effort: 'max' });
  channel.command({ kind: 'settings', model: 'claude-sonnet-5-5', effort: 'low' });
  channel.command({ kind: 'settings', model: 'not-a-model', effort: 'bogus' });
  channel.command({ kind: 'settings', model: null, effort: null });
  assert.deepEqual(events, [
    {
      kind: 'settings_changed',
      models: ['claude-opus-5-5'],
      efforts: ['high', 'max'],
      model: 'claude-opus-5-5',
      effort: null
    },
    {
      kind: 'settings_changed',
      models: ['claude-opus-5-5'],
      efforts: ['high', 'max'],
      model: 'claude-opus-5-5',
      effort: 'max'
    },
    {
      kind: 'settings_changed',
      models: ['claude-opus-5-5'],
      efforts: ['high', 'max'],
      model: 'claude-opus-5-5',
      effort: 'max'
    },
    {
      kind: 'settings_changed',
      models: ['claude-opus-5-5'],
      efforts: ['high', 'max'],
      model: 'claude-opus-5-5',
      effort: 'max'
    },
    { kind: 'settings_changed', models: ['claude-opus-5-5'], efforts: ['high', 'max'], model: null, effort: null }
  ]);
  assert.deepEqual(channel.settings(), {
    models: ['claude-opus-5-5'],
    efforts: ['high', 'max'],
    model: null,
    effort: null
  });
});

test('未指定白名单时使用默认模型家族与五档强度', () => {
  const channel = turnChannel({}, () => undefined);
  assert.deepEqual(channel.settings(), {
    models: DEFAULT_CODING_MODELS,
    efforts: CODING_EFFORT_LEVELS,
    model: null,
    effort: null
  });
});

test('选定的模型与强度进入下一次 SDK 请求', { timeout: 20000 }, async t => {
  const config = await modelFixture(t, textReply);
  const done = Promise.withResolvers();
  const channel = turnChannel(config, frame => {
    if (frame.kind === 'complete') return done.resolve();
    if (frame.kind === 'failed' || frame.kind === 'error') done.reject(new Error(JSON.stringify(frame)));
  });
  try {
    channel.command({ kind: 'settings', model: 'claude-opus-5-5', effort: 'max' });
    channel.command({ kind: 'prompt', text: 'Reply with the fixture text.' });
    await done.promise;
    assert.equal(config.requests[0].model, 'claude-opus-5-5');
    assert.equal(config.requests[0].output_config?.effort, 'max');
  } finally {
    await channel.cancel();
  }
});
