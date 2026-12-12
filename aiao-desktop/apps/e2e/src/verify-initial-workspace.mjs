import assert from 'node:assert/strict';
import { chromium } from 'playwright';

import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { openSqliteShell } from './fixtures/sqlite-shell.mjs';

const archive = '**/initial-workspace/**';
const selectionKey = 'aiao-desktop:data-location';
const pendingKey = 'aiao-desktop:starter-pending';

async function withinContext(browser, origin, run) {
  const context = await browser.newContext({ locale: 'en-US', serviceWorkers: 'block' });
  try {
    await context.route(
      url => url.origin !== origin,
      route => route.abort()
    );
    return await run(context);
  } finally {
    await context.close();
  }
}

async function enter(page, origin) {
  await page.goto(`${origin}/?boot=0`, { waitUntil: 'commit' });
  await page.locator('.win[data-app="finder"] .finder-layout').waitFor();
  await page.locator('#dock .di').first().waitFor();
}

async function loginWhileAssetsPending(browser, origin) {
  await withinContext(browser, origin, async context => {
    const volume = Promise.withResolvers();
    const sqlite = Promise.withResolvers();
    const styles = Promise.withResolvers();
    const wasm = '**/sqlite-wasm/wa-sqlite.wasm';
    const desktopCss = '**/desktop-shell.css';
    await context.route(archive, async route => {
      await volume.promise;
      await route.continue();
    });
    await context.route(wasm, async route => {
      await sqlite.promise;
      await route.continue();
    });
    await context.route(desktopCss, async route => {
      await styles.promise;
      await route.continue();
    });
    const page = await context.newPage();
    const login = page.locator('#lock');
    try {
      await Promise.all([
        page.waitForRequest(archive, { timeout: 10_000 }),
        page.waitForRequest(wasm, { timeout: 10_000 }),
        page.waitForRequest(desktopCss, { timeout: 10_000 }),
        page.goto(`${origin}/`, { waitUntil: 'commit' })
      ]);
      await login.waitFor({ timeout: 6_000 });
      await page.locator('#boot-splash').waitFor({ state: 'detached' });
      assert.equal(await login.getByRole('status').textContent(), 'Click to log in');
      assert.equal(await page.locator('app-desktop-page').count(), 0);
      await login.getByRole('button', { name: 'Log in as Steve Jobs' }).press('Enter');
      await login.getByText('Preparing your desktop…', { exact: true }).waitFor();
      assert(await login.isVisible());
      volume.resolve();
      styles.resolve();
      await page.locator('app-dock').waitFor({ state: 'attached' });
      assert.equal(await page.locator('app-root').getAttribute('inert'), '');
      sqlite.resolve();
      await login.waitFor({ state: 'hidden' });
      await page.locator('.win[data-app="finder"] .finder-layout').waitFor();
      assert.equal(await page.locator('app-root').getAttribute('inert'), null);
    } finally {
      volume.resolve();
      sqlite.resolve();
      styles.resolve();
    }
  });
}

function state(page) {
  return page.evaluate(
    async ({ selectionKey, pendingKey }) => {
      const parse = key => JSON.parse(localStorage.getItem(key) ?? 'null');
      const root = await navigator.storage.getDirectory();
      return { selection: parse(selectionKey), pending: parse(pendingKey), paths: await Array.fromAsync(root.keys()) };
    },
    { selectionKey, pendingKey }
  );
}

async function twoTabs(browser, origin) {
  await withinContext(browser, origin, async context => {
    let requests = 0;
    await context.route(archive, route => {
      requests++;
      return route.continue();
    });
    const [first, second] = await Promise.all([context.newPage(), context.newPage()]);
    const startedAt = Date.now();
    await Promise.all([enter(first, origin), enter(second, origin)]);
    const [left, right] = await Promise.all([state(first), state(second)]);
    assert.equal(requests, 1);
    assert.match(left.selection.active, /^[a-f0-9]{12}$/u);
    assert.equal(left.selection.previous, null);
    assert.equal(left.pending, null);
    assert.deepEqual(right.selection, left.selection);
    assert(left.paths.includes(`aiao-desktop-${left.selection.active}@0_1.sqlite`));
    assert(left.paths.includes(`aiao-desktop-files-${left.selection.active}`));
    const shell = await openSqliteShell(context, { origin, distRoot: outputRoot });
    try {
      const [[value]] = await shell.rows('SELECT "modified_at" FROM "desktop$desktop_file" WHERE "name" = ?', [
        'prasenx.txt'
      ]);
      const modified = Date.parse(value);
      assert(modified >= startedAt && modified <= Date.now(), `Expected first-copy timestamp, got ${value}.`);
      const samples = await shell.rows(`WITH RECURSIVE home(id) AS (
        SELECT id FROM "desktop$desktop_file" WHERE name = 'stevejobs'
        UNION ALL
        SELECT file.id FROM "desktop$desktop_file" file JOIN home ON file."parentId" = home.id
      ) SELECT file.mime_type FROM "desktop$desktop_file" file JOIN home ON file.id = home.id
        WHERE file.type = 'file' ORDER BY file.mime_type`);
      assert.deepEqual(samples.flat(), [
        'application/pdf',
        'audio/mpeg',
        'image/png',
        'text/html',
        'text/markdown',
        'text/plain',
        'video/mp4',
        'video/quicktime'
      ]);
    } finally {
      await shell.close();
    }
  });
}

async function interrupted(browser, origin) {
  await withinContext(browser, origin, async context => {
    const first = await context.newPage();
    await first.addInitScript(() => {
      const create = FileSystemFileHandle.prototype.createWritable;
      FileSystemFileHandle.prototype.createWritable = function (...args) {
        if (!this.name.endsWith('.sqlite')) return create.apply(this, args);
        window.__starterWritePaused = true;
        return new Promise(() => undefined);
      };
    });
    await first.goto(`${origin}/?boot=0`, { waitUntil: 'commit' });
    await first.waitForFunction(() => window.__starterWritePaused === true);
    const paused = await state(first);
    assert.match(paused.pending.generation, /^[a-f0-9]{12}$/u);
    assert.equal(paused.selection, null);
    await first.close();
    const reopened = await context.newPage();
    await enter(reopened, origin);
    const recovered = await state(reopened);
    assert.match(recovered.selection.active, /^[a-f0-9]{12}$/u);
    assert.notEqual(recovered.selection.active, paused.pending.generation);
    assert.equal(recovered.pending, null);
    assert(!recovered.paths.some(path => path.includes(paused.pending.generation)));
  });
}

async function badOrMissingArchive(browser, origin, status) {
  await withinContext(browser, origin, async context => {
    const corrupt = route => route.fulfill({ status, body: 'unavailable workspace archive' });
    await context.route(archive, corrupt);
    const page = await context.newPage();
    await enter(page, origin);
    const original = await state(page);
    assert.equal(original.selection, null);
    assert.equal(original.pending, null);
    assert(original.paths.includes('aiao-desktop@0_1.sqlite'));
    const finder = page.locator('.win[data-app="finder"]').last();
    await finder.locator('input[type="file"]').setInputFiles({
      name: 'starter-retained.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('created after first start')
    });
    await finder.locator('[role="option"][data-name="starter-retained.txt"]').waitFor();
    await context.unroute(archive, corrupt);
    let requests = 0;
    await context.route(archive, route => {
      requests++;
      return route.continue();
    });
    await enter(page, origin);
    await finder.locator('[role="option"][data-name="starter-retained.txt"]').waitFor();
    assert.equal(requests, 0);
    assert.equal((await state(page)).selection, null);
  });
}

const server = await startDesktopServer();
const browser = await chromium.launch();
try {
  await loginWhileAssetsPending(browser, server.origin);
  await twoTabs(browser, server.origin);
  await interrupted(browser, server.origin);
  await badOrMissingArchive(browser, server.origin, 200);
  await badOrMissingArchive(browser, server.origin, 404);
  console.log(
    JSON.stringify({
      browser: browser.version(),
      loginWhileAssetsPending: true,
      oneSamplePerFormat: true,
      twoTabs: true,
      interrupted: true,
      corrupt: true,
      missing: true,
      retainsOldVolume: true
    })
  );
} finally {
  await browser.close();
  server.close();
}
