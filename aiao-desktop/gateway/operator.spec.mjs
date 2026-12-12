import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { access, mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { operatorGateway } from './operator.mjs';

const origin = 'http://127.0.0.1:4411';

test('operator startup requires a local API key; pairing does not trigger inference', async t => {
  await assert.rejects(operatorGateway(origin, ''), /ANTHROPIC_API_KEY/u);
  const gateway = await operatorGateway(origin, 'fixture-not-a-credential');
  t.after(() => gateway.close());
  await access(gateway.directory);
  const res = await fetch(gateway.url + '/pair', {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${gateway.issue()}` }
  });
  assert.equal(res.status, 200);
  await gateway.close();
  await assert.rejects(access(gateway.directory), { code: 'ENOENT' });
});

test('操作者配置拒绝非安全模型地址、地址中的凭据及双重鉴权', async t => {
  const open = async options => {
    const gateway = await operatorGateway(origin, 'fixture-key', options);
    t.after(() => gateway.close());
    return gateway;
  };
  for (const baseUrl of [
    'inference.example.com',
    'http://inference.example.com',
    'https://user:secret@inference.example.com',
    'https://inference.example.com/?key=secret',
    'https://inference.example.com/#secret'
  ]) {
    await assert.rejects(open({ baseUrl }), {
      message:
        'Set ANTHROPIC_BASE_URL to an HTTPS base URL or an HTTP loopback base URL without credentials, query or fragment.'
    });
  }
  await assert.rejects(open({ authToken: 'fixture-token' }), {
    message: 'Set only one of ANTHROPIC_API_KEY or ANTHROPIC_AUTH_TOKEN.'
  });
});

test('operator refuses redirected output without printing a code', () => {
  const file = fileURLToPath(new URL('./operator-cli.mjs', import.meta.url));
  const result = spawnSync(process.execPath, [file], { env: {}, encoding: 'utf8', timeout: 10_000 });
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /interactive terminal/u);
});

test('编码网关缺少固定配对码时终止启动', () => {
  const entry = new URL('./operator-cli.mjs', import.meta.url).href;
  const script = `
    Object.defineProperty(process.stdin, 'isTTY', { value: true });
    Object.defineProperty(process.stdout, 'isTTY', { value: true });
    await import(${JSON.stringify(entry)});
  `;
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', script], {
    env: { ANTHROPIC_API_KEY: 'fixture-key' },
    encoding: 'utf8',
    timeout: 10_000
  });
  assert.ifError(result.error);
  assert.equal(result.status, 1);
  assert.equal(result.stdout, '');
  assert.match(result.stderr, /AIAO_GATEWAY_PAIRING_CODE/u);
});

test('操作者选择历史目录后，同一来源的重启复用目录并重新配对', async t => {
  const root = await mkdtemp(join(tmpdir(), 'adesk-retained-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const open = async (source = origin) => {
    const gateway = await operatorGateway(source, 'fixture-not-a-credential', { historyRoot: root });
    t.after(() => gateway.close());
    return gateway;
  };
  const first = await open();
  const res = await fetch(first.url + '/pair', {
    method: 'POST',
    headers: { origin, Authorization: `Bearer ${first.issue()}` }
  });
  const { token } = await res.json();
  await first.close();
  const second = await open();
  assert.equal(second.directory, first.directory);
  assert.equal(
    (await fetch(second.url + '/session', { headers: { origin, Authorization: `Bearer ${token}` } })).status,
    401
  );
  await assert.rejects(open(), /database is locked|database is busy/iu);
  const other = await open('http://127.0.0.1:4412');
  assert.notEqual(other.directory, second.directory);
});
