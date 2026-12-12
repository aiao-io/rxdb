import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  modelFixture,
  questionReply,
  startReply,
  textReply,
  thinkingSummary,
  toolReply
} from './test-support/model-fixture.mjs';
import { runTextTurn } from './text-turn.mjs';

async function observe(t, reply, onEvent, ask) {
  const { cwd, env, requests } = await modelFixture(t, reply);
  const controller = new AbortController();
  const watchdog = setTimeout(() => controller.abort(), 25_000);
  t.after(() => clearTimeout(watchdog));
  const events = [];
  for await (const event of runTextTurn({ cwd, env, prompt: 'Reply with the fixture text.', controller, ask })) {
    events.push(event);
    onEvent?.(event, controller);
  }
  return { events, requests };
}

test('real SDK emits ordered text and separate terminal usage without exposing tools', async t => {
  const { events, requests } = await observe(t, textReply);
  assert.equal(requests.length, 1);
  assert.deepEqual(requests[0].tools ?? [], []);
  assert.equal(requests[0].stream, true);
  assert.deepEqual(
    events
      .filter(e => e.kind === 'text')
      .map(e => e.text)
      .join(''),
    '桌面'
  );
  const { context, ...terminal } = events.at(-1);
  assert.deepEqual(terminal, { kind: 'complete', text: '桌面', usage: { input: 17, output: 2 } });
  assert.ok(context.used > 0);
});

test('窗口内的思考增量合并为一个事件，签名和密文不会成为桌面事件', async t => {
  const config = await modelFixture(t, (body, response) => {
    const send = startReply(body, response);
    thinkingSummary(send);
    send({ type: 'content_block_start', index: 2, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 2, delta: { type: 'text_delta', text: 'Done' } });
    send({ type: 'content_block_stop', index: 2 });
    send({
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 8 }
    });
    send({ type: 'message_stop' });
    response.end();
  });
  const sessionId = crypto.randomUUID();
  const events = await Array.fromAsync(
    runTextTurn({ ...config, controller: new AbortController(), prompt: 'Compare.', conversation: { sessionId } })
  );
  assert.deepEqual(
    events.filter(event => event.kind === 'thinking'),
    [{ kind: 'thinking', text: 'Comparing the options.', start: true }]
  );
  assert.equal(events.at(-1).text, 'Done');
  assert.doesNotMatch(JSON.stringify(events), /fixture-opaque/u);
  assert.equal(config.requests[0].thinking.display, 'summarized');
  const { readHistory } = await import('./history-reader.mjs');
  const expected = [
    { role: 'user', text: 'Compare.' },
    {
      role: 'assistant',
      text: 'Done',
      thinking: ['Comparing the options.'],
      order: [{ kind: 'thinking', index: 0, at: 0 }]
    }
  ];
  const rows = await readHistory(config, { kind: 'messages', id: sessionId });
  assert.deepEqual(rows, expected);
  assert.deepEqual(await readHistory(config, { kind: 'messages', id: sessionId, offset: 1 }), expected.slice(1));
  const latest = await readHistory(config, { kind: 'messages', id: sessionId, before: 'latest' });
  assert.deepEqual(latest, { offset: 0, rows: expected, canResume: true });
  const earlier = await readHistory(config, { kind: 'messages', id: sessionId, before: 1 });
  assert.deepEqual(earlier, { offset: 0, rows: expected.slice(0, 1), canResume: true });
  assert.doesNotMatch(JSON.stringify(rows), /fixture-opaque/u);
});

test('间隔超过合并窗口的思考增量分开发送，后续块不带 start', async t => {
  const config = await modelFixture(t, async (body, response) => {
    const send = startReply(body, response);
    send({ type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'First ' } });
    await new Promise(resolve => setTimeout(resolve, 180));
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'second.' } });
    send({ type: 'content_block_stop', index: 0 });
    send({ type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Done' } });
    send({ type: 'content_block_stop', index: 1 });
    send({
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 8 }
    });
    send({ type: 'message_stop' });
    response.end();
  });
  const events = await Array.fromAsync(
    runTextTurn({ ...config, controller: new AbortController(), prompt: 'Compare.' })
  );
  assert.deepEqual(
    events.filter(event => event.kind === 'thinking'),
    [
      { kind: 'thinking', text: 'First ', start: true },
      { kind: 'thinking', text: 'second.', start: false }
    ]
  );
  assert.equal(events.at(-1).text, 'Done');
});

test('间隔超窗的思考增量分开发送，后续块不带 start（窗口注入，确定性触发超窗分支）', async t => {
  const config = await modelFixture(t, (body, response) => {
    const send = startReply(body, response);
    send({ type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'First ' } });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'second.' } });
    send({ type: 'content_block_stop', index: 0 });
    send({ type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Done' } });
    send({ type: 'content_block_stop', index: 1 });
    send({
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 8 }
    });
    send({ type: 'message_stop' });
    response.end();
  });
  const events = await Array.fromAsync(
    runTextTurn({ ...config, controller: new AbortController(), prompt: 'Compare.', thinkingWindowMs: 0 })
  );
  assert.deepEqual(
    events.filter(event => event.kind === 'thinking'),
    [
      { kind: 'thinking', text: 'First ', start: true },
      { kind: 'thinking', text: 'second.', start: false }
    ]
  );
  assert.equal(events.at(-1).text, 'Done');
});

test('完整块开头的思考与窗口内增量合为一个事件', async t => {
  const config = await modelFixture(t, (body, response) => {
    const send = startReply(body, response);
    send({
      type: 'content_block_start',
      index: 0,
      content_block: { type: 'thinking', thinking: 'Full ', signature: '' }
    });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking: 'block.' } });
    send({ type: 'content_block_stop', index: 0 });
    send({ type: 'content_block_start', index: 1, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 1, delta: { type: 'text_delta', text: 'Done' } });
    send({ type: 'content_block_stop', index: 1 });
    send({
      type: 'message_delta',
      delta: { stop_reason: 'end_turn', stop_sequence: null },
      usage: { output_tokens: 8 }
    });
    send({ type: 'message_stop' });
    response.end();
  });
  const events = await Array.fromAsync(
    runTextTurn({ ...config, controller: new AbortController(), prompt: 'Compare.' })
  );
  assert.deepEqual(
    events.filter(event => event.kind === 'thinking'),
    [{ kind: 'thinking', text: 'Full block.', start: true }]
  );
  assert.equal(events.at(-1).text, 'Done');
});

test('real SDK reports a model rejection as failed rather than successful assistant text', async t => {
  const { events, requests } = await observe(t, (_body, res) =>
    res
      .writeHead(400, { 'Content-Type': 'application/json' })
      .end(JSON.stringify({ type: 'error', error: { type: 'invalid_request_error', message: 'fixture rejection' } }))
  );
  assert.ok(requests.length > 0);
  assert.equal(events.at(-1).kind, 'failed');
  assert.equal(events.at(-1).reason, 'model_error');
  assert.deepEqual(events.at(-1).usage, { input: 0, output: 0 });
  assert.match(events.at(-1).detail ?? '', /fixture rejection/u);
  assert.equal(
    events.some(e => e.kind === 'complete'),
    false
  );
});

test('连续追问一次后回合仍能完成，答案都回传给模型', async t => {
  let questions = 0;
  const reply = (body, res) => {
    const results = body.messages
      .flatMap(msg => (Array.isArray(msg.content) ? msg.content : []))
      .filter(block => block.type === 'tool_result').length;
    if (results >= 2) return textReply(body, res);
    questions++;
    return toolReply(
      body,
      res,
      'AskUserQuestion',
      {
        questions: [
          {
            header: `Q${questions}`,
            question: `Which theme (${questions})?`,
            multiSelect: false,
            options: [
              { label: 'Dark', description: 'Dark theme' },
              { label: 'Light', description: 'Light theme' }
            ]
          }
        ]
      },
      `toolu_theme_${questions}`
    );
  };
  let asked = 0;
  const { events } = await observe(t, reply, undefined, async questions => {
    asked++;
    return { [questions[0].question]: 'Dark' };
  });
  assert.equal(asked, 2, JSON.stringify(events.map(event => [event.kind, event.reason, event.detail])));
  assert.equal(events.at(-1).kind, 'complete');
});

test('cancelling a live partial reply stops the SDK process without a success event', async t => {
  const { events } = await observe(
    t,
    (body, res) => textReply(body, res, false),
    (event, controller) => {
      if (event.kind === 'text') controller.abort();
    }
  );
  assert.equal(
    events.some(e => e.kind === 'text'),
    true
  );
  assert.deepEqual(events.at(-1), { kind: 'cancelled' });
  assert.equal(
    events.some(e => e.kind === 'complete'),
    false
  );
});

for (const decision of ['answer', 'deny']) {
  test(`real SDK delivers the user's ${decision} back to the model as a tool result`, async t => {
    const received = [];
    const reply = (body, res) => {
      const result = body.messages.flatMap(msg => msg.content).find(block => block.type === 'tool_result');
      if (!result) return questionReply(body, res);
      received.push(result);
      textReply(body, res);
    };
    const prompts = [];
    const ask = async (questions, signal) => {
      prompts.push(questions.map(q => q.question));
      assert.equal(signal.aborted, false);
      return decision === 'answer' ? { 'Which theme?': 'Dark' } : null;
    };
    const { events, requests } = await observe(t, reply, undefined, ask);
    assert.deepEqual(
      prompts,
      [['Which theme?']],
      JSON.stringify({ events, tools: requests.map(r => r.tools?.map(t => t.name)), received })
    );
    assert.deepEqual(requests[0].tools.map(tool => tool.name).sort(), [
      'AskUserQuestion',
      'mcp__workspace__check_script',
      'mcp__workspace__create_file'
    ]);
    assert.equal(received.length, 1);
    assert.deepEqual(
      events.filter(e => e.kind.startsWith('tool_')),
      [
        { kind: 'tool_use', id: 'toolu_theme', name: 'AskUserQuestion', input: 'Which theme?' },
        { kind: 'tool_result', id: 'toolu_theme', failed: decision === 'deny', summary: received[0].content }
      ]
    );
    assert.equal(received[0].tool_use_id, 'toolu_theme');
    assert.equal(Boolean(received[0].is_error), decision === 'deny');
    assert.match(JSON.stringify(received[0].content), decision === 'answer' ? /Dark/ : /declined/);
    assert.equal(events.at(-1).kind, 'complete');
  });
}

test('a pre-cancelled turn does not start the SDK or contact the model', async t => {
  const { cwd, env, requests } = await modelFixture(t, textReply);
  const controller = new AbortController();
  controller.abort();
  assert.deepEqual(await Array.fromAsync(runTextTurn({ cwd, env, controller, prompt: 'fixture' })), [
    { kind: 'cancelled' }
  ]);
  assert.deepEqual(requests, []);
});

test('恢复本机 SDK 会话时下一次模型请求含有先前对话', async t => {
  const config = await modelFixture(t, textReply);
  const sessionId = crypto.randomUUID();
  async function submit(prompt, conversation) {
    const events = await Array.fromAsync(
      runTextTurn({ ...config, prompt, conversation, controller: new AbortController() })
    );
    assert.equal(events.at(-1).kind, 'complete');
  }
  await submit('Remember the violet notebook.', { sessionId });
  await submit('What colour was my notebook?', { resume: sessionId });
  const history = JSON.stringify(config.requests.at(-1).messages);
  assert.match(history, /Remember the violet notebook\./u);
  assert.match(history, /桌面/u);
  assert.match(history, /What colour was my notebook\?/u);
});

test('网关可从自己独立的 Claude 转录目录分页读取会话与消息', async t => {
  const { readHistory } = await import('./history-reader.mjs');
  const config = await modelFixture(t, textReply);
  const sessionId = crypto.randomUUID();
  assert.deepEqual(await readHistory(config, { kind: 'list' }), []);
  await Array.fromAsync(
    runTextTurn({
      ...config,
      prompt: 'A violet notebook',
      conversation: { sessionId },
      controller: new AbortController()
    })
  );
  const list = await readHistory(config, { kind: 'list' });
  assert.deepEqual(
    list.map(row => row.id),
    [sessionId]
  );
  assert.match(list[0].title, /violet notebook/u);
  const rows = await readHistory(config, { kind: 'messages', id: sessionId });
  assert.deepEqual(
    rows.map(row => [row.role, row.text]),
    [
      ['user', 'A violet notebook'],
      ['assistant', '桌面']
    ]
  );
  assert.deepEqual(await readHistory(config, { kind: 'messages', id: sessionId, offset: 2 }), []);
  const other = await modelFixture(t, textReply);
  assert.deepEqual(await readHistory(other, { kind: 'messages', id: sessionId }), []);
});

for (const name of ['sample.txt', '.ssh']) {
  test(`真实 SDK 的文件请求由网关裁决 ${name}`, async t => {
    let asked = 0;
    const reply = (body, res) => {
      if (body.messages.flatMap(m => m.content).some(c => c.type === 'tool_result')) return textReply(body, res);
      return toolReply(body, res, 'mcp__workspace__create_file', { name, content: 'test document' });
    };
    const { events } = await observe(t, reply, undefined, async (_questions, _signal, proposed) => {
      asked++;
      assert.deepEqual(proposed, { name: 'sample.txt', content: 'test document' });
      return { action: 'allow', ...proposed };
    });
    const result = events.find(e => e.kind === 'tool_result');
    assert.match(
      result?.summary ?? JSON.stringify(events),
      name === 'sample.txt' ? /Created workspace\/sample\.txt/u : /workspace policy denied/u
    );
    assert.equal(result.failed, name !== 'sample.txt');
    assert.equal(asked, Number(name === 'sample.txt'));
  });
}
