import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { isAbsolute, join } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { outputRoot, startDesktopServer } from './desktop-server.mjs';
import { expectedIndexDigest, observeEntrypoint } from './harness/desktop-entrypoint.mjs';
import { createSession } from './harness/session.mjs';
import { readUserFile } from './harness/user-file.mjs';

const expect = playwrightExpect.configure({ timeout: 20_000 });
const filename = 'Browser-Only.txt';
const body = 'Aiao Desktop browser migration acceptance probe.';
const note = 'Aiao Desktop browser migration acceptance note.';
const archiveName = 'windows-browser-migration.aiao-backup';
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

async function open(session, expected) {
  const { page, origin, helpers } = session;
  const response = await page.goto(`${origin}/?boot=0`);
  const entry = await observeEntrypoint(page, origin, response, expected);
  assert.deepEqual(entry.problems, []);
  await helpers.restored();
  await helpers.closeAll();
}

async function diskUtility(session) {
  await session.helpers.closeAll();
  await session.helpers.launch('Disk Utility');
  return session.page.getByRole('dialog', { name: 'Disk Utility', exact: true });
}

async function exportFromBrowser(session) {
  const { page, helpers } = session;
  await page.locator('#desktop').drop({ files: { name: filename, mimeType: 'text/plain', buffer: Buffer.from(body) } });
  await expect(helpers.desktopIcon(filename)).toBeVisible();
  await helpers.launch('Notes');
  const notes = helpers.win('notes');
  await notes.locator('[data-new]').click();
  await expect(notes.locator('[data-doc] h1')).toHaveText('New Note');
  await notes.locator('[data-doc]').click();
  await page.keyboard.press('End');
  await page.keyboard.type(` ${note}`);
  await expect(notes.locator('[data-doc]')).toContainText(note);
  await helpers.closeAll();
  await helpers.launch('Settings');
  const settings = helpers.win('settings');
  await settings.locator('[data-sec="appearance"]').click();
  await settings.locator('[data-appear="dark"]').click();
  await expect(settings.locator('[data-appear="dark"].on')).toBeVisible();
  const disk = await diskUtility(session);
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    disk.getByRole('button', { name: 'Export Backup', exact: true }).click()
  ]);
  return readFile(await download.path());
}

async function restoreInFreshOrigin(session, sourceOrigin, archive) {
  const { page, helpers } = session;
  await expect(helpers.desktopIcon(filename)).toHaveCount(0);
  const disk = await diskUtility(session);
  const [picker] = await Promise.all([
    page.waitForEvent('filechooser'),
    disk.getByRole('button', { name: 'Import Backup', exact: true }).click()
  ]);
  await picker.setFiles({ name: archiveName, mimeType: 'application/vnd.aiao.desktop-backup', buffer: archive });
  await expect(disk.locator('[data-restore-confirm]')).toContainText(sourceOrigin);
  await Promise.all([
    page.waitForEvent('load'),
    disk.getByRole('button', { name: 'Restore Desktop', exact: true }).click()
  ]);
  await helpers.restored();
  assert.equal(await readUserFile(page, helpers, filename), body);
  await helpers.closeAll();
  await helpers.launch('Notes');
  const notes = helpers.win('notes');
  await notes.locator('[data-items] [data-id]').filter({ hasText: note }).click();
  await expect(notes.locator('[data-doc]')).toContainText(note);
  await helpers.closeAll();
  await helpers.launch('Settings');
  const settings = helpers.win('settings');
  await settings.locator('[data-sec="appearance"]').click();
  await expect(settings.locator('[data-appear="dark"].on')).toBeVisible();
}

async function withBrowserSession(browser, label, expected, use) {
  const server = await startDesktopServer();
  try {
    const session = await createSession({ browser, origin: server.origin, label, distRoot: outputRoot });
    try {
      await open(session, expected);
      const result = await use(session);
      assert.deepEqual(session.errors, []);
      return result;
    } finally {
      await session.close();
    }
  } finally {
    await server.close();
  }
}

async function stageBackup(expected) {
  const browser = await chromium.launch();
  try {
    const { archive, origin } = await withBrowserSession(browser, 'native-backup-source', expected, async session => ({
      archive: await exportFromBrowser(session),
      origin: session.origin
    }));
    await withBrowserSession(browser, 'native-backup-control', expected, async session => {
      assert.notEqual(session.origin, origin);
      await restoreInFreshOrigin(session, origin, archive);
    });
    return { archive, origin, browserVersion: browser.version() };
  } finally {
    await browser.close();
  }
}

const { values } = parseArgs({ options: { output: { type: 'string' }, 'expected-index-sha256': { type: 'string' } } });
const output = values.output;
const expected = expectedIndexDigest(values['expected-index-sha256']);
assert(output && isAbsolute(output), '--output must be a new absolute directory');
assert(expected, '--expected-index-sha256 is required');
const { archive, origin, browserVersion } = await stageBackup(expected);
const report = {
  date: new Date().toISOString(),
  browser: browserVersion,
  indexSha256: expected,
  sourceOrigin: origin,
  archive: { name: archiveName, bytes: archive.length, sha256: sha256(archive) },
  document: { name: filename, text: body, sha256: sha256(body) },
  note,
  appearance: 'dark',
  browserRestoreReadback: 'passed',
  windowsNativeAcceptance: 'not-run'
};
await mkdir(output, { mode: 0o700 });
await writeFile(join(output, archiveName), archive, { mode: 0o600, flag: 'wx' });
await writeFile(join(output, 'receipt.json'), `${JSON.stringify(report, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
console.log(JSON.stringify(report));
