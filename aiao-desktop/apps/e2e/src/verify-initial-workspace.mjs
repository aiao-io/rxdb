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
  await twoTabs(browser, server.origin);
  await interrupted(browser, server.origin);
  await badOrMissingArchive(browser, server.origin, 200);
  await badOrMissingArchive(browser, server.origin, 404);
  console.log(
    JSON.stringify({
      browser: browser.version(),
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
