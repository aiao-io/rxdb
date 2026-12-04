import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { chromium } from 'playwright';
import { expect, it } from 'vitest';

const app = resolve(import.meta.dirname, '../..');
const assets = resolve(app, 'public');
const types: Readonly<Record<string, string>> = {
  '.js': 'text/javascript',
  '.wasm': 'application/wasm',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2'
};

it('Chromium 从 MessagePort 回显到真实 CodeMirror 和 OPFS，裁决及重载保留文件', async () => {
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
      await page.goto(`http://127.0.0.1:${address.port}`);
      const editor = page.getByRole('textbox', { name: '项目源码' });
      const root = page.locator('html');
      /* 首帧游标要等真实 CodeMirror + OPFS 冷启动，慢机/并发负载下默认 1s 不够（CI 已实测超时）。 */
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('snapshot-1');
      expect(await editor.innerText()).toBe('initial remote');
      expect(await page.locator('[data-tree-path="src/from-remote.ts"]').count()).toBe(1);

      const send = (content: string, cursor: string) =>
        page.evaluate(
          ({ content, cursor }) => {
            const target = globalThis as unknown as {
              remoteWorktreeProbe: {
                change(content: string, cursor: string): Promise<{ elapsed: number; editor: string }>;
              };
            };
            return target.remoteWorktreeProbe.change(content, cursor);
          },
          { content, cursor }
        );
      const samples: number[] = [];
      for (let index = 0; index < 30; index += 1) {
        const next = `remote change ${index}`;
        const result = await send(next, `change-${index}`);
        expect(result.editor).toBe(next);
        samples.push(result.elapsed);
      }
      const p95 = [...samples].sort((a, b) => a - b)[Math.ceil(samples.length * 0.95) - 1];

      await editor.fill('local draft');
      expect((await send('remote conflict', 'latest')).editor).toBe('local draft');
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

      await page.evaluate(() => {
        const target = globalThis as unknown as {
          remoteWorktreeProbe: { setDisconnectedChange(content: string, cursor: string): void };
        };
        target.remoteWorktreeProbe.setDisconnectedChange('new remote while disconnected', 'reconnected');
      });
      await page.reload();
      await expect.poll(() => root.getAttribute('data-watch-cursor'), { timeout: 15_000 }).toBe('reconnected');
      expect(await editor.innerText()).toBe('new remote while disconnected');
      expect(await conflicts.count()).toBe(0);
      expect(errors).toEqual([]);
      const measurements = process.env['AIAO_REMOTE_WORKTREE_MEASUREMENTS'];
      if (measurements) {
        const result = {
          date: new Date().toISOString(),
          browser: browser.version(),
          fixture: 'MessagePort → OPFS Git → CodeMirror',
          samplesMs: samples,
          p95Ms: p95
        };
        await writeFile(measurements, JSON.stringify(result, null, 2) + '\n');
      }
    } finally {
      await browser.close();
    }
  } finally {
    await new Promise<void>((done, reject) => server.close(error => (error ? reject(error) : done())));
  }
});
