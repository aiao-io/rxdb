import assert from 'node:assert/strict';
import { request as httpRequest } from 'node:http';
import { test } from 'node:test';
import { startLoopback } from './loopback.mjs';

const origin = 'http://127.0.0.1:4411';

test('operator pairs a browser on loopback, probes the session, then revokes it', async t => {
  const gateway = await startLoopback(origin);
  t.after(() => gateway.close());
  const request = (route, method, source, secret) =>
    fetch(new URL(route, gateway.url), {
      method,
      headers: { Origin: source, Authorization: `Bearer ${secret}` }
    });
  const code = gateway.issue();
  const wrongOrigin = await request('/pair', 'POST', 'null', code);
  assert.equal(wrongOrigin.status, 403);
  assert.equal(wrongOrigin.headers.get('access-control-allow-origin'), null);
  const wrongHost = await new Promise((resolve, reject) => {
    httpRequest(
      gateway.url + '/pair',
      {
        method: 'POST',
        headers: { Origin: origin, Host: 'example.invalid', Authorization: `Bearer ${code}` }
      },
      res => {
        res.resume();
        resolve(res.statusCode);
      }
    )
      .on('error', reject)
      .end();
  });
  assert.equal(wrongHost, 403);
  assert.equal((await fetch(gateway.url + '/session')).status, 403);
  const preflight = await request('/pair', 'OPTIONS', origin, '');
  assert.equal(preflight.status, 204);
  assert.equal(preflight.headers.get('access-control-allow-origin'), origin);
  assert.match(preflight.headers.get('access-control-allow-headers'), /authorization/i);
  const paired = await request('/pair', 'POST', origin, code);
  assert.equal(paired.status, 200);
  assert.equal(paired.headers.get('cache-control'), 'no-store');
  const { token } = await paired.json();
  assert.ok(token);
  assert.equal((await request('/pair', 'POST', origin, code)).status, 401);
  const unauthenticated = await request('/session', 'GET', origin, code);
  assert.equal(unauthenticated.status, 401);
  assert.equal(unauthenticated.headers.get('aiao-gateway-time'), null);
  const sentAt = Date.now();
  const active = await request('/session', 'GET', origin, token);
  const receivedAt = Date.now();
  assert.equal(active.status, 200);
  assert.equal(active.headers.get('cache-control'), 'no-store');
  assert.match(active.headers.get('access-control-expose-headers') ?? '', /aiao-gateway-time/i);
  const gatewayTime = Number(active.headers.get('aiao-gateway-time'));
  assert.ok(Number.isSafeInteger(gatewayTime) && gatewayTime >= sentAt && gatewayTime <= receivedAt);
  const untrusted = await request('/session', 'GET', 'null', token);
  assert.equal(untrusted.status, 403);
  assert.equal(untrusted.headers.get('aiao-gateway-time'), null);
  assert.equal((await request('/session?token=' + token, 'GET', origin, '')).status, 404);
  assert.equal((await request('/pair', 'GET', origin, token)).status, 405);
  gateway.revoke();
  const revoked = await request('/session', 'GET', origin, token);
  assert.equal(revoked.status, 401);
  assert.equal(revoked.headers.get('aiao-gateway-time'), null);
});

test('宿主页与协议模块只按 Host 放行，并带 COEP 嵌入所需的 CORP 头', async t => {
  const gateway = await startLoopback(origin);
  t.after(() => gateway.close());
  for (const route of ['/overlay-host.html', '/overlay-host.js', '/overlay-host-port.mjs', '/overlay-limits.mjs']) {
    const response = await fetch(gateway.url + route);
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cross-origin-resource-policy'), 'cross-origin');
    assert.equal(response.headers.get('cross-origin-embedder-policy'), 'credentialless');
    assert.equal(response.headers.get('cache-control'), 'no-store');
  }
  const html = await (await fetch(gateway.url + '/overlay-host.html')).text();
  assert.match(html, /bootOverlayHost/u);
  const wrongHost = await new Promise((resolve, reject) => {
    httpRequest(gateway.url + '/overlay-host.html', { headers: { Host: 'example.invalid' } }, res => {
      res.resume();
      resolve(res.statusCode);
    })
      .on('error', reject)
      .end();
  });
  assert.equal(wrongHost, 403);
});

test('an operator-configured fixed code exchanges for a fresh session through the HTTP endpoint', async t => {
  const code = 'fixture-local-code';
  const gateway = await startLoopback(origin, { pairingCode: code, codingDisabled: true });
  t.after(() => gateway.close());
  gateway.issue();
  const pair = () =>
    fetch(gateway.url + '/pair', { method: 'POST', headers: { Origin: origin, Authorization: `Bearer ${code}` } });
  const first = await pair();
  const second = await pair();
  assert.equal(first.status, 200);
  assert.equal(second.status, 200);
  assert.notEqual((await first.json()).token, (await second.json()).token);
});
