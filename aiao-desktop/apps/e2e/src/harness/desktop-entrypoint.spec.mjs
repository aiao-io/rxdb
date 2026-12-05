import assert from 'node:assert/strict';
import test from 'node:test';

import { entrypointProblems, expectedIndexDigest } from './desktop-entrypoint.mjs';

const expected = 'a'.repeat(64);
const legacy = 'https://aiao-desktop.pages.dev';
const custom = 'https://desktop.aiao.io';
const entry = origin => ({
  requestedOrigin: origin,
  actualOrigin: origin,
  redirected: false,
  status: 200,
  indexSha256: expected
});

test('两个不同来源均可以交付同一个预期入口，摘要参数只接受 SHA-256', () => {
  assert.equal(expectedIndexDigest(expected.toUpperCase()), expected);
  assert.equal(expectedIndexDigest(undefined), undefined);
  assert.throws(() => expectedIndexDigest('latest'), /SHA-256/u);
  assert.deepEqual(entrypointProblems(entry(legacy), expected), []);
  assert.deepEqual(entrypointProblems(entry(custom), expected), []);
});

test('另一个域名或重开后退回旧入口都应报出预期与实际摘要', () => {
  const old = 'b'.repeat(64);
  for (const origin of [legacy, custom]) {
    const problems = entrypointProblems({ ...entry(origin), indexSha256: old }, expected);
    assert.deepEqual(problems, [`Entry SHA-256 ${old} does not match ${expected}.`]);
  }
});

test('状态非 200、跳转到其他域名及同域重定向都不能通过', () => {
  assert.match(entrypointProblems({ ...entry(legacy), status: 503 }, expected).join(), /503/u);
  assert.match(entrypointProblems({ ...entry(legacy), actualOrigin: custom }, expected).join(), /origin/iu);
  assert.match(entrypointProblems({ ...entry(legacy), redirected: true }, expected).join(), /redirect/iu);
});
