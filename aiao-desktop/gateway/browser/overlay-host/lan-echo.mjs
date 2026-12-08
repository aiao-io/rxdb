import { existsSync, statSync } from 'node:fs';
import { extname, join, normalize, resolve } from 'node:path';
import { createInterface } from 'node:readline';
import { chromium, expect } from 'playwright/test';
import { outputRoot } from '../../../apps/e2e/src/desktop-server.mjs';
import { desktopHeaders } from '../../../apps/e2e/src/fixtures/artifact-server.mjs';
import { createHelpers } from '../../../apps/e2e/src/harness/helpers.mjs';
import { sampleGatewayClock } from '../../test-support/clock-calibration.mjs';
import { overBudget, pinHash, subscribeEvents } from '../lan-support.mjs';
import { EDITOR_SEND_EVENT, measureLanEditor } from './lan-editor.mjs';

/**
 * A 机跨机回显验收（US-214 AC#9 / AC#10，--measure-editor 另采样 US-413）：桌面登记 B 机网关目标，打开
 * https://vscode.aiao.io 工作台，验证远程未提交改动出现在文件树与编辑器，
 * 以及超 512 KiB 文件拒收并提示原因。
 *
 * 桌面在本机以生产来源 https://desktop.aiao.io 顶替（路由拦截 + 生产响应头）：
 * 工作台握手只信任该来源的宿主，且 TLS 网关要求 https 桌面来源——两条约束在生产拓扑下同时成立。
 *
 * 环境变量：
 *   LAN_GATEWAY_URL  B 机网关 https 地址（必填；B 机跑 lan-instrument.mjs）
 *   LAN_TS_URL       B 机编辑驱动端点（必填，/edit）
 *   LAN_CERT         B 机证书路径（必填，按 SPKI 钉扎）
 *   LAN_PAIR_CODE    B 机配对码（可留空，脚本从 stdin 索取）
 *   LAN_VSCODE_DIST  可选：本地 aiao-vscode 构建产物目录。设置时用它顶替
 *                    vscode.aiao.io（线上尚未发布回显代码时用）；不设则用真实线上。
 */

const env = name => {
  const value = process.env[name];
  if (!value) throw new Error(`Missing ${name}`);
  return value;
};

const VSCODE = 'https://vscode.aiao.io';
const DESKTOP = 'https://desktop.aiao.io';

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

/** 桌面正式构建顶替 desktop.aiao.io；响应头与 artifact server / 生产 _headers 一致（跨源隔离 + 防嵌入）。 */
function serveDesktopDist(route) {
  const request = route.request();
  const pathname = decodeURIComponent(new URL(request.url()).pathname);
  const candidate = normalize(join(outputRoot, pathname.endsWith('/') ? `${pathname}index.html` : pathname));
  const found = candidate.startsWith(`${outputRoot}/`) && existsSync(candidate) && statSync(candidate).isFile();
  if (!found && request.resourceType() !== 'document') return route.fulfill({ status: 404 });
  const file = found ? candidate : join(outputRoot, 'index.html');
  return route.fulfill({
    path: file,
    headers: {
      'Content-Type': MIME[extname(file)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      ...desktopHeaders
    }
  });
}

/** 本地构建产物顶替 vscode.aiao.io；响应头与 Pages 的 _headers 一致（跨源隔离 + CORP）。 */
function serveLocalVscode(vscodeDist, route) {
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

async function edit(tsUrl, text, path) {
  const response = await fetch(`${tsUrl.replace(/\/events$/u, '')}/edit`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(path ? { text, path } : { text })
  });
  const outcome = await response.json();
  if (!response.ok || !outcome.written) throw new Error(`/edit failed: ${outcome.error ?? response.status}`);
}

function decodeKind(payload) {
  if (typeof payload !== 'string') return;
  try {
    const frame = JSON.parse(payload);
    return frame.error ? undefined : frame.kind;
  } catch {
    return undefined;
  }
}

async function verifyTicketRenewal(renewal, tsUrl, workbench) {
  const before = { ...renewal };
  if (!before.issued || !before.connected) throw new Error('Missing initial host connection');
  await expect.poll(() => renewal.issued, { timeout: 55_000 }).toBeGreaterThan(before.issued);
  const text = 'remote draft after ticket renewal';
  await edit(tsUrl, text);
  await expect(workbench.locator('.cm-content').filter({ hasText: text })).toBeVisible({ timeout: 15_000 });
  console.log(JSON.stringify({ measurement: 'lan-workbench-ticket-renewal', before, after: renewal }));
  if (renewal.connected !== before.connected)
    throw new Error('Live workspace reconnected while renewing an unused host ticket');
}

function main() {
  let browser;
  let terminal;
  let events;
  const netFails = [];
  const consoleErrors = [];
  return Promise.resolve()
    .then(async () => {
      const gatewayUrl = env('LAN_GATEWAY_URL');
      const tsUrl = env('LAN_TS_URL');
      if (process.argv.includes('--measure-editor')) {
        events = subscribeEvents(tsUrl, [EDITOR_SEND_EVENT]);
        await events.ready;
      }
      /* 桌面以生产来源顶替（见文件头注释）：https 满足 TLS 网关的来源要求，
         desktop.aiao.io 在工作台受信宿主名单里。 */
      const gatewayHash = pinHash(env('LAN_CERT'));
      browser = await chromium.launch({
        args: [
          '--disable-gpu',
          /* 该浏览器单独关闭 LNA 检查，只验回显，不代表真实授权流程。 */
          '--disable-features=LocalNetworkAccessChecks',
          `--ignore-certificate-errors-spki-list=${gatewayHash}`
        ]
      });
      const page = await browser.newPage({ locale: 'en-US', serviceWorkers: 'block' });
      const hostRequests = [];
      const renewal = process.argv.includes('--verify-ticket-renewal') ? { issued: 0, connected: 0 } : undefined;
      page.on('request', request => {
        const url = request.url();
        if (url.includes('overlay-host')) hostRequests.push(`request: ${url}`);
        if (url.startsWith(`${VSCODE}/`) && request.resourceType() === 'document')
          hostRequests.push(`vscode-doc: ${url}`);
      });
      page.on('response', response => {
        if (response.url().includes('overlay-host'))
          hostRequests.push(`response ${response.status()}: ${response.url()}`);
      });
      page.on('requestfailed', request => {
        if (netFails.length < 50) netFails.push(`${request.url()} :: ${request.failure()?.errorText ?? 'unknown'}`);
        if (request.url().includes('overlay-host'))
          hostRequests.push(`failed: ${request.url()} :: ${request.failure()?.errorText}`);
      });
      page.on('websocket', socket => {
        if (netFails.length < 50) netFails.push(`WS ${socket.url()}`);
        if (!renewal || socket.url() !== gatewayUrl.replace(/^http/u, 'ws') + '/chat') return;
        socket.on('framesent', ({ payload }) => {
          if (decodeKind(payload) === 'auth_host') renewal.connected++;
        });
        socket.on('framereceived', ({ payload }) => {
          if (decodeKind(payload) === 'host_ticket') renewal.issued++;
        });
      });
      page.on('console', message => {
        if ((message.type() === 'error' || message.type() === 'warning') && consoleErrors.length < 50)
          consoleErrors.push(message.text());
      });
      /* Playwright 路由按注册逆序匹配：过滤器先注册，desktop/vscode 的顶替路由后注册才能拿到请求。 */
      await page.route('**/*', route => {
        const { origin } = new URL(route.request().url());
        if ([DESKTOP, gatewayUrl, VSCODE].includes(origin)) return route.continue();
        return route.abort();
      });
      await page.route(`${DESKTOP}/**`, serveDesktopDist);
      const vscodeDist = process.env.LAN_VSCODE_DIST;
      if (vscodeDist) {
        const dist = resolve(vscodeDist);
        await page.route(`${VSCODE}/**`, route => serveLocalVscode(dist, route));
      }
      const { win, launch } = createHelpers(page);
      await page.goto(`${DESKTOP}/?boot=0`);
      await win('finder').waitFor();

      let codes = process.env.LAN_PAIR_CODE ?? '';
      terminal = createInterface({ input: process.stdin, output: process.stdout, terminal: false });
      const nextCode = async purpose => {
        const match = /\S+/u.exec(codes);
        if (match) {
          codes = codes.slice(match.index + match[0].length);
          return match[0];
        }
        process.stdout.write(`B 机回车生成配对码并粘贴（${purpose}）: `);
        for await (const line of terminal) {
          const code = line.trim();
          if (code) return code;
        }
        throw new Error('No pairing code provided');
      };

      /* 本地配对仓库：与远程工作树同一 GitHub origin。先建仓库再配对：编码窗口的
         Live updates 需要已登记的本地配对仓库（顺序与 paired-overlay 一致）。 */
      await launch('GitHub Desktop');
      const app = win('github');
      await app.locator('[data-github-repository-menu]').click();
      const menu = app.locator('[data-github-repository-menu-popup]');
      await menu.getByRole('button', { name: 'Add', exact: true }).click();
      await menu.getByRole('menuitem', { name: 'Create New Repository…' }).click();
      await app.locator('[data-github-new-repository]').fill('Overlay LAN');
      await app.locator('[data-github-create]').click();
      await expect(app.locator('[data-github-repository-name]')).toHaveText('Overlay LAN');
      await expect(app.locator('[data-github-sync-action]')).toBeEnabled();
      await page.getByRole('menuitem', { name: 'Repository', exact: true }).click();
      await page.getByRole('menuitem', { name: 'Repository Settings…', exact: true }).click();
      const origin = app.getByRole('textbox', { name: 'Primary Remote Repository (origin) URL' });
      await origin.fill('https://github.com/example/notebook.git');
      await origin.press('Enter');
      await expect(origin).toHaveCount(0);

      await launch('Settings');
      const settings = win('settings');
      await settings.locator('[data-sec="network"]').click();
      const pane = settings.getByRole('region', { name: 'Remote targets' });
      await pane.getByLabel('Target name').fill('LAN node');
      await pane.getByLabel('Operating system').fill('Linux');
      await pane.getByLabel('Gateway address').fill(gatewayUrl);
      await pane.getByRole('checkbox', { name: 'Coding', exact: true }).check();
      await pane.locator('input[value="overlay"]').check();
      await pane.getByLabel('I authorize this target and the selected capabilities').check();
      await pane.getByRole('button', { name: 'Register target' }).click();
      const row = pane.locator('[data-target-id]');
      await expect(row).toContainText('Disconnected');
      await row.getByLabel('Pairing code').fill(await nextCode('目标登记配对'));
      const exchange = page.waitForResponse(
        response => response.url() === `${gatewayUrl}/pair` && response.request().method() === 'POST'
      );
      await row.getByRole('button', { name: 'Connect', exact: true }).click();
      const paired = await exchange;
      if (!paired.ok()) throw new Error(`Pairing failed: ${paired.status()}`);
      const { token } = await paired.json();
      await expect(row).toContainText('Connected');

      /* 远程工作树先产生未提交改动：B 机捕获心跳看到后，桌面编码窗口出现该行。 */
      await edit(tsUrl, 'remote draft');
      await launch('cladue');
      const coding = win('coding');
      try {
        await expect(coding.getByRole('status')).toHaveText('Connected', { timeout: 30_000 });
        await coding.getByRole('button', { name: 'Workspace', exact: true }).click();
        /* 先让会话加载远程仓库身份，本地配对仓库匹配上后 Live updates 复选框才渲染。 */
        await coding.getByRole('button', { name: 'Check repository pairing' }).click();
        await expect(
          coding.getByRole('complementary', { name: 'Workspace', exact: true }).getByRole('listitem')
        ).toContainText('Overlay LAN');
        await coding.getByRole('checkbox', { name: 'Live updates' }).check();
      } catch (error) {
        console.error('编码窗口快照:\n' + (await coding.ariaSnapshot()).slice(0, 4000));
        throw error;
      }
      await expect(coding.locator('[data-overlay-path="edit.txt"]')).toContainText('Modified', { timeout: 30_000 });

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
        console.log(JSON.stringify({ measurement: 'lan-workbench-echo', edit: 'remote draft', visible: true }));
        if (renewal) await verifyTicketRenewal(renewal, tsUrl, workbench);
        if (events) {
          const result = await measureLanEditor({
            frame: workbench,
            events,
            sampleClock: () => sampleGatewayClock(page, gatewayUrl, token),
            edit: text => edit(tsUrl, text)
          });
          console.log(JSON.stringify({ measurement: 'lan-workbench-editor', browser: browser.version(), ...result }));
          if (overBudget(result.p95Ms, result.thresholdMs)) process.exitCode = 1;
        }

        /* AC#10：超 512 KiB 的文件拒收并提示原因。 */
        await edit(tsUrl, 'x'.repeat(512 * 1024 + 1), 'big.bin');
        await expect(coding.locator('[data-overlay-path="big.bin"]')).toContainText(
          'This file exceeds the 512 KiB overlay limit.',
          { timeout: 30_000 }
        );
        await expect(workbench.locator('[data-log="problems"] .wb-panel-content')).toContainText('512 KiB', {
          timeout: 30_000
        });
        await expect(workbench.locator('[data-tree-path="big.bin"]')).toHaveCount(0);
        await expect(workbench.locator('.cm-content').filter({ hasText: /^x{100,}$/u })).toHaveCount(0);
        console.log(JSON.stringify({ measurement: 'lan-workbench-oversize-rejected', reasonShown: true }));
      } catch (error) {
        console.error('工作台树快照:\n' + (await workbench.locator('body').ariaSnapshot()).slice(0, 3000));
        console.error('宿主页请求记录:\n' + (hostRequests.join('\n') || '(无)'));
        console.error(
          '页面框架:\n' +
            page
              .frames()
              .map(frame => frame.url())
              .join('\n')
        );
        throw error;
      }
    })
    .catch(error => {
      console.error(error instanceof Error ? error.message : error);
      if (netFails.length) console.error('网络失败:\n' + netFails.join('\n'));
      if (consoleErrors.length) console.error('页面错误:\n' + consoleErrors.join('\n'));
      process.exitCode = 1;
    })
    .finally(async () => {
      await browser?.close().catch(() => undefined);
      terminal?.close();
      events?.close();
    });
}

main();
