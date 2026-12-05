import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';

import { deployConfig } from './config.mjs';
import { inspectEntrypoints, inspectTargets } from './inspect-live.mjs';

const targets = ['https://old.example', 'https://new.example'];
const requiredHeaders = { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' };
const response = (body = 'desktop', init = {}) =>
  new Response(body, { status: 200, headers: requiredHeaders, ...init });

test('两个入口内容一致、状态与跨源隔离头完整才通过', async () => {
  const report = await inspectEntrypoints({ targets, requiredHeaders, fetchImpl: async () => response() });
  assert.equal(report.passed, true);
  assert.equal(report.entries.length, 2);
  assert.equal(report.entries[0].sha256, report.entries[1].sha256);
});

test('两个域名一致地返回旧入口时，不得通过本次上传指纹复验', async () => {
  const expectedIndexSha256 = createHash('sha256').update('new desktop').digest('hex');
  const report = await inspectEntrypoints({
    targets,
    requiredHeaders,
    expectedIndexSha256,
    fetchImpl: async () => response('old desktop')
  });
  assert.equal(report.sameEntrypoint, true);
  assert.equal(report.chromiumHeaders.matchesPlain, true);
  assert.equal(report.expectedIndexSha256, expectedIndexSha256);
  assert.equal(report.passed, false);
  for (const entry of [...report.entries, ...report.chromiumHeaders.entries]) {
    assert.match(entry.problems.join(' '), /上传入口 SHA-256/u);
  }
});

test('两种请求均符合独立上传指纹才通过，非法指纹不访问网络', async () => {
  const expectedIndexSha256 = createHash('sha256').update('desktop').digest('hex');
  const calls = [];
  const fetchImpl = async url => {
    calls.push(url);
    return response();
  };
  const options = { targets, requiredHeaders, fetchImpl };
  for (const invalid of ['', '0'.repeat(63), 'x'.repeat(64), `${'0'.repeat(64)}\n`]) {
    await assert.rejects(inspectEntrypoints({ ...options, expectedIndexSha256: invalid }), /SHA-256/u);
  }
  assert.equal(calls.length, 0);
  const report = await inspectEntrypoints({ ...options, expectedIndexSha256 });
  assert.equal(report.passed, true);
  assert.equal(calls.length, 4);
});

test('普通请求同摘要、浏览器请求头触发边缘改写时，线上巡检失败', async () => {
  const requests = [];
  const report = await inspectEntrypoints({
    targets,
    requiredHeaders,
    fetchImpl: async (url, init) => {
      const headers = new Headers(init.headers);
      const withBrowserHeaders =
        /Chrome\//u.test(headers.get('user-agent') ?? '') && headers.get('accept')?.startsWith('text/html');
      requests.push({ url, withBrowserHeaders });
      return response(url === targets[1] && withBrowserHeaders ? 'desktop plus beacon' : 'desktop');
    }
  });
  assert.equal(requests.length, 4);
  assert.equal(requests.filter(call => call.withBrowserHeaders).length, 2);
  assert.equal(report.sameEntrypoint, true);
  assert.equal(report.chromiumHeaders.sameEntrypoint, false);
  assert.equal(report.chromiumHeaders.matchesPlain, false);
  assert.equal(report.passed, false);
});

test('浏览器请求头触发两边相同的改写也不能当成原入口字节', async () => {
  const report = await inspectEntrypoints({
    targets,
    requiredHeaders,
    fetchImpl: async (_, init) => response(new Headers(init.headers).has('user-agent') ? 'rewritten' : 'desktop')
  });
  assert.equal(report.sameEntrypoint, true);
  assert.equal(report.chromiumHeaders.sameEntrypoint, true);
  assert.equal(report.chromiumHeaders.matchesPlain, false);
  assert.equal(report.passed, false);
});

test('入口内容不同不能当成同一部署', async () => {
  const report = await inspectEntrypoints({ targets, requiredHeaders, fetchImpl: async url => response(url) });
  assert.equal(report.passed, false);
  assert.equal(report.sameEntrypoint, false);
});

test('重定向不跟随，响应头缺失和网络错误均保留具体地址', async () => {
  for (const fetchImpl of [
    async (_, init) => {
      assert.equal(init.redirect, 'manual');
      return response('', { status: 302, headers: { Location: targets[0] } });
    },
    async () => response('desktop', { headers: {} }),
    async () => {
      throw new Error('network unavailable');
    }
  ]) {
    const report = await inspectEntrypoints({ targets, requiredHeaders, fetchImpl });
    assert.equal(report.passed, false);
    assert.equal(report.entries[0].url, targets[0]);
    assert.ok(report.entries[0].problems.length > 0);
  }
});

test('核对的入口来自发布配置：项目的 pages.dev 地址加已登记的自定义域名，不在脚本里写死', () => {
  assert.deepEqual(inspectTargets({ projectName: 'demo', customDomains: ['desktop.example.com', 'app.example.com'] }), [
    'https://demo.pages.dev/',
    'https://desktop.example.com/',
    'https://app.example.com/'
  ]);
  assert.deepEqual(inspectTargets(deployConfig), [
    `https://${deployConfig.projectName}.pages.dev/`,
    ...deployConfig.customDomains.map(domain => `https://${domain}/`)
  ]);
});
