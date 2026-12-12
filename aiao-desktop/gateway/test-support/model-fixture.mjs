import { once } from 'node:events';
import { mkdtemp, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startGateway } from '../loopback.mjs';

function defaultListModels(_req, res) {
  res.writeHead(200, { 'Content-Type': 'application/json' }).end(JSON.stringify({ data: [{ id: 'claude-opus-5-5' }] }));
}

export async function modelFixture(t, reply, { prefix = '', listModels = defaultListModels } = {}) {
  const cwd = await mkdtemp(join(tmpdir(), 'adesk-model-'));
  t.after(() => rm(cwd, { recursive: true, force: true, maxRetries: 4 }));
  const requests = [];
  const authHeaders = [];
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (req.method === 'GET' && url.pathname === `${prefix}/v1/models`) return listModels(req, res, url.searchParams);
    if (req.method !== 'POST' || url.pathname !== `${prefix}/v1/messages`) {
      res.writeHead(404).end();
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    requests.push(body);
    authHeaders.push({ authorization: req.headers.authorization, 'x-api-key': req.headers['x-api-key'] });
    reply(body, res);
  });
  server.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(async () => {
    server.closeAllConnections();
    await server[Symbol.asyncDispose]();
  });
  const env = {
    PATH: process.env.PATH,
    ...(process.platform === 'win32' && { SystemRoot: process.env.SystemRoot, TEMP: cwd, TMP: cwd }),
    HOME: cwd,
    USERPROFILE: cwd,
    CLAUDE_CONFIG_DIR: join(cwd, '.claude'),
    CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC: '1',
    CLAUDE_CODE_DISABLE_AUTO_MEMORY: '1',
    ANTHROPIC_API_KEY: 'fixture-not-a-credential',
    ANTHROPIC_BASE_URL: `http://127.0.0.1:${server.address().port}${prefix}`,
    NO_PROXY: '127.0.0.1,localhost',
    HTTPS_PROXY: 'http://127.0.0.1:1',
    HTTP_PROXY: 'http://127.0.0.1:1'
  };
  return { cwd, env, requests, authHeaders };
}

/** 先关闭使用临时目录的网关，再清理模型替身的目录。 */
export async function modelGateway(t, origin, reply, tls, fixtureOptions) {
  const cleanup = new AsyncDisposableStack();
  t.after(() => cleanup.disposeAsync());
  const config = await modelFixture(t, reply, fixtureOptions);
  const gateway = await startGateway(origin, config, tls);
  cleanup.defer(() => gateway.close());
  return { gateway, requests: config.requests, cwd: config.cwd };
}

export function startReply(body, res) {
  res.writeHead(200, { 'Content-Type': 'text/event-stream' });
  const send = event => res.write(`event: ${event.type}\ndata: ${JSON.stringify(event)}\n\n`);
  send({
    type: 'message_start',
    message: {
      id: 'msg_fixture',
      type: 'message',
      role: 'assistant',
      model: body.model,
      content: [],
      stop_reason: null,
      stop_sequence: null,
      usage: { input_tokens: 17, output_tokens: 0 }
    }
  });
  return send;
}

export function thinkingSummary(send) {
  send({ type: 'content_block_start', index: 0, content_block: { type: 'thinking', thinking: '', signature: '' } });
  for (const thinking of ['Comparing ', 'the options.']) {
    send({ type: 'content_block_delta', index: 0, delta: { type: 'thinking_delta', thinking } });
  }
  send({
    type: 'content_block_delta',
    index: 0,
    delta: { type: 'signature_delta', signature: 'fixture-opaque-signature' }
  });
  send({ type: 'content_block_stop', index: 0 });
  send({
    type: 'content_block_start',
    index: 1,
    content_block: { type: 'redacted_thinking', data: 'fixture-opaque-bytes' }
  });
  send({ type: 'content_block_stop', index: 1 });
}

export function textReply(body, res, finish = true, withThinking = false, chunks = ['桌', '面']) {
  const send = startReply(body, res);
  if (withThinking) thinkingSummary(send);
  const index = withThinking ? 2 : 0;
  send({ type: 'content_block_start', index, content_block: { type: 'text', text: '' } });
  for (const text of chunks) send({ type: 'content_block_delta', index, delta: { type: 'text_delta', text } });
  if (!finish) return;
  send({ type: 'content_block_stop', index });
  send({ type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 2 } });
  send({ type: 'message_stop' });
  res.end();
}

export function questionReply(body, res, preamble) {
  const questions = [
    {
      header: 'Theme',
      question: 'Which theme?',
      multiSelect: false,
      options: [
        { label: 'Light', description: 'Light theme' },
        { label: 'Dark', description: 'Dark theme' }
      ]
    }
  ];
  return toolReply(body, res, 'AskUserQuestion', { questions }, 'toolu_theme', preamble);
}

export function toolReply(body, res, name, input, id = 'toolu_theme', preamble) {
  const send = startReply(body, res);
  const index = preamble ? 1 : 0;
  if (preamble) {
    send({ type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } });
    send({ type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: preamble } });
    send({ type: 'content_block_stop', index: 0 });
  }
  send({
    type: 'content_block_start',
    index,
    content_block: { type: 'tool_use', id, name, input: {} }
  });
  send({
    type: 'content_block_delta',
    index,
    delta: { type: 'input_json_delta', partial_json: JSON.stringify(input) }
  });
  send({ type: 'content_block_stop', index });
  send({ type: 'message_delta', delta: { stop_reason: 'tool_use', stop_sequence: null }, usage: { output_tokens: 4 } });
  send({ type: 'message_stop' });
  res.end();
}

export function transcriptReply(body, res) {
  if (body.messages.at(-1).content.some(block => block.type === 'tool_result'))
    return textReply(body, res, true, true, ['The theme is dark.']);
  return questionReply(body, res, 'I will ask which theme.');
}
