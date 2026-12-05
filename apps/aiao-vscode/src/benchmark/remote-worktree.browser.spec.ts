import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';
import type { WorkbenchRemoteBatch } from '../workbench/remote-worktree.js';

type RemoteProbe = {
  mergeText(value: string): Promise<string | Uint8Array | undefined>;
  change(batch: WorkbenchRemoteBatch): Promise<{ elapsed: number | null; editor: string }>;
  setDisconnectedChange(content: string, cursor: string): void;
};

const app = resolve(import.meta.dirname, '../..');
const assets = resolve(app, 'public');
const virtualProjectId = 'github:fixture/virtual@main';
const virtualSource = 'original GitHub repository source';
const virtualCommit = { sha: 'fixture-head', commit: { tree: { sha: 'fixture-tree' }, message: 'Fixture' } };
const githubFixtureResponses = new Map<string, unknown>([
  ['branches/main', { commit: { sha: virtualCommit.sha } }],
  ['commits/fixture-head', virtualCommit],
  ['commits', [virtualCommit]],
  ['git/trees/fixture-tree', { tree: [{ path: 'src/main.ts', sha: 'fixture-blob', mode: '100644', type: 'blob' }] }],
  ['git/blobs/fixture-blob', { content: Buffer.from(virtualSource).toString('base64'), encoding: 'base64' }]
]);
const types: Readonly<Record<string, string>> = {
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2'
};

it('Chromium 验证 OPFS 回显、冲突重放、GitHub 路由隔离与本地合并', async () => {
  const bundle = await build({
    entryPoints: [resolve(import.meta.dirname, 'fixtures/remote-worktree-probe.ts')],
    platform: 'browser',
    format: 'esm',
    target: 'esnext',
    bundle: true,
    write: false
  });
  const server = createServer(async (request, response) => {
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (path === '/') {
      response.setHeader('Content-Type', 'text/html; charset=utf-8');
      response.end(
        '<!doctype html><html lang="zh-CN"><meta charset="utf-8"><style>html,body{height:100%;margin:0}</style><script type="module" src="/probe.js"></script></html>'
      );
      return;
    }
    if (path === '/probe.js') {
      response.setHeader('Content-Type', types['.js']);
      response.end(bundle.outputFiles[0].contents);
      return;
    }
    const item = resolve(assets, `.${path}`);
    const type = types[extname(item)];
    if (item.startsWith(`${assets}${sep}browser-workbench-assets${sep}`) && type) {
      const content = await readFile(item).catch(() => undefined);
      if (content) {
        response.setHeader('Content-Type', type);
        response.end(content);
        return;
      }
    }
    response.writeHead(404).end();
  });
  await new Promise<void>(ready => server.listen(0, '127.0.0.1', ready));
  try {
    const address = server.address();
    if (address === null || typeof address === 'string') throw new Error('未分配测试服务器端口');
    const browser = await chromium.launch();
    try {
      const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      const githubRequests: string[] = [];
      await page.route('**/github-fixture/repos/fixture/virtual/**', route => {
        const endpoint = new URL(route.request().url()).pathname.split('/fixture/virtual/')[1];
        githubRequests.push(`${route.request().method()} ${endpoint}`);
        const json = githubFixtureResponses.get(endpoint);
        return route.request().method() === 'GET' && json !== undefined ?
            route.fulfill({ json })
          : route.fulfill({ status: 404, json: { message: 'Unexpected fixture request' } });
      });
      await page.goto(`http://127.0.0.1:${address.port}`);
      const editor = page.getByRole('textbox', { name: '项目源码' });
      const root = page.locator('html');
      /* 首帧游标要等真实 CodeMirror + OPFS 冷启动，慢机/并发负载下默认 1s 不够（CI 已实测超时）。 */
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('snapshot-1');
      expect(await root.getAttribute('data-editor-at-watch')).toBe('initial remote');
      expect(await editor.innerText()).toBe('initial remote');
      expect(await page.locator('[data-tree-path="src/from-remote.ts"]').count()).toBe(1);

      const pushBatch = (batch: WorkbenchRemoteBatch) =>
        page.evaluate(batch => {
          const target = globalThis as unknown as { remoteWorktreeProbe: RemoteProbe };
          return target.remoteWorktreeProbe.change(batch);
        }, batch);
      const send = (content: string, cursor: string) =>
        pushBatch({ cursor, files: { 'src/main.ts': content }, removedPaths: [] });
      const samples: number[] = [];
      for (let index = 0; index < 30; index += 1) {
        const next = `remote change ${index}`;
        const result = await send(next, `change-${index}`);
        expect(result.editor).toBe(next);
        if (result.elapsed === null || !Number.isFinite(result.elapsed) || result.elapsed < 0)
          throw new Error(`未捕获第 ${index + 1} 次匹配的编辑器更新`);
        samples.push(result.elapsed);
      }
      const p95 = samples.toSorted((a, b) => a - b)[28];
      const thresholdMs = 300;

      const addedPath = 'src/incremental.ts';
      const added = page.locator(`[data-tree-path="${addedPath}"]`);
      expect(
        await pushBatch({
          cursor: 'added',
          files: { 'src/main.ts': 'updated when adding a file', [addedPath]: 'arrived via change event' },
          removedPaths: []
        })
      ).toMatchObject({ editor: 'updated when adding a file' });
      expect(await added.count()).toBe(1);
      await added.click();
      expect(await editor.innerText()).toBe('arrived via change event');
      await page.locator('[data-tree-path="src/main.ts"]').click();
      await pushBatch({ cursor: 'removed', files: {}, removedPaths: [addedPath] });
      expect(await added.count()).toBe(0);

      await editor.fill('local draft');
      expect(await send('remote conflict', 'latest')).toEqual({ editor: 'local draft', elapsed: null });
      const conflicts = page.getByRole('button', { name: '远程冲突 (1)' });
      await conflicts.click();
      const dialog = page.getByRole('dialog', { name: '裁决远程文件冲突' });
      expect(await dialog.getByText('local draft', { exact: true }).count()).toBe(1);
      expect(await dialog.getByText('remote conflict', { exact: true }).count()).toBe(1);
      await dialog.getByRole('button', { name: '保留双方' }).press('Enter');
      expect(await editor.innerText()).toBe('local draft');
      await conflicts.click();
      await dialog.getByRole('button', { name: '采用远程版本' }).click();
      await expect.poll(() => editor.innerText(), { timeout: 15_000 }).toBe('remote conflict');
      await page.reload();
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('latest');
      expect(await editor.innerText()).toBe('remote conflict');
      expect(await conflicts.count()).toBe(0);

      const setDisconnectedChange = (content: string, cursor: string) =>
        page.evaluate(
          ({ content, cursor }) => {
            const target = globalThis as unknown as { remoteWorktreeProbe: RemoteProbe };
            target.remoteWorktreeProbe.setDisconnectedChange(content, cursor);
          },
          { content, cursor }
        );
      await setDisconnectedChange('new remote while disconnected', 'reconnected');
      await page.reload();
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('reconnected');
      expect(await root.getAttribute('data-editor-at-watch')).toBe('new remote while disconnected');
      expect(await editor.innerText()).toBe('new remote while disconnected');
      expect(await conflicts.count()).toBe(0);

      const workspace = page.locator('[data-action="workspace"]');
      const openProject = async (id: string) => {
        await workspace.click();
        await page.locator(`[data-menu-id="project:${id}"]`).click();
        await expect.poll(() => workspace.getAttribute('data-project-id'), { timeout: 15_000 }).toBe(id);
      };
      const switchProject = async (id: string) => {
        await openProject(id);
        await expect.poll(() => root.getAttribute('data-watch-project'), { timeout: 15_000 }).toBe(id);
      };
      await switchProject('remote-probe-other');
      expect(await root.getAttribute('data-stopped-project')).toBe('remote-probe');
      expect(await root.getAttribute('data-watch-cursor')).toBe('snapshot-other');
      expect(await root.getAttribute('data-editor-at-watch')).toBe('other remote project');
      expect(await editor.innerText()).toBe('other remote project');
      expect(await page.locator('[data-tree-path="src/from-remote.ts"]').count()).toBe(0);
      expect(await page.locator('[data-tree-path="src/other-only.ts"]').count()).toBe(1);

      await setDisconnectedChange('original updated while not selected', 'switched-back');
      expect(await editor.innerText()).toBe('other remote project');
      await switchProject('remote-probe');
      expect(await root.getAttribute('data-stopped-project')).toBe('remote-probe-other');
      expect(await root.getAttribute('data-watch-cursor')).toBe('switched-back');
      expect(await root.getAttribute('data-editor-at-watch')).toBe('original updated while not selected');
      expect(await editor.innerText()).toBe('original updated while not selected');
      expect(await page.locator('[data-tree-path="src/other-only.ts"]').count()).toBe(0);
      expect(await page.locator('[data-tree-path="src/from-remote.ts"]').count()).toBe(1);
      await openProject(virtualProjectId);
      await page.locator('[data-tree-path="src/main.ts"]').click();
      expect(await editor.innerText()).toBe(virtualSource);
      expect(await root.getAttribute('data-stopped-project')).toBe('remote-probe');
      expect(await root.getAttribute('data-requested-snapshot')).toBe('remote-probe');
      expect(await root.getAttribute('data-watch-project')).toBe('remote-probe');
      expect(await page.locator('[data-tree-path="src/forbidden.ts"]').count()).toBe(0);
      expect(await page.locator('[data-tree-path="src/from-remote.ts"]').count()).toBe(0);
      expect(githubRequests).toEqual(expect.arrayContaining(['GET branches/main', 'GET git/blobs/fixture-blob']));
      expect(
        githubRequests.every(request => request.startsWith('GET ') && githubFixtureResponses.has(request.slice(4)))
      ).toBe(true);

      await setDisconnectedChange('local overlay resumed after GitHub project', 'from-virtual');
      expect(await editor.innerText()).toBe(virtualSource);
      await openProject('remote-probe');
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('from-virtual');
      expect(await editor.innerText()).toBe('local overlay resumed after GitHub project');

      const mergeText = (value: string) =>
        page.evaluate(value => {
          const target = globalThis as unknown as { remoteWorktreeProbe: RemoteProbe };
          return target.remoteWorktreeProbe.mergeText(value);
        }, value);
      expect(await mergeText('terminal change for a clean editor')).toBe('terminal change for a clean editor');
      expect(await editor.innerText()).toBe('terminal change for a clean editor');
      await editor.fill('draft that a terminal write must preserve');
      expect(await mergeText('terminal change under a draft')).toBe('terminal change under a draft');
      expect(await editor.innerText()).toBe('draft that a terminal write must preserve');
      expect(await conflicts.count()).toBe(0);
      expect(errors).toEqual([]);
      const measurements = process.env['AIAO_REMOTE_WORKTREE_MEASUREMENTS'];
      if (measurements) {
        const result = {
          date: new Date().toISOString(),
          browser: browser.version(),
          fixture: 'MessagePort → OPFS Git → CodeMirror',
          githubRoute: { projectId: virtualProjectId, requests: [...new Set(githubRequests)], overlayExcluded: true },
          externalMerge: { cleanEditorRefreshed: true, draftPreserved: true, savedTextUpdated: true, noConflict: true },
          samplesMs: samples,
          p95Ms: p95,
          thresholdMs
        };
        await writeFile(measurements, JSON.stringify(result, null, 2) + '\n');
      }
      expect(p95).toBeLessThanOrEqual(thresholdMs);
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise<void>((done, reject) => server.close(error => (error ? reject(error) : done())));
  }
});
