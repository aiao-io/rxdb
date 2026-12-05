import assert from 'node:assert/strict';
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
