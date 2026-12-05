import assert from 'node:assert/strict';
import { access, mkdtemp, rm, writeFile } from 'node:fs/promises';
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
