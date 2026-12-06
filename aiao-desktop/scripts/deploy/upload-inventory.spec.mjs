import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { test } from 'node:test';
import { readUploadInventory, verifyUpload, verifyUploadAliases } from './upload-inventory.mjs';

const config = {
  projectName: 'aiao-desktop',
  productionBranch: 'main',
  previewBranch: 'preview',
  requiredHeaders: { 'Cross-Origin-Opener-Policy': 'same-origin' }
};
const url = 'https://0123abcd.aiao-desktop.pages.dev';
const contents = {
  _headers: 'settings',
  'index.html': '<html>desktop</html>',
  'ngsw.json': '{"timestamp":1}',
  'ngsw-worker.js': 'service worker'
};
const files = Object.entries(contents).map(([name, text]) => ({
  path: name,
  size: Buffer.byteLength(text),
  sha256: createHash('sha256').update(text).digest('hex')
}));
const inventory = {
  format: 'aiao-desktop.upload-inventory',
  version: 1,
  projectName: config.projectName,
  branch: 'main',
  source: { hash: 'f00dbab', dirty: false },
  files
};

function site(overrides = {}) {
  return async request => {
    const name = new URL(request).pathname.slice(1) || 'index.html';
    assert.ok(Object.hasOwn(contents, name));
    return new Response(overrides[name] ?? contents[name], { headers: config.requiredHeaders });
  };
}

test('从持久化指纹复验完整部署；ngsw.json 只有时间戳差异仍失败', async () => {
  const result = await verifyUpload(inventory, `${url}/`, config, site());
  assert.deepEqual(result, { checked: 3, failures: [] });
  const changed = await verifyUpload(inventory, url, config, site({ 'ngsw.json': '{"timestamp":2}' }));
  assert.equal(changed.checked, 3);
  assert.deepEqual(
    changed.failures.map(failure => failure.path),
    ['ngsw.json']
  );
  assert.match(changed.failures[0].reason, /内容与构建产物不一致/u);
});

test('只读复验生产别名同时锁定首页和 PWA 文件；Preview 不读生产域', async () => {
  const settings = { ...config, customDomains: ['desktop.aiao.io'] };
  const calls = [];
  const fetchImpl = async request => {
    const address = new URL(request);
    calls.push(address.host);
    return site(address.host === 'desktop.aiao.io' ? { 'ngsw-worker.js': 'outdated worker' } : {})(request);
  };
  const production = await verifyUploadAliases(inventory, url, settings, fetchImpl);
  assert.equal(production.checked, 6);
  assert.deepEqual(
    production.failures.map(failure => [failure.url, failure.path]),
    [['https://desktop.aiao.io', 'ngsw-worker.js']]
  );
  assert.deepEqual([...new Set(calls)].sort(), ['aiao-desktop.pages.dev', 'desktop.aiao.io']);
  calls.length = 0;
  const preview = await verifyUploadAliases({ ...inventory, branch: 'preview' }, url, settings, fetchImpl);
  assert.deepEqual(preview, { checked: 3, failures: [] });
  assert.deepEqual([...new Set(calls)], ['preview.aiao-desktop.pages.dev']);
});

test('只读别名复验不能使用缺少离线版本文件的旧清单或别名作为独立地址', async () => {
  const settings = { ...config, customDomains: [] };
  const noRequests = () => assert.fail('不应发出请求');
  const incomplete = { ...inventory, files: inventory.files.filter(file => file.path !== 'ngsw-worker.js') };
  await assert.rejects(verifyUploadAliases(incomplete, url, settings, noRequests), /ngsw-worker.js/u);
  await assert.rejects(
    verifyUploadAliases(inventory, 'https://aiao-desktop.pages.dev', settings, noRequests),
    /部署地址/u
  );
  assert.deepEqual(await verifyUpload(incomplete, url, settings, site()), { checked: 2, failures: [] });
});

test('生产别名、Preview 别名、不受信站点、附加路径或非 HTTPS 在请求前被拒绝', async () => {
  for (const origin of [
    'https://aiao-desktop.pages.dev',
    'https://preview.aiao-desktop.pages.dev',
    'https://0123abcd.other.pages.dev',
    `${url}/asset`,
    `${url}?next`,
    `${url}#`,
    url.replace('https:', 'http:'),
    url.replace('https://', 'https://user@')
  ]) {
    await assert.rejects(
      verifyUpload(inventory, origin, config, () => assert.fail('不应发出请求')),
      /部署地址/u
    );
  }
  await verifyUpload(inventory, 'https://0123abcd.aiao-desktop-9w3.pages.dev', config, site());
});

test('错项目、无入口、重复文件、非规范路径或无效指纹均不发出请求', async () => {
  for (const invalid of [
    { ...inventory, projectName: 'other' },
    { ...inventory, files: [files[0], files[2]] },
    { ...inventory, files: [...files, files[2]] },
    { ...inventory, files: [...files, { ...files[2], path: 'vendor/../ngsw.json' }] },
    { ...inventory, files: [...files.slice(0, 2), { ...files[2], sha256: 'nope' }] }
  ]) {
    await assert.rejects(
      verifyUpload(invalid, url, config, () => assert.fail('不应发出请求')),
      /指纹/u
    );
  }
});

test('复验只接受上传前打印的指纹文件摘要；合法 JSON 被截短也拒绝', () => {
  const bytes = Buffer.from(`${JSON.stringify(inventory, null, 2)}\n`);
  const digest = createHash('sha256').update(bytes).digest('hex');
  assert.deepEqual(readUploadInventory(bytes, digest), inventory);
  const shortened = Buffer.from(JSON.stringify({ ...inventory, files: files.slice(0, 2) }));
  assert.throws(() => readUploadInventory(shortened, digest), /指纹文件 SHA-256/u);
  assert.throws(() => readUploadInventory(bytes, 'nope'), /指纹文件 SHA-256/u);
});
