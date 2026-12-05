import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, stat } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { readUploadInventory, verifyUpload, writeUploadInventory } from './upload-inventory.mjs';

const config = {
  projectName: 'aiao-desktop',
  productionBranch: 'main',
  previewBranch: 'preview',
  requiredHeaders: { 'Cross-Origin-Opener-Policy': 'same-origin' }
};
const url = 'https://0123abcd.aiao-desktop.pages.dev';
const contents = { _headers: 'settings', 'index.html': '<html>desktop</html>', 'ngsw.json': '{"timestamp":1}' };
const files = Object.entries(contents).map(([name, text]) => ({
  path: name,
  size: Buffer.byteLength(text),
  sha256: createHash('sha256').update(text).digest('hex')
}));
const source = { hash: 'f00dbab', dirty: false };

async function fixture(t) {
  const folder = await mkdtemp(path.join(os.tmpdir(), 'aiao-upload-inventory-test-'));
  t.after(() => rm(folder, { recursive: true, force: true }));
  const record = await writeUploadInventory(folder, config, files, 'main', source);
  const bytes = await readFile(record.path);
  return { folder, record, bytes, inventory: JSON.parse(bytes) };
}

function site(overrides = {}) {
  return async request => {
    const name = new URL(request).pathname.slice(1) || 'index.html';
    assert.ok(Object.hasOwn(contents, name));
    return new Response(overrides[name] ?? contents[name], { headers: config.requiredHeaders });
  };
}

test('从持久化指纹复验完整部署；ngsw.json 只有时间戳差异仍失败', async t => {
  const { inventory } = await fixture(t);
  const result = await verifyUpload(inventory, `${url}/`, config, site());
  assert.deepEqual(result, { checked: 2, failures: [] });
  const changed = await verifyUpload(inventory, url, config, site({ 'ngsw.json': '{"timestamp":2}' }));
  assert.equal(changed.checked, 2);
  assert.deepEqual(
    changed.failures.map(failure => failure.path),
    ['ngsw.json']
  );
  assert.match(changed.failures[0].reason, /内容与构建产物不一致/u);
});

test('生产别名、Preview 别名、不受信站点、附加路径或非 HTTPS 在请求前被拒绝', async t => {
  const { inventory } = await fixture(t);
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

test('错项目、无入口、重复文件、非规范路径或无效指纹均不发出请求', async t => {
  const { inventory } = await fixture(t);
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

test('复验只接受上传前打印的指纹文件摘要；合法 JSON 被截短也拒绝', async t => {
  const { record, bytes, inventory } = await fixture(t);
  assert.equal(record.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert.deepEqual(readUploadInventory(bytes, record.sha256), inventory);
  const shortened = Buffer.from(JSON.stringify({ ...inventory, files: files.slice(0, 2) }));
  assert.throws(() => readUploadInventory(shortened, record.sha256), /指纹文件 SHA-256/u);
  assert.throws(() => readUploadInventory(bytes, 'nope'), /指纹文件 SHA-256/u);
});

test('下一次上传留存不同路径，不覆写第一次，并限制普通用户读取', async t => {
  const { folder, record, bytes } = await fixture(t);
  const next = await writeUploadInventory(folder, config, files, 'preview', source);
  assert.notEqual(next.path, record.path);
  assert.notEqual(next.sha256, record.sha256);
  assert.deepEqual(await readFile(record.path), bytes);
  if (process.platform === 'win32') return;
  assert.equal((await stat(path.dirname(record.path))).mode & 0o777, 0o700);
  assert.equal((await stat(record.path)).mode & 0o777, 0o600);
});
