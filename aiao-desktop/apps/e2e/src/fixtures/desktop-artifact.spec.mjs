import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';

import { startDesktopServer } from '../desktop-server.mjs';
import { snapshotDesktopArtifact } from './desktop-artifact.mjs';

test('冒烟启动后仍读到原构建的 HTML、公共文件和延迟模块', async t => {
  const dist = await mkdtemp(join(tmpdir(), 'desktop-artifact-spec-'));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const index = '<script type="module" src="/chunk-old.js"></script>';
  await writeFile(join(dist, 'index.html'), index);
  await writeFile(join(dist, 'chunk-old.js'), 'export const old = true;');
  await writeFile(join(dist, 'settings.json'), '{"version":1}');

  let snapshotRoot;
  {
    await using artifact = await snapshotDesktopArtifact(dist);
    snapshotRoot = artifact.root;
    const server = await startDesktopServer({ root: snapshotRoot });
    try {
      await rm(join(dist, 'chunk-old.js'));
      await writeFile(join(dist, 'chunk-new.js'), 'export const old = false;');
      await writeFile(join(dist, 'index.html'), '<script type="module" src="/chunk-new.js"></script>');
      await writeFile(join(dist, 'settings.json'), '{"version":2}');

      assert.equal(await (await fetch(`${server.origin}/`)).text(), index);
      assert.equal(await (await fetch(`${server.origin}/settings.json`)).text(), '{"version":1}');
      const oldChunk = await fetch(`${server.origin}/chunk-old.js`);
      assert.equal(oldChunk.status, 200);
      assert.equal(await oldChunk.text(), 'export const old = true;');
      assert.equal((await fetch(`${server.origin}/chunk-new.js`)).status, 404);
    } finally {
      server.close();
    }
  }
  await assert.rejects(access(snapshotRoot), { code: 'ENOENT' });
});

test('缺少 index 的目录不能作为正式桌面产物', async t => {
  const dist = await mkdtemp(join(tmpdir(), 'desktop-artifact-spec-'));
  t.after(() => rm(dist, { recursive: true, force: true }));
  await assert.rejects(snapshotDesktopArtifact(dist), { code: 'ENOENT' });
});

const sha256 = value => createHash('sha256').update(value).digest('hex');

test('验收报告按发布清单口径锁定全部字节；同一首页但 PWA 版本不同，摘要必须不同', async t => {
  const dist = await mkdtemp(join(tmpdir(), 'desktop-artifact-spec-'));
  t.after(() => rm(dist, { recursive: true, force: true }));
  const entries = [
    ['index.html', '<main>desktop</main>'],
    ['ngsw.json', '{"timestamp":1}']
  ];
  for (const [path, content] of entries) await writeFile(join(dist, path), content);
  await using first = await snapshotDesktopArtifact(dist);
  assert.deepEqual(first.identity, {
    files: 2,
    indexSha256: sha256(entries[0][1]),
    inventorySha256: sha256(
      JSON.stringify(
        entries.map(([path, content]) => ({
          path,
          size: Buffer.byteLength(content),
          sha256: sha256(content)
        }))
      )
    )
  });
  await writeFile(join(dist, 'ngsw.json'), '{"timestamp":2}');
  await using second = await snapshotDesktopArtifact(dist);
  assert.equal(second.identity.indexSha256, first.identity.indexSha256);
  assert.notEqual(second.identity.inventorySha256, first.identity.inventorySha256);
});

test(
  '产物中的符号链接不属于可发布的常规文件，拒绝而不复制链接目标',
  { skip: process.platform === 'win32' },
  async t => {
    const dist = await mkdtemp(join(tmpdir(), 'desktop-artifact-spec-'));
    t.after(() => rm(dist, { recursive: true, force: true }));
    await writeFile(join(dist, 'index.html'), '<main>desktop</main>');
    await symlink('index.html', join(dist, 'linked.html'));
    await assert.rejects(snapshotDesktopArtifact(dist), /非普通文件：linked\.html/u);
  }
);
