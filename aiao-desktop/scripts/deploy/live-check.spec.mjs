import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { listDistFiles } from './dist-check.mjs';
import { checkLive, publicPath, waitUntilReachable } from './live-check.mjs';

const REQUIRED = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp'
};
const ISOLATED = { 'cross-origin-opener-policy': 'same-origin', 'cross-origin-embedder-policy': 'require-corp' };
const BASE = 'https://aiao-desktop.pages.dev';

async function fixture(t, files) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'aiao-desktop-live-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  for (const [relative, content] of Object.entries(files)) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  return root;
}

const SITE = {
  'index.html': '<app-root></app-root>',
  'main.js': 'console.log(1)',
  'assets/worker.js': 'self.onmessage=()=>{}',
  _headers: '/*\n  Cross-Origin-Opener-Policy: same-origin\n',
  _redirects: '/saltline.html /saltline 200\n'
};

/** 按路径应答的假 fetch；handlers 的值可以是数组，每次请求依次取一个（最后一个重复使用）。 */
function fakeFetch(handlers) {
  const calls = [];
  const fetchImpl = async (url, init) => {
    const pathname = new URL(url).pathname;
    calls.push({ pathname, init });
    const entry = handlers[pathname];
    assert.ok(entry, `没有为 ${pathname} 准备应答`);
    const queue = Array.isArray(entry) ? entry : [entry];
    const step =
      typeof entry === 'function' ?
        entry(new Headers(init.headers))
      : queue[Math.min(calls.filter(call => call.pathname === pathname).length - 1, queue.length - 1)];
    if (step instanceof Error) throw step;
    return new Response(step.body, { status: step.status ?? 200, headers: step.headers ?? ISOLATED });
  };
  return { fetchImpl, calls };
}

async function run(distDir, handlers, options = {}) {
  const files = await listDistFiles(distDir);
  const { fetchImpl, calls } = fakeFetch(handlers);
  const result = await checkLive({
    files,
    baseUrl: BASE,
    requiredHeaders: REQUIRED,
    fetchImpl,
    retryDelayMs: 0,
    ...options
  });
  return { result, calls };
}

const GOOD = {
  '/': { body: SITE['index.html'] },
  '/main.js': { body: SITE['main.js'] },
  '/assets/worker.js': { body: SITE['assets/worker.js'] }
};

test('publicPath：index.html 对应站点根，其余按相对路径', () => {
  assert.equal(publicPath('index.html'), '/');
  assert.equal(publicPath('assets/worker-1.js'), '/assets/worker-1.js');
  assert.equal(publicPath('a b/c#d.js'), '/a%20b/c%23d.js');
});

test('逐个文件对账通过：_headers 与 _redirects 不是站点内容，不请求', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(distDir, GOOD);
  assert.deepEqual(result, { checked: 3, failures: [] });
  assert.deepEqual(calls.map(call => call.pathname).sort(), ['/', '/', '/assets/worker.js', '/main.js']);
});

test('发布对账只接受上传前锁定的字节，不以同名同大小的后续构建作为基准', async t => {
  const pinned = '{"timestamp":1}';
  const rebuilt = '{"timestamp":2}';
  const localPath = 'ngsw.json';
  const distDir = await fixture(t, { [localPath]: pinned });
  const files = await listDistFiles(distDir);
  await writeFile(path.join(distDir, localPath), rebuilt);
  const check = async body =>
    checkLive({
      files,
      baseUrl: BASE,
      requiredHeaders: REQUIRED,
      fetchImpl: async () => new Response(body, { headers: ISOLATED })
    });
  const rejected = await check(rebuilt);
  assert.equal(rejected.failures.length, 1);
  assert.equal(rejected.failures[0].path, localPath);
  assert.match(rejected.failures[0].reason, /内容与构建产物不一致/u);
  await rm(path.join(distDir, localPath));
  assert.deepEqual(await check(pinned), { checked: 1, failures: [] });
});

function isChromiumNavigation(headers) {
  return /Chrome\//u.test(headers.get('user-agent') ?? '') && headers.get('accept')?.startsWith('text/html');
}

test('发布对账不能把仅对 Chromium 请求改写的入口算为本次构建', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(distDir, {
    ...GOOD,
    '/': headers => ({ body: SITE['index.html'] + (isChromiumNavigation(headers) ? '<script></script>' : '') })
  });
  assert.equal(result.checked, 3);
  assert.equal(result.failures.length, 1);
  assert.equal(result.failures[0].path, 'index.html');
  assert.match(result.failures[0].reason, /Chromium 请求头：内容与构建产物不一致/);
  assert.equal(calls.filter(call => isChromiumNavigation(new Headers(call.init.headers))).length, 1);
});

test('Chromium 入口同样要求正确的状态码及必需响应头', async t => {
  const distDir = await fixture(t, SITE);
  for (const [reply, problem] of [
    [{ status: 302, body: '' }, /Chromium 请求头：状态码 302/],
    [{ body: SITE['index.html'], headers: {} }, /Chromium 请求头：响应头.*缺少/]
  ]) {
    const { result } = await run(distDir, {
      ...GOOD,
      '/': headers => (isChromiumNavigation(headers) ? reply : GOOD['/'])
    });
    assert.equal(result.failures.length, 1);
    assert.match(result.failures[0].reason, problem);
  }
});

test('别名的 Chromium 入口未传播时保留原始失败原因，随后验到本次构建才通过', async t => {
  const distDir = await fixture(t, SITE);
  let chromiumRequests = 0;
  const waits = [];
  const { result } = await run(
    distDir,
    {
      ...GOOD,
      '/': headers => (isChromiumNavigation(headers) && ++chromiumRequests === 1 ? STALE_INDEX : GOOD['/'])
    },
    { propagation: PROPAGATION, onWait: info => waits.push(info) }
  );
  assert.deepEqual(result, { checked: 3, failures: [] });
  assert.equal(chromiumRequests, 2);
  assert.equal(waits.length, 1);
  assert.match(waits[0].reason, /Chromium 请求头：内容与构建产物不一致/);
});

test('传播等待后不能把不同时刻各自通过的两种入口拼成一次通过', async t => {
  const distDir = await fixture(t, SITE);
  let plain = 0;
  let chromium = 0;
  const { result } = await run(
    distDir,
    {
      ...GOOD,
      '/': headers => {
        if (isChromiumNavigation(headers)) return ++chromium === 1 ? STALE_INDEX : FRESH_INDEX;
        return ++plain === 1 ? FRESH_INDEX : { status: 404, body: 'not found' };
      }
    },
    { propagation: PROPAGATION }
  );
  assert.equal(plain, 2);
  assert.equal(chromium, 1);
  assert.equal(result.failures.length, 1);
  assert.match(result.failures[0].reason, /状态码 404/);
});

test('传播重试从头核对整组版本文件，不把不同轮次的入口和缓存清单拼作通过', async t => {
  const manifest = '{"timestamp":2}';
  const distDir = await fixture(t, { 'index.html': SITE['index.html'], 'ngsw.json': manifest });
  const { result, calls } = await run(
    distDir,
    {
      '/': [FRESH_INDEX, FRESH_INDEX, { status: 404, body: 'entry no longer available' }],
      '/ngsw.json': [{ body: '{"timestamp":1}' }, { body: manifest }]
    },
    { propagation: PROPAGATION }
  );
  assert.deepEqual(
    result.failures.map(failure => failure.path),
    ['index.html']
  );
  assert.match(result.failures[0].reason, /状态码 404/u);
  assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 2);
});

test('请求不跟随重定向、不用缓存', async t => {
  const distDir = await fixture(t, SITE);
  const { calls } = await run(distDir, GOOD);
  for (const { init } of calls) {
    assert.equal(init.redirect, 'manual');
    assert.equal(init.cache, 'no-store');
  }
});

test('Pages 对不存在的文件回 index.html 且 200：内容不一致必须报出', async t => {
  const distDir = await fixture(t, SITE);
  const { result } = await run(distDir, { ...GOOD, '/main.js': { body: SITE['index.html'] } });
  assert.equal(result.failures.length, 1);
  assert.equal(result.failures[0].path, 'main.js');
  assert.match(result.failures[0].reason, /内容与构建产物不一致/);
});

test('缺少或写错跨源隔离响应头都报，指出是哪一个', async t => {
  const distDir = await fixture(t, SITE);
  const { result } = await run(distDir, {
    ...GOOD,
    '/main.js': { body: SITE['main.js'], headers: { 'cross-origin-opener-policy': 'same-origin' } },
    '/assets/worker.js': {
      body: SITE['assets/worker.js'],
      headers: { ...ISOLATED, 'cross-origin-embedder-policy': 'credentialless' }
    }
  });
  const reasons = Object.fromEntries(result.failures.map(item => [item.path, item.reason]));
  assert.match(reasons['main.js'], /Cross-Origin-Embedder-Policy.*缺少/);
  assert.match(reasons['assets/worker.js'], /Cross-Origin-Embedder-Policy.*credentialless.*require-corp/);
});

test('重定向与错误状态码都算失败', async t => {
  const distDir = await fixture(t, SITE);
  const { result } = await run(distDir, {
    ...GOOD,
    '/': { status: 308, body: '', headers: { ...ISOLATED, location: '/x' } },
    '/main.js': { status: 404, body: 'nope' }
  });
  const reasons = Object.fromEntries(result.failures.map(item => [item.path, item.reason]));
  assert.match(reasons['index.html'], /308/);
  assert.match(reasons['main.js'], /404/);
});

test('网络抖动与 5xx 会重试，重试后通过', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(distDir, {
    ...GOOD,
    '/main.js': [new TypeError('fetch failed'), { status: 503, body: 'busy' }, { body: SITE['main.js'] }]
  });
  assert.deepEqual(result.failures, []);
  assert.equal(calls.filter(call => call.pathname === '/main.js').length, 3);
});

test('一直失败时用尽重试次数后报错，带上最后一次的原因', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(distDir, { ...GOOD, '/main.js': new TypeError('fetch failed') }, { retries: 2 });
  assert.equal(result.failures.length, 1);
  assert.match(result.failures[0].reason, /fetch failed/);
  assert.equal(calls.filter(call => call.pathname === '/main.js').length, 3);
});

test('4xx 不重试', async t => {
  const distDir = await fixture(t, SITE);
  const { calls } = await run(distDir, { ...GOOD, '/main.js': { status: 404, body: 'nope' } });
  assert.equal(calls.filter(call => call.pathname === '/main.js').length, 1);
});

/** 别名在传播窗口里还指向上一版部署：200、响应头齐全，入口页内容却不是本次的。 */
const STALE_INDEX = { body: '<app-root>previous deployment</app-root>' };
const FRESH_INDEX = { body: SITE['index.html'] };
const PROPAGATION = { timeoutMs: 2000, intervalMs: 1 };

test('本次部署独有的地址要求立即一致：内容不一致不等待，只请求一次就失败', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(distDir, { ...GOOD, '/': [STALE_INDEX, FRESH_INDEX] });
  assert.equal(result.failures.length, 1);
  assert.match(result.failures[0].reason, /内容与构建产物不一致/);
  assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 1);
});

test('别名在传播窗口内先返回旧部署：轮询到指向本次部署就通过，只提示一次', async t => {
  const distDir = await fixture(t, SITE);
  const waits = [];
  const { result, calls } = await run(
    distDir,
    { ...GOOD, '/': [STALE_INDEX, STALE_INDEX, FRESH_INDEX] },
    { propagation: PROPAGATION, onWait: info => waits.push(info) }
  );
  assert.deepEqual(result, { checked: 3, failures: [] });
  assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 3);
  assert.equal(waits.length, 1);
  assert.equal(waits[0].path, 'index.html');
  assert.match(waits[0].reason, /内容与构建产物不一致/);
});

test('旧部署还缺新增的响应头，同样算传播没完成：等到带齐为止', async t => {
  const distDir = await fixture(t, SITE);
  const withoutHeaders = { ...FRESH_INDEX, headers: { 'cross-origin-opener-policy': 'same-origin' } };
  const { result, calls } = await run(
    distDir,
    { ...GOOD, '/': [withoutHeaders, FRESH_INDEX] },
    { propagation: PROPAGATION }
  );
  assert.deepEqual(result.failures, []);
  assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 2);
});

test('等到时限仍是旧部署：才算失败，失败信息带原因与已等待的时间', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(
    distDir,
    { ...GOOD, '/': STALE_INDEX },
    { propagation: { timeoutMs: 120, intervalMs: 20 } }
  );
  assert.equal(result.failures.length, 1);
  assert.equal(result.failures[0].path, 'index.html');
  assert.match(result.failures[0].reason, /内容与构建产物不一致.*已等待 \d+ 秒仍未指向本次部署/);
  const attempts = calls.filter(call => call.pathname === '/' && !call.init.headers).length;
  assert.ok(attempts >= 2 && attempts <= 8, `轮询次数应受时限约束：${attempts}`);
});

test('传播等待只针对「200 但不一致」：404 与重定向是确定的结果，立即失败', async t => {
  const distDir = await fixture(t, SITE);
  for (const missing of [
    { status: 404, body: 'nope' },
    { status: 308, body: '', headers: { ...ISOLATED, location: '/x' } }
  ]) {
    const { result, calls } = await run(distDir, { ...GOOD, '/': missing }, { propagation: PROPAGATION });
    assert.equal(result.failures.length, 1);
    assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 1);
  }
});

test('传播等待不吞网络错误：用尽重试后直接报请求失败，不再轮询', async t => {
  const distDir = await fixture(t, SITE);
  const { result, calls } = await run(
    distDir,
    { ...GOOD, '/': new TypeError('fetch failed') },
    { propagation: PROPAGATION, retries: 1 }
  );
  assert.match(result.failures[0].reason, /请求失败.*fetch failed/);
  assert.equal(calls.filter(call => call.pathname === '/' && !call.init.headers).length, 2);
});

test('waitUntilReachable：只要有 HTTP 应答（哪怕 404）就算连得上，不多请求', async () => {
  const calls = [];
  const fetchImpl = async url => {
    calls.push(url);
    return new Response('nothing here', { status: 404 });
  };
  await waitUntilReachable({ baseUrl: BASE, fetchImpl, intervalMs: 0 });
  assert.deepEqual(calls, [BASE]);
});

test('waitUntilReachable：新项目的子域名证书还没签发时，一直等到连上，只提示一次', async () => {
  const notices = [];
  const failures = [
    Object.assign(new TypeError('fetch failed'), { cause: { code: 'ERR_SSL_TLS_ALERT_HANDSHAKE_FAILURE' } })
  ];
  let attempts = 0;
  const fetchImpl = async () => {
    attempts += 1;
    if (attempts <= 3) throw failures[0];
    return new Response('ok');
  };
  await waitUntilReachable({ baseUrl: BASE, fetchImpl, intervalMs: 0, onWait: message => notices.push(message) });
  assert.equal(attempts, 4);
  assert.equal(notices.length, 1);
  assert.match(notices[0], /ERR_SSL_TLS_ALERT_HANDSHAKE_FAILURE/);
});

test('waitUntilReachable：超过时限仍连不上就报错，带上地址与最后一次的原因', async () => {
  const fetchImpl = async () => {
    throw Object.assign(new TypeError('fetch failed'), { cause: { code: 'ENOTFOUND' } });
  };
  await assert.rejects(waitUntilReachable({ baseUrl: BASE, fetchImpl, timeoutMs: 30, intervalMs: 10 }), error => {
    assert.equal(error.message.split(' ')[0], BASE);
    return error.message.includes('ENOTFOUND');
  });
});
