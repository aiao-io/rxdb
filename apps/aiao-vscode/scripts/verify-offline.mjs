import assert from 'node:assert/strict';
import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright';

const root = resolve(import.meta.dirname, '..');
const servedDirectory = join(root, 'dist/browser');
const reportDirectory = resolve(root, process.env['AIAO_VSCODE_OFFLINE_REPORT_DIR'] ?? 'benchmarks');
const workbenchUrl = '/?workbench-verify=1';
const mime = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.woff2': 'font/woff2',
  '.wasm': 'application/wasm'
};
const walk = async directory =>
  (
    await Promise.all(
      (await readdir(directory, { withFileTypes: true })).map(entry =>
        entry.isDirectory() ? walk(join(directory, entry.name)) : [join(directory, entry.name)]
      )
    )
  ).flat();
const manifest = JSON.parse(await readFile(join(servedDirectory, 'ngsw.json'), 'utf8'));
const prefetch = manifest.assetGroups.filter(group => group.installMode === 'prefetch').flatMap(group => group.urls);
const startupAssets =
  /^\/(?:index\.html|favicon\.ico|manifest\.webmanifest|icons\/[^/]+|(?:main|styles|worker)-[^/]+\.(?:js|css)|sqlite-wasm\/wa-sqlite\.wasm|browser-workbench-assets\/(?:styles\/[^/]+\.css|fonts\/codicon\.ttf))$/;
assert.deepEqual(
  prefetch.filter(url => !startupAssets.test(url)),
  [],
  '预缓存只能包含明确的启动资源'
);

const files = new Map((await walk(servedDirectory)).map(path => [path.slice(servedDirectory.length + 1), path]));
const server = createServer(async (request, response) => {
  try {
    const pathname = decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
    const target = files.get(pathname === '/' ? 'index.html' : pathname.slice(1));
    if (!target) {
      response.writeHead(404).end();
      return;
    }
    response.setHeader('Cache-Control', 'no-cache');
    response.setHeader('Content-Type', mime[extname(target)] ?? 'application/octet-stream');
    response.setHeader('Access-Control-Allow-Origin', '*');
    response.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
    response.setHeader('Cross-Origin-Embedder-Policy', 'require-corp');
    response.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    response.end(await readFile(target));
  } catch {
    response.writeHead(404).end();
  }
});
await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
const address = server.address();
assert(address && typeof address === 'object');
const browser = await chromium.launch();
const context = await browser.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await context.newPage();
const errors = [];
const requests = new Set();
context.on('request', request => requests.add(new URL(request.url()).pathname));
page.on('pageerror', error => errors.push(error.message));
page.on('console', message => {
  if (message.type() === 'error') console.error('Browser:', message.text());
});
page.on('requestfailed', request => console.error('Request failed:', request.url(), request.failure()?.errorText));

async function waitForCache(urls) {
  const deadline = Date.now() + 60000;
  let missing = urls;
  while (missing.length) {
    assert(Date.now() < deadline, `离线缓存缺少 ${missing.join(', ')}`);
    missing = await page.evaluate(async paths => {
      const matches = await Promise.all(paths.map(url => caches.match(url)));
      return paths.filter((_, index) => !matches[index]);
    }, missing);
    if (missing.length) await new Promise(resolve => setTimeout(resolve, 50));
  }
}

try {
  await mkdir(reportDirectory, { recursive: true });
  const traversal = await fetch(`http://127.0.0.1:${address.port}/%2e%2e%2fpackage.json`);
  assert.equal(traversal.status, 404);
  await page.goto(`http://127.0.0.1:${address.port}${workbenchUrl}`);
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null, null, { timeout: 90000 });
  const staticChunks = await page.evaluate(() =>
    performance
      .getEntriesByType('resource')
      .map(entry => new URL(entry.name).pathname)
      .filter(path => /^\/chunk-[^/]+\.js$/.test(path))
  );
  await waitForCache(prefetch.concat(staticChunks));
  const coldRequests = [...requests];
  assert.deepEqual(
    coldRequests.filter(url =>
      /\/(?:monaco\/|extensions\/|extension-host\/|runtime\/|compiler-worker\.js|esbuild\.wasm)/.test(url)
    ),
    []
  );
  assert.equal(
    await page.evaluate(async () => !!(await caches.match('/browser-workbench-assets/monaco/editor.js'))),
    false
  );
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: '初始化 Demo 项目', exact: true }).waitFor({ timeout: 30000 });
  await context.setOffline(false);
  const ids = {};
  for (const template of ['vanilla', 'react', 'vue', 'angular']) {
    console.log('Template:', template);
    await page.getByRole('button', { name: '应用程序菜单', exact: true }).click();
    await page.getByRole('menuitem', { name: '新建项目', exact: true }).click();
    await page.getByRole('textbox', { name: '项目名称', exact: true }).fill(`离线 ${template}`);
    await page.getByRole('dialog').locator(`input[name="template"][value="${template}"]`).check();
    await page.getByRole('dialog').getByRole('button', { name: '创建项目', exact: true }).click();
    await page.waitForFunction(
      template =>
        JSON.parse(window.workbench.session.state.files['workbench.project.json'] ?? '{}').template === template,
      template
    );
    await page.waitForFunction(() => !document.querySelector('[data-action=rerun-preview]').disabled);
    await page.getByRole('button', { name: '重新运行预览', exact: true }).click();
    const frame = page.frameLocator('iframe[title="项目隔离预览"]');
    await frame.getByRole('button').click({ timeout: 60000 });
    await frame.getByRole('button').filter({ hasText: /1/ }).waitFor();
    ids[template] = await page.locator('[data-action="workspace"]').getAttribute('data-project-id');
  }
  await page.screenshot({ path: join(reportDirectory, 'browser-workbench-ui.png'), fullPage: true });
  await context.setOffline(true);
  await page.reload();
  await page.waitForFunction(() => window.ready === true, null, { timeout: 60000 });
  for (const template of ['vanilla', 'react', 'vue', 'angular']) {
    await page.getByRole('button', { name: '工作区', exact: true }).click();
    await page.locator(`[data-menu-id="project:${ids[template]}"]`).click();
    await page.waitForFunction(id => window.workbench.session.state.projectId === id, ids[template]);
    await page.getByRole('button', { name: '重新运行预览', exact: true }).click();
    const frame = page.frameLocator('iframe[title="项目隔离预览"]');
    await frame.getByRole('button').click({ timeout: 60000 });
    await frame.getByRole('button').filter({ hasText: /1/ }).waitFor();
  }
  await context.setOffline(false);
  const manifestRequest = page.waitForRequest(request => new URL(request.url()).pathname === '/ngsw.json');
  await page.reload();
  await manifestRequest;
  await page.evaluate(() => window.dispatchEvent(new Event('appinstalled')));
  await waitForCache(['/browser-workbench-assets/monaco/typescript.js']);
  assert.equal(
    await page.evaluate(async () => !!(await caches.match('/browser-workbench-assets/extension-host/host.js'))),
    false
  );
  assert.equal(errors.length, 0, errors.join('\n'));
  const report = {
    browser: browser.version(),
    templates: Object.keys(ids),
    startupRequestCount: coldRequests.length,
    installSignalWarmedMonaco: true,
    offlineReload: true,
    consoleErrors: errors
  };
  await writeFile(join(reportDirectory, 'browser-workbench-offline.json'), JSON.stringify(report, null, 2));
  console.log('Offline reload and all four project previews passed');
} catch (cause) {
  console.error(
    await page
      .locator('.wb-panel-content')
      .innerText()
      .catch(() => '')
  );
  console.error(
    await page
      .locator('.wb-status')
      .innerText()
      .catch(() => '')
  );
  await page.screenshot({ path: join(reportDirectory, 'browser-workbench-failure.png'), fullPage: true });
  throw cause;
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
}
