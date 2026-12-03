import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { extname, join, normalize, resolve } from 'node:path';
import { test } from 'node:test';
import { expect } from 'playwright/test';
import { pairedOverlay } from '../paired-overlay.mjs';

const VSCODE = 'https://vscode.aiao.io';
const vscodeDist = resolve(import.meta.dirname, '../../../../apps/aiao-vscode/dist/browser');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.css': 'text/css; charset=utf-8',
  '.wasm': 'application/wasm',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

/** 本地构建产物顶替 vscode.aiao.io；响应头与 Pages 的 _headers 一致（跨源隔离 + CORP）。 */
function serveLocalVscode(route) {
  const request = route.request();
  const pathname = decodeURIComponent(new URL(request.url()).pathname);
  const candidate = normalize(join(vscodeDist, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  const found = candidate.startsWith(`${vscodeDist}/`) && existsSync(candidate) && statSync(candidate).isFile();
  if (!found && request.resourceType() !== 'document') return route.fulfill({ status: 404 });
  const file = found ? candidate : join(vscodeDist, 'index.html');
  const shared = /^\/(browser-workbench-assets|sqlite-wasm)\//.test(pathname);
  return route.fulfill({
    path: file,
    headers: {
      'Content-Type': MIME[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp',
      'Cross-Origin-Resource-Policy': 'cross-origin',
      ...(shared ? { 'Access-Control-Allow-Origin': '*' } : {})
    }
  });
}

test('US-214 AC#9：远程未提交变更经宿主页回显进 Aiao Code 文件树与编辑器', async t => {
  /* 公共 https 工作台嵌回环宿主页受 Chrome 本地网络访问（LNA）检查约束：真实用户会看到一次
     性授权提示，点允许即放行；无头环境没有提示，等价地用特性开关放行（授权行为已在套件文档记录）。 */
  const { root, gateway, page, launch, win, coding } = await pairedOverlay(t, {
    browserArgs: ['--disable-features=LocalNetworkAccessChecks']
  });
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  const consoleLogs = [];
  page.on('console', message => {
    try {
      const origin = new URL(message.location().url).origin;
      const labels = {
        [VSCODE]: 'workbench',
        [new URL(page.url()).origin]: 'desktop',
        [new URL(gateway.url).origin]: 'host'
      };
      const label = labels[origin];
      if (label) consoleLogs.push(`[${label}] ${message.type()}: ${message.text()}`);
    } catch {
      /* 忽略无来源的 console 消息 */
    }
  });
  const hostRequests = [];
  page.on('request', request => {
    if (request.url().includes('overlay-host')) hostRequests.push(`request: ${request.url()}`);
  });
  page.on('requestfailed', request => {
    if (request.url().includes('overlay-host'))
      hostRequests.push(`failed: ${request.url()} :: ${request.failure()?.errorText}`);
  });
  page.on('response', response => {
    if (response.url().includes('overlay-host')) hostRequests.push(`response ${response.status()}: ${response.url()}`);
  });

  await coding.getByRole('checkbox', { name: 'Live updates' }).check();
  await writeFile(join(root, 'edit.txt'), 'remote draft');
  const row = coding.locator('[data-overlay-path="edit.txt"]');
  await expect(row).toContainText('Modified', { timeout: 20_000 });

  await launch('GitHub Desktop');
  await win('github').getByRole('button', { name: 'Open in Aiao Code' }).click();

  let workbench;
  await expect
    .poll(() => (workbench = page.frames().find(item => item.url().startsWith(`${VSCODE}/`))) ?? null, {
      timeout: 60_000,
      message: 'Aiao Code 工作台框架没有出现'
    })
    .not.toBeNull();

  let hostFrame;
  await expect
    .poll(() => (hostFrame = workbench.childFrames().find(item => item.url().startsWith(gateway.url))) ?? null, {
      timeout: 30_000,
      message: '网关宿主页 iframe 没有出现'
    })
    .not.toBeNull()
    .catch(async error => {
      console.error('工作台 console 摘录:\n' + consoleLogs.slice(-40).join('\n'));
      console.error('宿主页请求轨迹:\n' + hostRequests.join('\n'));
      console.error(
        '工作台子框架: ' +
          workbench
            .childFrames()
            .map(item => item.url())
            .join(' | ')
      );
      throw error;
    });
  assert.ok(hostFrame);

  const tree = workbench.locator('[data-tree-path="edit.txt"]');
  try {
    await expect(tree).toBeVisible({ timeout: 30_000 });
    await tree.click();
    /* 注入的 edit.txt 在第二个编辑器组打开，原 README 编辑器仍在：按内容定位。 */
    await expect(workbench.locator('.cm-content').filter({ hasText: 'remote draft' })).toBeVisible({ timeout: 30_000 });

    /* 远程工作树新改动经宿主页 watch 增量递送，不用重开窗口。 */
    await writeFile(join(root, 'edit.txt'), 'remote draft v2');
    await expect(workbench.locator('.cm-content').filter({ hasText: 'remote draft v2' })).toBeVisible({
      timeout: 20_000
    });
    await expect(row).toContainText('Modified');
  } catch (error) {
    console.error('工作台 console 摘录:\n' + consoleLogs.slice(-40).join('\n'));
    console.error('工作台树快照:\n' + (await workbench.locator('body').ariaSnapshot()).slice(0, 3000));
    throw error;
  }
});

test('US-214 AC#10：超过 512 KiB 的远程文件拒收并提示原因，不静默截断', async t => {
  const { root, gateway, page, launch, win, coding } = await pairedOverlay(t, {
    browserArgs: ['--disable-features=LocalNetworkAccessChecks']
  });
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  const consoleLogs = [];
  page.on('console', message => {
    try {
      const origin = new URL(message.location().url).origin;
      const labels = {
        [VSCODE]: 'workbench',
        [new URL(page.url()).origin]: 'desktop',
        [new URL(gateway.url).origin]: 'host'
      };
      const label = labels[origin];
      if (label) consoleLogs.push(`[${label}] ${message.type()}: ${message.text()}`);
    } catch {
      /* 忽略无来源的 console 消息 */
    }
  });

  await coding.getByRole('checkbox', { name: 'Live updates' }).check();
  await writeFile(join(root, 'big.bin'), 'x'.repeat(512 * 1024 + 1));
  /* 桌面侧：行仍在，带原因提示，不提供预览。 */
  const row = coding.locator('[data-overlay-path="big.bin"]');
  await expect(row).toContainText('This file exceeds the 512 KiB overlay limit.', { timeout: 20_000 });

  await launch('GitHub Desktop');
  await win('github').getByRole('button', { name: 'Open in Aiao Code' }).click();
  let workbench;
  await expect
    .poll(() => (workbench = page.frames().find(item => item.url().startsWith(`${VSCODE}/`))) ?? null, {
      timeout: 60_000,
      message: 'Aiao Code 工作台框架没有出现'
    })
    .not.toBeNull();

  try {
    /* 工作台侧：文件不进树，问题面板说明原因。 */
    await expect(workbench.locator('[data-log="problems"] .wb-panel-content')).toContainText('512 KiB', {
      timeout: 30_000
    });
    await expect(workbench.locator('[data-tree-path="big.bin"]')).toHaveCount(0);
    await expect(workbench.locator('.cm-content').filter({ hasText: /^x{100,}$/u })).toHaveCount(0);
  } catch (error) {
    console.error('工作台 console 摘录:\n' + consoleLogs.slice(-40).join('\n'));
    console.error('工作台树快照:\n' + (await workbench.locator('body').ariaSnapshot()).slice(0, 3000));
    throw error;
  }
});

test('US-214 AC#6：两端各改同一文件进入冲突态，裁决界面保留双方，裁决只改变本地注入结果', async t => {
  const { root, page, launch, win, coding } = await pairedOverlay(t, {
    browserArgs: ['--disable-features=LocalNetworkAccessChecks']
  });
  await page.route(`${VSCODE}/**`, serveLocalVscode);
  await coding.getByRole('checkbox', { name: 'Live updates' }).check();
  await writeFile(join(root, 'edit.txt'), 'remote draft');
  const row = coding.locator('[data-overlay-path="edit.txt"]');
  await expect(row).toContainText('Modified', { timeout: 20_000 });

  await launch('GitHub Desktop');
  await win('github').getByRole('button', { name: 'Open in Aiao Code' }).click();
  let workbench;
  await expect
    .poll(() => (workbench = page.frames().find(item => item.url().startsWith(`${VSCODE}/`))) ?? null, {
      timeout: 60_000,
      message: 'Aiao Code 工作台框架没有出现'
    })
    .not.toBeNull();

  try {
    const tree = workbench.locator('[data-tree-path="edit.txt"]');
    await expect(tree).toBeVisible({ timeout: 30_000 });
    await tree.click();
    await expect(workbench.locator('.cm-content').filter({ hasText: 'remote draft' })).toBeVisible({
      timeout: 30_000
    });

    /* 本地编辑同路径（未保存缓冲也算本地改动），模拟同一文件两端各改。 */
    await workbench.locator('.cm-content').filter({ hasText: 'remote draft' }).click();
    await page.keyboard.press('Meta+a');
    await page.keyboard.type('local draft');

    /* 远程端再改：watch 增量到达后进入冲突态，不静默覆盖本地缓冲。 */
    await writeFile(join(root, 'edit.txt'), 'remote draft v2');
    const conflicts = workbench.locator('[data-action="remote-conflicts"]');
    await expect(conflicts).toBeVisible({ timeout: 30_000 });
    await expect(conflicts).toHaveText('远程冲突 (1)');
    await expect(workbench.locator('.cm-content').filter({ hasText: 'local draft' })).toBeVisible();

    /* 裁决界面同时展示双方内容，采纳远程后本地缓冲换成远程版本。 */
    await conflicts.click();
    const dialog = workbench.getByRole('dialog');
    await expect(dialog).toContainText('裁决远程文件冲突');
    await expect(dialog.getByLabel('本地版本')).toHaveText('local draft');
    /* 远程候选经宿主页以字节传递，对话框按字节显示；内容在采纳后由编辑器读出。 */
    await expect(dialog.getByLabel('远程版本')).toHaveText('二进制文件 (15 B)');
    await dialog.getByRole('button', { name: '采用远程版本' }).click();
    await expect(workbench.locator('.cm-content').filter({ hasText: 'remote draft v2' })).toBeVisible({
      timeout: 30_000
    });
    await expect(conflicts).toBeHidden();
  } catch (error) {
    console.error('工作台树快照:\n' + (await workbench.locator('body').ariaSnapshot()).slice(0, 3000));
    throw error;
  }
});
