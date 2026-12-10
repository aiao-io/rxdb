/**
 * Aiao Code 的线上验收（ADESK-US-203）：本地托管桌面的正式构建，从 Dock 打开集成应用 Aiao Code，
 * 对真实的 https://vscode.aiao.io/ 验证就绪、跨源隔离、新建项目与终端、最小化还原与关闭重开；以及透明窗口
 * （ADESK-US-204）：桌面收起自己的标题栏，Aiao Code 自绘红黄绿与可拖动的标题栏。要外网，不进 CI。
 *
 * 通过的条件（`harness/aiao-code-report.mjs`）：9 项检查全真，应用没有页面错误，也没有控制台错误。桌面自己来源的控制台错误
 * （含资源加载失败）记进 `desktopErrors`，由检查项 `noDesktopErrors` 判定；其余来源的记进 `appConsoleErrors`，非空即失败。
 * 脚本连的是真实网络：非桌面来源的资源因网络波动加载失败也会让验收失败，看报告里的来源地址，确认是网络问题后重跑。
 *
 *   --desktop-url=<地址>  不起本地服务器，直接验收已发布的桌面（例如 https://aiao-desktop.pages.dev），
 *                         即桌面与 Aiao Code 都是线上版本的真实组合；发布后用它做浏览器级验收。
 *   --vscode-dist=<目录>  vscode.aiao.io 的请求改由本地构建产物应答（Aiao Code 发布前验证），响应头照
 *                         apps/aiao-vscode/public/_headers 补齐；这时屏蔽 Service Worker，免得它缓存本地产物。
 *   --expected-index-sha256=<摘要>  要求浏览器收到的桌面入口与指定发布产物逐字节相同。
 *   --output=<文件>       保存带环境、产物摘要与页面错误的 JSON 报告。
 *   --headed              显示浏览器窗口。
 *   --screenshot=<文件>   终端跑通后截一张整页图。
 */
import { execFileSync } from 'node:child_process';
import { existsSync, statSync, writeFileSync } from 'node:fs';
import { arch, cpus, platform, release } from 'node:os';
import { extname, join, normalize, resolve } from 'node:path';
import { chromium } from 'playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { startDesktopServer } from './desktop-server.mjs';
import { failureReasons, isPassed, recordConsoleError } from './harness/aiao-code-report.mjs';
import { expectedIndexDigest, observeEntrypoint } from './harness/desktop-entrypoint.mjs';

const VSCODE = 'https://vscode.aiao.io';
const expect = playwrightExpect.configure({ timeout: 30_000 });
const argument = name => process.argv.find(value => value.startsWith(`--${name}=`))?.slice(name.length + 3);
const vscodeDist = argument('vscode-dist') ? resolve(process.cwd(), argument('vscode-dist')) : undefined;
const desktopUrl = argument('desktop-url');
const expected = expectedIndexDigest(argument('expected-index-sha256'));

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
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2'
};

/** 本地构建产物顶替 vscode.aiao.io：找不到的导航回退到 index.html，与 Pages 的单页应用行为一致。 */
function serveLocalVscode(route) {
  const request = route.request();
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url()).pathname);
  } catch {
    return route.fulfill({ status: 400 });
  }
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

const report = {
  format: 'aiao-desktop.verify-aiao-code',
  version: 1,
  measuredAt: new Date().toISOString(),
  source: {
    sha: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(),
    changes: execFileSync('git', ['status', '--short', '--', ':(top)aiao-desktop'], { encoding: 'utf8' }).trim()
  },
  environment: {
    os: platform(),
    release: release(),
    arch: arch(),
    cpu: cpus()[0].model,
    node: process.version,
    headless: !process.argv.includes('--headed')
  },
  target: vscodeDist ? `local:${vscodeDist}` : VSCODE,
  desktop: desktopUrl ?? 'local build',
  expectedIndexSha256: expected ?? null,
  checks: {},
  timings: {},
  desktopErrors: [],
  appConsoleErrors: [],
  appPageErrors: []
};
let desktop;
let browser;
let page;
try {
  desktop = desktopUrl ? { origin: new URL(desktopUrl).origin, close: () => undefined } : await startDesktopServer();
  browser = await chromium.launch({ headless: !process.argv.includes('--headed') });
  report.environment.browser = browser.version();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    serviceWorkers: vscodeDist ? 'block' : 'allow'
  });
  if (vscodeDist) await context.route(`${VSCODE}/**`, serveLocalVscode);
  page = await context.newPage();
  page.on('pageerror', error => {
    const fromApp = [...(error.stack ?? '').matchAll(/https?:\/\/[^\s)]+/g)].some(
      match => new URL(match[0]).origin === VSCODE
    );
    (fromApp ? report.appPageErrors : report.desktopErrors).push(error.message);
  });
  page.on('console', message => {
    if (message.type() !== 'error') return;
    recordConsoleError(report, { text: message.text(), url: message.location().url }, desktop.origin);
  });

  const vscodeWin = page.locator('.win[data-app="vscode"]:not(.closing)');
  const appFrame = () => page.frames().find(frame => frame.url().startsWith(`${VSCODE}/`));
  /** 等桌面窗口进入就绪（应用向桌面报告），返回耗时毫秒；窗口显示失败时带上窗口里的原因抛错。 */
  const openedWithin = async open => {
    const started = Date.now();
    await open();
    const settled = vscodeWin.locator('.webapp[data-webapp-state="ready"], .webapp[data-webapp-state="failed"]');
    await settled.waitFor({ state: 'attached', timeout: 90_000 });
    if ((await vscodeWin.locator('.webapp').getAttribute('data-webapp-state')) === 'failed')
      throw new Error(`Aiao Code 打开失败：${await vscodeWin.locator('[data-webapp-reason]').textContent()}`);
    return Date.now() - started;
  };
  const workbench = frame => frame.getByRole('region', { name: '浏览器开发工作台', exact: true });

  const entry = await page.goto(`${desktop.origin}/?boot=0`);
  const observed = await observeEntrypoint(page, desktop.origin, entry, expected);
  report.artifact = { entryUrl: entry.url(), ...observed };
  if (observed.problems.length) throw new Error(observed.problems.join(' '));
  await page.locator('.win[data-app="finder"]').waitFor();

  /* #1 从 Dock 打开，工作台出现并报告就绪。 */
  report.timings.firstReadyMs = await openedWithin(() => page.locator('#dock .di[data-app="vscode"]').click());
  const frame = appFrame();
  const root = workbench(frame);
  await expect(root).toBeVisible({ timeout: 60_000 });
  report.checks.workbenchReady = true;

  /* #2 应用里处于跨源隔离。 */
  report.checks.crossOriginIsolated = (await frame.evaluate(() => crossOriginIsolated)) === true;

  /* #3 新建 vanilla 项目，打开终端执行命令。 */
  const project = `Desktop check ${Date.now()}`;
  await root.getByRole('button', { name: '应用程序菜单', exact: true }).click();
  await root.getByRole('menuitem', { name: '新建项目', exact: true }).click();
  await frame.getByRole('textbox', { name: '项目名称', exact: true }).fill(project);
  await frame.getByRole('dialog').locator('input[name="template"][value="vanilla"]').check();
  await frame.getByRole('dialog').getByRole('button', { name: '创建项目', exact: true }).click();
  await expect(root.locator('[data-slot="workspace-label"]')).toHaveText(project);
  const terminal = root.locator('[data-log="terminal"]');
  const screen = terminal.locator('.xterm-rows:visible');
  const started = Date.now();
  await root.locator('.wb-title-actions [data-action="terminal"]').click();
  await expect(terminal.locator('[data-terminal-status]')).toHaveText('运行中', { timeout: 120_000 });
  report.timings.terminalRunningMs = Date.now() - started;
  await terminal.getByRole('textbox', { name: '终端输入', exact: true }).filter({ visible: true }).focus();
  await page.keyboard.type('echo AIAO_DESKTOP_OK');
  await page.keyboard.press('Enter');
  const printed = () =>
    expect
      .poll(async () =>
        (await screen.locator(':scope > div').allTextContents()).some(line => line.trim() === 'AIAO_DESKTOP_OK')
      )
      .toBe(true);
  await printed();
  report.checks.terminalRuns = true;
  if (argument('screenshot')) await page.screenshot({ path: resolve(process.cwd(), argument('screenshot')) });

  /* #7 透明窗口：桌面收起自己的标题栏，Aiao Code 的标题栏带红黄绿、是拖动区，桌面盖上同形状的拖动层。 */
  const windowButton = action => root.locator(`.wb-window-controls [data-window-action="${action}"]`);
  report.checks.ownTitleBar =
    (await vscodeWin.locator('.tb').count()) === 0 &&
    (await windowButton('close').isVisible()) &&
    (await root.locator('.wb-title[data-orbit-drag-region]').count()) === 1 &&
    (await vscodeWin.locator('[data-webapp-drag]').count()) > 0;

  /* #8 按住标题栏空白（品牌字样）拖动：窗口跟着走；最后一步放慢，松手不滑行。 */
  const beforeDrag = await vscodeWin.boundingBox();
  const brand = await root.locator('.wb-brand').boundingBox();
  const grab = { x: brand.x + brand.width / 2, y: brand.y + brand.height / 2 };
  await page.mouse.move(grab.x, grab.y);
  await page.mouse.down();
  await page.mouse.move(grab.x + 90, grab.y + 60, { steps: 10 });
  await page.waitForTimeout(200);
  await page.mouse.move(grab.x + 91, grab.y + 60);
  await page.mouse.up();
  await page.waitForTimeout(200);
  const afterDrag = await vscodeWin.boundingBox();
  report.checks.titleBarDragsWindow =
    Math.abs(beforeDrag.x + 91 - afterDrag.x) <= 3 && Math.abs(beforeDrag.y + 60 - afterDrag.y) <= 3;

  /* #9 绿色按钮缩放到铺满，再点还原。 */
  const zoomed = () => vscodeWin.evaluate(node => node.classList.contains('zoomed'));
  await windowButton('maximize').click();
  await page.waitForTimeout(500);
  const maximized = await zoomed();
  await windowButton('maximize').click();
  await page.waitForTimeout(500);
  report.checks.maximizeButtonZooms = maximized && !(await zoomed());

  /* #4 最小化再还原：同一个文档，项目与终端输出还在。 */
  await frame.evaluate(() => Reflect.set(window, '__desktopProbe', 'before-minimize'));
  await windowButton('minimize').click();
  await page.waitForTimeout(800);
  await page.locator('#dock .di[data-app="vscode"]').click();
  await page.waitForTimeout(1_000);
  report.checks.restoreKeepsWorkbench =
    appFrame() === frame &&
    (await frame.evaluate(() => Reflect.get(window, '__desktopProbe'))) === 'before-minimize' &&
    (await root.locator('[data-slot="workspace-label"]').textContent())?.trim() === project &&
    (await printed().then(
      () => true,
      () => false
    ));

  /* #5 关闭再从启动台打开：重新就绪，刚建的项目还在。 */
  await windowButton('close').click();
  await vscodeWin.waitFor({ state: 'detached' });
  report.timings.reopenReadyMs = await openedWithin(async () => {
    await page.locator('#dock .di[data-app="launchpad"]').click();
    await page.locator('#lpad [data-lq]').fill('Aiao Code');
    await page.locator('#lpad [data-lq]').press('Enter');
  });
  const reopened = workbench(appFrame());
  await expect(reopened).toBeVisible({ timeout: 60_000 });
  report.checks.reopenKeepsProject = await expect(reopened)
    .toContainText(project, { timeout: 30_000 })
    .then(
      () => true,
      () => false
    );

  /* #6 桌面页面没有错误。 */
  report.checks.noDesktopErrors = report.desktopErrors.length === 0;
} catch (error) {
  report.error = error instanceof Error ? error.message.split('\n')[0] : String(error);
  await page?.screenshot({ path: '/tmp/aiao-desktop-verify-aiao-code.png' }).catch(() => undefined);
} finally {
  await browser?.close().catch(() => undefined);
  desktop?.close();
}

const passed = isPassed(report);
report.status = passed ? 'passed' : 'failed';
if (argument('output')) writeFileSync(resolve(argument('output')), `${JSON.stringify(report, null, 2)}\n`);
console.log(JSON.stringify(report, null, 2));
if (!passed) {
  for (const reason of failureReasons(report)) console.error(`❌ ${reason}`);
  process.exitCode = 1;
}
