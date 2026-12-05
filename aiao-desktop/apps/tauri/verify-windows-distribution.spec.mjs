import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { verifyWindowsDistribution } from './verify-windows-distribution.mjs';

const bytes = Buffer.from('Final NSIS installer bytes');
const sha256 = createHash('sha256').update(bytes).digest('hex');
const publisherSha256 = 'a'.repeat(64);
const valid = {
  status: 'Valid',
  signatureType: 'Authenticode',
  publisherSha256,
  timestampPresent: true,
  productName: 'Aiao Desktop',
  productVersion: '0.1.2.0',
  fileVersion: '0.1.2.0'
};

async function fixture(t) {
  const dir = await mkdtemp(path.join(os.tmpdir(), 'aiao-windows-test-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const installer = path.join(dir, '[Aiao] Desktop.exe');
  await writeFile(installer, bytes);
  return { installer, sha256, publisherSha256, version: '0.1.2' };
}

test('信任已验签且发布者和版本锁定的正式 EXE，只把临时副本交给系统检查', async t => {
  const input = await fixture(t);
  let copy;
  const receipt = await verifyWindowsDistribution(input, async file => {
    copy = file;
    assert.notEqual(file, input.installer);
    assert.deepEqual(await readFile(file), bytes);
    return valid;
  });
  assert.deepEqual(receipt, { sha256, bytes: bytes.length, publisherSha256, version: input.version, ...valid });
  await assert.rejects(stat(copy), { code: 'ENOENT' });
  assert.deepEqual(await readFile(input.installer), bytes);
});

test('输入损坏、摘要或版本非法时不调用系统检查', async t => {
  const input = await fixture(t);
  for (const candidate of [
    { ...input, installer: `${input.installer}.dmg` },
    { ...input, sha256: '0'.repeat(64) },
    { ...input, publisherSha256: '' },
    { ...input, version: '0.1.2-rc' }
  ]) {
    await assert.rejects(
      verifyWindowsDistribution(candidate, () => assert.fail('不应启动签名检查')),
      /EXE|SHA-256|version/u
    );
  }
});

test('拒绝未签名、无信任、仅目录签名、无时间戳或不是指定发布者', async t => {
  const input = await fixture(t);
  for (const result of [
    { ...valid, status: 'NotSigned' },
    { ...valid, status: 'NotTrusted' },
    { ...valid, signatureType: 'Catalog' },
    { ...valid, timestampPresent: false },
    { ...valid, publisherSha256: 'b'.repeat(64) }
  ]) {
    await assert.rejects(
      verifyWindowsDistribution(input, () => result),
      /signature|publisher|timestamp/iu
    );
  }
});

test('不把隔离候选、其他产品或版本元数据不一致的 EXE 当成发行版', async t => {
  const input = await fixture(t);
  for (const result of [
    { ...valid, productName: 'Aiao Desktop Workspace Test' },
    { ...valid, productVersion: '0.1.1.0' },
    { ...valid, fileVersion: '0.1.2.1' }
  ]) {
    await assert.rejects(
      verifyWindowsDistribution(input, () => result),
      /product|version/iu
    );
  }
});

test('验签期间原安装器被替换，副本保持不变但不返回通过回执', async t => {
  const input = await fixture(t);
  let copy;
  await assert.rejects(
    verifyWindowsDistribution(input, async file => {
      copy = file;
      await writeFile(input.installer, Buffer.alloc(bytes.length, 1));
      assert.deepEqual(await readFile(file), bytes);
      return valid;
    }),
    /SHA-256/u
  );
  await assert.rejects(stat(copy), { code: 'ENOENT' });
});
