import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { chmod, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import { request } from 'node:http';
import { join } from 'node:path';
import { test } from 'node:test';
import { fixture, start } from './artifact.mjs';

const desktop = 'http://127.0.0.1:4411';
const modelKey = 'fixture-local-credential';

function adminApi(admin, token) {
  return (path, method = 'GET', body) =>
    fetch(admin + '/api/' + path, {
      method,
      headers: { Origin: admin, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
}

function gatewayApi(endpoint, path, method, token) {
  return fetch(endpoint + path, { method, headers: { Origin: desktop, Authorization: `Bearer ${token}` } });
}

const testOptions = { timeout: 15_000 };
test('无模型配置时管理页仍可访问，保存后重启加载，配对和撤销走原协议', testOptions, async t => {
  const { state, env, cli } = await fixture(t);
  const first = await start(t, cli, env);
  const tokenFile = join(state, 'admin-token');
  const token = (await readFile(tokenFile, 'utf8')).trim();
  if (process.getuid) assert.equal((await stat(tokenFile)).mode & 0o777, 0o600);
  const page = await fetch(first.admin);
  assert.equal(page.status, 200);
  assert.match(await page.text(), /Aiao Gateway/u);
  assert.equal(page.headers.get('cache-control'), 'no-store');
  const api = adminApi(first.admin, token);
  assert.equal((await (await api('status')).json()).phase, 'unconfigured');
  const config = { origin: desktop, historyRoot: join(state, 'history'), codingRoot: '' };
  assert.equal((await api('config', 'PUT', config)).status, 204);
  assert.deepEqual(JSON.parse(await readFile(join(state, 'config.json'), 'utf8')), config);
  assert.equal((await (await api('status')).json()).restartRequired, true);
  assert.deepEqual(await first.stop(), [0, null]);

  const second = await start(t, cli, { ...env, ANTHROPIC_API_KEY: modelKey });
  const readyApi = adminApi(second.admin, token);
  const status = await (await readyApi('status')).json();
  assert.equal(status.phase, 'ready');
  assert.equal(status.restartRequired, false);
  assert.equal(status.modelConfigured, true);
  assert.deepEqual(status.config, config);
  assert.ok(!JSON.stringify(status).includes(modelKey));
  const { code } = await (await readyApi('pairing', 'POST')).json();
  const pairing = await gatewayApi(status.endpoint, '/pair', 'POST', code);
  assert.equal(pairing.status, 200);
  const { token: session } = await pairing.json();
  assert.equal((await gatewayApi(status.endpoint, '/session', 'GET', session)).status, 200);
  assert.equal((await gatewayApi(status.endpoint, '/pair', 'POST', code)).status, 401);
  assert.equal((await readyApi('status', 'GET')).headers.get('access-control-allow-origin'), null);
  assert.equal((await adminApi(second.admin, session)('status')).status, 401);
  assert.equal((await readyApi('pairing', 'DELETE')).status, 204);
  assert.equal((await gatewayApi(status.endpoint, '/session', 'GET', session)).status, 401);
  assert.deepEqual(await second.stop(), [0, null]);
});

test('显式配置的固定码启动即生效，可重复配对且可撤销', testOptions, async t => {
  const { state, env, cli } = await fixture(t);
  const fixedCode = 'fixture-fixed-code';
  const service = await start(t, cli, {
    ...env,
    AIAO_DESKTOP_ORIGIN: desktop,
    AIAO_GATEWAY_PAIRING_CODE: fixedCode,
    ANTHROPIC_API_KEY: modelKey
  });
  const token = (await readFile(join(state, 'admin-token'), 'utf8')).trim();
  const api = adminApi(service.admin, token);
  const status = await (await api('status')).json();
  assert.equal(status.phase, 'ready');
  assert.ok(!JSON.stringify(status).includes(fixedCode));
  const projects = join(env.HOME, '.claude', 'projects');
  const projectNames = await readdir(projects);
  assert.equal(projectNames.length, 1);
  assert.match(projectNames[0], /^aiao-coding-/u);
  assert.equal((await stat(join(projects, projectNames[0]))).mode & 0o077, 0);
  assert.equal((await gatewayApi(status.endpoint, '/pair', 'POST', fixedCode)).status, 200);
  assert.deepEqual(await (await api('pairing', 'POST')).json(), { code: fixedCode, expiresIn: null });
  assert.equal((await gatewayApi(status.endpoint, '/pair', 'POST', fixedCode)).status, 200);
  assert.equal((await api('pairing', 'DELETE')).status, 204);
  assert.equal((await gatewayApi(status.endpoint, '/pair', 'POST', fixedCode)).status, 401);
});

test('管理接口要求独立凭据和同源请求，并拒绝无效配置', testOptions, async t => {
  const { state, env, cli } = await fixture(t);
  const service = await start(t, cli, env);
  const token = (await readFile(join(state, 'admin-token'), 'utf8')).trim();
  assert.equal((await fetch(service.admin + '/api/status')).status, 401);
  const crossOrigin = await fetch(service.admin + '/api/config', {
    method: 'PUT',
    headers: { Origin: desktop, Authorization: `Bearer ${token}` }
  });
  assert.equal(crossOrigin.status, 403);
  const api = adminApi(service.admin, token);
  assert.equal(
    (await api('config', 'PUT', { origin: desktop + '/path', historyRoot: '', codingRoot: '' })).status,
    400
  );
  assert.equal((await api('config', 'PUT', { origin: desktop, historyRoot: 'relative', codingRoot: '' })).status, 400);
  assert.equal(
    (await api('config', 'PUT', { origin: desktop, historyRoot: '', codingRoot: '', apiKey: modelKey })).status,
    400
  );
  assert.equal((await api('pairing', 'POST')).status, 409);
});

test('doctor 可诊断缺少模型或损坏的配置', async t => {
  const { state, env, cli } = await fixture(t);
  const run = (command, extend = {}) =>
    spawnSync(process.execPath, [cli, command], {
      env: { ...env, ...extend },
      encoding: 'utf8',
      timeout: 5_000
    });
  assert.equal(run('doctor').status, 1);
  assert.match(run('doctor').stdout, /missing/u);
  assert.equal(run('doctor', { ANTHROPIC_AUTH_TOKEN: modelKey }).status, 0);
  assert.match(run('doctor', { ANTHROPIC_API_KEY: modelKey, ANTHROPIC_AUTH_TOKEN: modelKey }).stderr, /Set only one/u);
  assert.match(run('doctor', { AIAO_GATEWAY_ADMIN_PORT: '65536' }).stderr, /AIAO_GATEWAY_ADMIN_PORT/u);
  assert.match(run('doctor', { AIAO_GATEWAY_STATE_DIR: 'relative' }).stderr, /must be absolute/u);
  assert.equal(run('--help').status, 0);
  assert.equal(run('invalid').status, 1);
  await writeFile(join(state, 'config.json'), '{');
  assert.match(run('doctor', { ANTHROPIC_API_KEY: modelKey }).stderr, /config\.json/u);
});

test('启动配置错误时保留管理页，状态不泄漏模型凭据', testOptions, async t => {
  const { state, env, cli } = await fixture(t);
  const service = await start(t, cli, {
    ...env,
    ANTHROPIC_API_KEY: modelKey,
    ANTHROPIC_BASE_URL: `https://user:${modelKey}@example.invalid`
  });
  const token = (await readFile(join(state, 'admin-token'), 'utf8')).trim();
  const status = await (await adminApi(service.admin, token)('status')).json();
  assert.equal(status.phase, 'error');
  assert.match(status.problem, /ANTHROPIC_BASE_URL/u);
  assert.ok(!JSON.stringify(status).includes(modelKey));
});

test('管理令牌文件的权限过宽时拒绝启动', { skip: !process.getuid }, async t => {
  const { state, env, cli } = await fixture(t);
  const tokenPath = join(state, 'admin-token');
  await writeFile(tokenPath, 'a'.repeat(43) + '\n');
  await chmod(tokenPath, 0o644);
  const result = spawnSync(process.execPath, [cli, 'serve'], { env, encoding: 'utf8', timeout: 5_000 });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /admin-token must be a private file/u);
});

test('管理 API 拒绝错误 Host、错误方法和超限请求体', testOptions, async t => {
  const { state, env, cli } = await fixture(t);
  const service = await start(t, cli, env);
  const token = (await readFile(join(state, 'admin-token'), 'utf8')).trim();
  const send = (path, options) =>
    new Promise((resolve, reject) => {
      const { body, ...rest } = options;
      const req = request(service.admin + path, rest, res => {
        res.resume();
        resolve(res.statusCode);
      });
      req.on('error', reject);
      req.end(body);
    });
  const headers = { Origin: service.admin, Authorization: `Bearer ${token}` };
  assert.equal(await send('/api/status', { headers: { ...headers, Host: 'localhost' } }), 403);
  assert.equal(await send('/api/unknown', { headers }), 404);
  assert.equal(await send('/unknown', { headers }), 404);
  assert.equal(await send('/api/config', { method: 'PUT', headers, body: '{}' }), 400);
  const jsonHeaders = { ...headers, 'Content-Type': 'application/json' };
  assert.equal(await send('/api/config', { method: 'PUT', headers: jsonHeaders, body: 'null' }), 400);
  assert.equal(
    await send('/api/config', {
      method: 'PUT',
      headers: jsonHeaders,
      body: JSON.stringify({ origin: desktop, codingRoot: 1, historyRoot: '' })
    }),
    400
  );
  assert.equal(await send('/api/config', { method: 'PUT', headers: jsonHeaders, body: '{' }), 400);
  assert.equal(await send('/api/config', { method: 'PUT', headers: jsonHeaders, body: 'x'.repeat(9000) }), 400);
});
