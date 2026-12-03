import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { assembleRelease } from './release-manifest.mjs';

const signature = Buffer.from(
  'untrusted comment: fixture\nRUQ=\ntrusted comment: timestamp:1\tfile:fixture\tversion:0.2.0\nRA==\n'
).toString('base64');

async function fixture(t) {
  const root = await mkdtemp(join(tmpdir(), 'adesk-release-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const file = join(root, 'Aiao-Desktop_0.2.0_arm64.dmg');
  const source = 'https://download.example.test/desktop';
  const url = `${source}/Aiao-Desktop_0.2.0_arm64.dmg`;
  await writeFile(file, 'abc');
  await writeFile(`${file}.sig`, ` ${signature}\n`);
  return { version: '0.2.0', source, platforms: { 'darwin-aarch64': { file, url } } };
}

test('为同一安装器生成更新清单和公开完整性信息，不泄露本地路径', async t => {
  const input = await fixture(t);
  const { url } = input.platforms['darwin-aarch64'];
  const { update, installers } = await assembleRelease(input);
  assert.deepEqual(update, { version: '0.2.0', platforms: { 'darwin-aarch64': { url, signature } } });
  assert.deepEqual(installers, {
    version: '0.2.0',
    source: input.source,
    platforms: {
      'darwin-aarch64': { url, sha256: 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad', bytes: 3 }
    }
  });
  assert.doesNotMatch(JSON.stringify({ update, installers }), /var\/folders|file:\/\//u);
});

test('拒绝缺签名、平台格式不匹配和非 HTTPS 安装器', async t => {
  const input = await fixture(t);
  const asset = input.platforms['darwin-aarch64'];
  await assert.rejects(assembleRelease({ ...input, platforms: { 'windows-x86_64': asset } }), /\.exe/u);
  await assert.rejects(
    assembleRelease({
      ...input,
      platforms: { 'darwin-aarch64': { ...asset, url: asset.url.replace('https:', 'http:') } }
    }),
    /HTTPS/u
  );
  await assert.rejects(assembleRelease({ ...input, version: '0.3.0' }), /signature.*0\.3\.0/iu);
  await rm(`${asset.file}.sig`);
  await assert.rejects(assembleRelease(input), /\.sig/u);
});
