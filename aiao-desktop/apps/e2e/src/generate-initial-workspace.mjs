import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { gzipSync } from 'node:zlib';
import { chromium } from 'playwright';

import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { openSqliteShell } from './fixtures/sqlite-shell.mjs';

const archivePattern = /^volume-[0-9a-f]{64}\.bin\.gz$/u;
const seedKeys = ['schema:desktop', 'seed:disk', 'seed:calendar', 'seed:stocks', 'seed:weather'];
const defaultDatabase = 'aiao-desktop@0_1.sqlite';
const allowedTables = new Set([
  'desktop$calendar_event',
  'desktop$calendar_list',
  'desktop$desktop_file',
  'desktop$system_preference',
  'desktop$watchlist_symbol',
  'desktop$weather_city',
  'rxdb$rxdb_branch',
  'rxdb$rxdb_change',
  'rxdb$rxdb_migration',
  'sqlite_sequence',
  'storage$storage_file_meta'
]);

async function capture(server, browser) {
  const context = await browser.newContext({ locale: 'en-US', timezoneId: 'UTC', serviceWorkers: 'block' });
  try {
    await context.route(
      url => url.origin !== server.origin,
      route => route.abort()
    );
    await context.route('**/initial-workspace/**', route => route.fulfill({ status: 404 }));
    const page = await context.newPage();
    await page.clock.setFixedTime(new Date('2026-07-27T12:00:00Z'));
    await page.goto(`${server.origin}/?boot=0`, { waitUntil: 'commit' });
    await page.locator('.win[data-app="finder"] .finder-layout').waitFor();
    await page.locator('#dock .di').first().waitFor();
    const shell = await openSqliteShell(context, { origin: server.origin, distRoot: outputRoot });
    try {
      const deadline = performance.now() + 15_000;
      while (!(await hasSeeds(shell))) {
        assert(performance.now() < deadline, 'The default workspace did not finish seeding.');
        await new Promise(resolveWait => setTimeout(resolveWait, 100));
      }
    } finally {
      await shell.close();
    }
    await page.close();
    const fixture = await context.newPage();
    await fixture.goto(`${server.origin}/manifest.webmanifest`);
    return await fixture.evaluate(async name => {
      if (localStorage.getItem('aiao-desktop:data-location') !== null) throw new Error('Expected the default volume.');
      const root = await navigator.storage.getDirectory();
      const base64 = async handle => new Uint8Array(await (await handle.getFile()).arrayBuffer()).toBase64();
      const database = await base64(await root.getFileHandle(name));
      const files = await (await root.getDirectoryHandle('aiao-desktop-files')).getDirectoryHandle('blobs');
      const blobs = await Promise.all(
        (await Array.fromAsync(files.entries())).map(async ([id, handle]) => {
          if (handle.kind !== 'file') throw new Error('Expected a file body.');
          return [id, await base64(handle)];
        })
      );
      return { database, blobs };
    }, defaultDatabase);
  } finally {
    await context.close();
  }
}

async function hasSeeds(shell) {
  const rows = await shell.rows('SELECT "key" FROM "desktop$system_preference"');
  return seedKeys.every(key => rows.some(([stored]) => stored === key));
}

async function canonicalDatabase(captured, blobs) {
  const temporary = await mkdtemp(join(tmpdir(), 'aiao-initial-volume-'));
  const file = join(temporary, defaultDatabase);
  try {
    await writeFile(file, Buffer.from(captured, 'base64'));
    const db = new DatabaseSync(file);
    try {
      const marks = seedKeys.map(() => '?').join(',');
      db.exec('PRAGMA journal_mode = DELETE; BEGIN IMMEDIATE;');
      db.prepare(`DELETE FROM "desktop$system_preference" WHERE "key" NOT IN (${marks})`).run(...seedKeys);
      db.exec(`DELETE FROM "i18n$settings";
        DELETE FROM "rxdb$rxdb_change";
        DELETE FROM "sqlite_sequence" WHERE "name" = 'rxdb$rxdb_change';
        UPDATE "desktop$system_preference" SET "value" = json_set("value", '$.starterVolume', 1) WHERE "key" = 'schema:desktop';
        COMMIT; VACUUM;`);
      const { quick_check: check } = db.prepare('PRAGMA quick_check').get();
      assert.equal(check, 'ok');
      const tables = db.prepare("SELECT name FROM sqlite_master WHERE type = 'table'").all();
      for (const { name } of tables) {
        if (allowedTables.has(name)) continue;
        const { rows } = db.prepare(`SELECT COUNT(*) AS rows FROM "${name.replaceAll('"', '""')}"`).get();
        assert.equal(rows, 0, `Unexpected data in ${name}`);
      }
      const paths = db.prepare('SELECT "opfs_path" AS path FROM "storage$storage_file_meta" ORDER BY path').all();
      assert.deepEqual(
        paths.map(({ path }) => path),
        blobs.map(([id]) => `blobs/${id}`)
      );
    } finally {
      db.close();
    }
    return await readFile(file);
  } finally {
    await rm(temporary, { recursive: true, force: true });
  }
}

async function generate(destination) {
  const server = await startDesktopServer();
  const browser = await chromium.launch({ args: ['--disable-gpu'] });
  try {
    const captured = await capture(server, browser);
    const blobs = captured.blobs.map(([id, encoded]) => [id, Buffer.from(encoded, 'base64')]);
    blobs.sort(([left], [right]) => Buffer.compare(Buffer.from(left), Buffer.from(right)));
    const database = await canonicalDatabase(captured.database, blobs);
    const manifest = Buffer.from(
      JSON.stringify({
        version: 1,
        databaseBytes: database.length,
        blobs: blobs.map(([id, data]) => [id, data.length])
      })
    );
    const size = Buffer.alloc(4);
    size.writeUInt32LE(manifest.length);
    const archive = Buffer.concat([size, manifest, database, ...blobs.map(([, contents]) => contents)]);
    const checksum = createHash('sha256').update(archive).digest('hex');
    const filename = `volume-${checksum}.bin.gz`;
    const assets = join(destination, 'public/initial-workspace');
    await mkdir(assets, { recursive: true });
    await writeFile(join(assets, filename), gzipSync(archive, { level: 9 }));
    await writeFile(
      join(destination, 'src/app/data/desktop-starter-version.ts'),
      `export const INITIAL_WORKSPACE_SHA256 = '${checksum}';\n`
    );
    for (const obsolete of await readdir(assets)) {
      if (obsolete !== filename && archivePattern.test(obsolete)) await rm(join(assets, obsolete));
    }
    console.log(JSON.stringify({ checksum, bytes: archive.length, blobs: blobs.length }));
  } finally {
    await browser.close();
    await server.close();
  }
}

await generate(resolve(import.meta.dirname, '../../web'));
