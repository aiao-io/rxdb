import assert from 'node:assert/strict';
import { once } from 'node:events';
import { request } from 'node:https';
import { test } from 'node:test';
import { WebSocket } from 'ws';
import { CODING_EFFORT_LEVELS, DEFAULT_CODING_MODELS } from './operator-config.mjs';
import { operatorGateway } from './operator.mjs';
import { loopbackCertificate } from './test-support/loopback-certificate.mjs';
import { tlsListenerOptions } from './tls-listener.mjs';

const origin = 'https://desktop.example';
const env = { AIAO_GATEWAY_BIND: '127.0.0.1', AIAO_GATEWAY_CERT: '/cert', AIAO_GATEWAY_KEY: '/key' };

test('TLS 入口要求显式内网接口、证书、密钥与合法端口', () => {
  assert.equal(tlsListenerOptions({}), undefined);
  assert.equal(tlsListenerOptions(env).port, 8443);
  for (const address of ['192.168.2.10', '172.31.0.1', '10.0.0.2'])
    assert.equal(tlsListenerOptions({ ...env, AIAO_GATEWAY_BIND: address }).host, address);
  for (const address of ['0.0.0.0', 'example.org', '127.1', '192.168.300.1', '172.32.0.1', '8.8.8.8'])
    assert.throws(() => tlsListenerOptions({ ...env, AIAO_GATEWAY_BIND: address }));
  for (const port of ['', '0', '65536', '12.5'])
    assert.throws(() => tlsListenerOptions({ ...env, AIAO_GATEWAY_PORT: port }));
  assert.throws(() => tlsListenerOptions({ AIAO_GATEWAY_CERT: '/cert' }));
});

test('受信证书允许精确来源配对、会话探测与撤销，证书和来源错误拒绝', async t => {
  const {
    tls,
    server: { cert: ca }
  } = await loopbackCertificate(t);
  const open = (source, listener) => operatorGateway(source, 'test-fixture', { tls: listener });
  await assert.rejects(open('http://desktop.example', tls), /HTTPS/u);
  await assert.rejects(open(origin, { ...tls, host: '192.168.1.1' }), /certificate/iu);
  const gateway = await open(origin, tls);
  t.after(() => gateway.close());
  assert.match(gateway.url, /^https:\/\/127\.0\.0\.1:/u);
  const call = (route, secret, options = {}) =>
    new Promise((resolve, reject) => {
      const headers = { origin, authorization: `Bearer ${secret}`, ...options.headers };
      const req = request(
        new URL(route, gateway.url),
        { ca, ...options, method: route === '/pair' ? 'POST' : 'GET', headers },
        async res => {
          const chunks = [];
          for await (const chunk of res) chunks.push(chunk);
          resolve({ status: res.statusCode, body: Buffer.concat(chunks).toString() });
        }
      );
      req.on('error', reject).end();
    });
  const code = gateway.issue();
  await assert.rejects(call('/pair', code, { ca: [] }));
  assert.equal((await call('/pair', code, { headers: { origin: 'https://other.example' } })).status, 403);
  assert.equal(
    (await call('/pair', code, { servername: 'localhost', headers: { host: 'other.example' } })).status,
    403
  );
  const { body, status } = await call('/pair', code);
  assert.equal(status, 200);
  const { token } = JSON.parse(body);
  assert.equal((await call('/session', token)).status, 200);
  const chat = new URL('/chat', gateway.url);
  chat.protocol = 'wss:';
  const client = new WebSocket(chat, { ca, origin });
  t.after(() => client.terminate());
  await once(client, 'open');
  const ready = once(client, 'message');
  client.send(JSON.stringify({ kind: 'auth', token }));
  assert.deepEqual(JSON.parse((await ready)[0].toString()), {
    kind: 'ready',
    sessionRename: true,
    sessionSearch: true,
    sessionHistoryTail: true,
    settings: { models: DEFAULT_CODING_MODELS, efforts: CODING_EFFORT_LEVELS, model: null, effort: null }
  });
  const closed = once(client, 'close');
  gateway.revoke();
  assert.equal((await closed)[0], 1008);
  assert.equal((await call('/session', token)).status, 401);
});
