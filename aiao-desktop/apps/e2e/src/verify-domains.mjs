/** HTTPS 双域名数据隔离（US-004 #3）；--local 用隔离回环来源验证同一份候选，不接触生产数据。 */
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { platform, release } from 'node:os';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { chromium } from 'playwright';
import { expect as playwrightExpect } from 'playwright/test';

import { startDesktopServer } from './desktop-server.mjs';
import { expectedIndexDigest, observeEntrypoint } from './harness/desktop-entrypoint.mjs';
import { createHelpers } from './harness/helpers.mjs';
import { readUserFile } from './harness/user-file.mjs';

const { values } = parseArgs({
  options: { output: { type: 'string' }, local: { type: 'boolean' }, 'expected-index-sha256': { type: 'string' } },
  strict: true
});
const expected = expectedIndexDigest(values['expected-index-sha256']);
const expect = playwrightExpect.configure({ timeout: 15_000 });
const sha256 = body => createHash('sha256').update(body).digest('hex');

function probe(id, accent) {
  return {
    folder: `domain-${id}-folder`,
    file: `domain-${id}.txt`,
    body: `${id} user file`,
    note: `${id} note`,
    accent
  };
}

async function selectAppearance(helpers) {
  await helpers.closeAll();
  await helpers.launch('Settings');
  const settings = helpers.win('settings');
  await settings.locator('[data-sec="appearance"]').click();
  return settings;
}

async function writeData(page, helpers, origin, data, report) {
  await helpers.closeAll();
  const surface = page.locator('#desktop');
  await surface.click({ button: 'right', position: { x: 420, y: 420 } });
  await page.getByRole('menuitem', { name: 'New Folder', exact: true }).click();
  const rename = surface.locator('[data-rename-input]');
  await rename.fill(data.folder);
  await rename.press('Enter');
  await expect(helpers.desktopIcon(data.folder)).toBeVisible();
  await surface.drop({ files: { name: data.file, mimeType: 'text/plain', buffer: Buffer.from(data.body) } });
  await expect(helpers.desktopIcon(data.file)).toBeVisible();
  if ((await readUserFile(page, helpers, data.file)) !== data.body) throw new Error(`Write failed: ${data.file}`);
  await helpers.closeAll();
  await page.locator('#dock .di[data-app="notes"]').click();
  const notes = helpers.win('notes');
  await notes.locator('[data-new]').click();
  await expect(notes.locator('[data-doc] h1')).toHaveText('New Note');
  await notes.locator('[data-doc]').click();
  await page.keyboard.press('End');
  await page.keyboard.type(` ${data.note}`);
  await expect(notes.locator('[data-doc]')).toContainText(data.note);
  await notes.locator('.tl .c').click();
  await expect(notes).toHaveCount(0);
  const settings = await selectAppearance(helpers);
  await settings.locator(`[data-accent="${data.accent}"]`).click();
  await expect(settings.locator('[data-accent].on')).toHaveAttribute('data-accent', data.accent);
  await helpers.closeAll();

  const persisted = await page.context().newPage();
  try {
    const persistedHelpers = createHelpers(persisted);
    observePageErrors(persisted, report.pageErrors);
    await open(persisted, persistedHelpers, origin, report.entries);
    const persistedSettings = await selectAppearance(persistedHelpers);
    await expect(persistedSettings.locator('[data-accent].on')).toHaveAttribute('data-accent', data.accent);
  } finally {
    await persisted.close();
  }
}

async function inspectData(page, helpers, own, other) {
  const excludesOtherFolder = (await helpers.desktopIcon(other.folder).count()) === 0;
  const excludesOtherFile = (await helpers.desktopIcon(other.file).count()) === 0;
  const ownsFolder = await helpers.desktopIcon(own.folder).isVisible();
  const fileSha256 = sha256(await readUserFile(page, helpers, own.file));
  await helpers.closeAll();
  await page.locator('#dock .di[data-app="notes"]').click();
  const notes = helpers.win('notes');
  const rows = notes.locator('[data-items]');
  await rows.locator('[data-id]').filter({ hasText: own.note }).click();
  await expect(notes.locator('[data-doc]')).toContainText(own.note);
  const listsOtherNote = (await rows.innerText()).includes(other.note);
  const settings = await selectAppearance(helpers);
  const selected = settings.locator('[data-accent].on');
  const accent = await selected.getAttribute('data-accent');
  await helpers.closeAll();
  return {
    fileSha256,
    accent,
    checks: {
      ownsFolder,
      ownsFileBody: fileSha256 === sha256(own.body),
      ownsNote: true,
      ownsPreference: accent === own.accent,
      excludesOtherFolder,
      excludesOtherFile,
      excludesOtherNote: !listsOtherNote
    }
  };
}

function observePageErrors(page, errors) {
  page.on('pageerror', error => errors.push(error.message));
}

async function open(page, helpers, origin, entries) {
  const response = await page.goto(`${origin}/?boot=0`);
  const entry = await observeEntrypoint(page, origin, response, expected);
  entries.push(entry);
  if (entry.problems.length) throw new Error(`${origin}: ${entry.problems.join(' ')}`);
  await helpers.restored();
}

const servers = [];
const report = {
  format: 'aiao-desktop.verify-domains',
  version: 2,
  measuredAt: new Date().toISOString(),
  source: `${execFileSync('git', ['rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim()}+workspace`,
  environment: { os: platform(), release: release(), node: process.version, headless: true },
  mode: values.local ? 'local' : 'live',
  expectedIndexSha256: expected ?? null,
  entries: [],
  storage: {},
  pageErrors: []
};
let browser;
let page;
try {
  if (values.local) {
    servers.push(await startDesktopServer());
    servers.push(await startDesktopServer());
  }
  const origins =
    values.local ? servers.map(server => server.origin) : ['https://aiao-desktop.pages.dev', 'https://desktop.aiao.io'];
  const [legacy, custom] = origins;
  const legacyData = probe('pages', 'green');
  const customData = probe('custom', 'purple');
  browser = await chromium.launch();
  report.environment.chromium = browser.version();
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'en-US',
    serviceWorkers: 'block'
  });
  await context.route(
    url => !origins.includes(url.origin),
    route => route.abort()
  );
  page = await context.newPage();
  observePageErrors(page, report.pageErrors);
  const helpers = createHelpers(page);

  await open(page, helpers, legacy, report.entries);
  await writeData(page, helpers, legacy, legacyData, report);
  await open(page, helpers, custom, report.entries);
  await writeData(page, helpers, custom, customData, report);
  await open(page, helpers, legacy, report.entries);
  report.storage.legacy = await inspectData(page, helpers, legacyData, customData);
  await open(page, helpers, custom, report.entries);
  report.storage.custom = await inspectData(page, helpers, customData, legacyData);
} catch (error) {
  report.error = String(error);
  report.visibleNotes = await page
    ?.locator('.win[data-app="notes"] [data-items]')
    .allTextContents()
    .catch(() => []);
} finally {
  await browser?.close();
  for (const server of servers) await server.close();
}
report.passed =
  !report.error &&
  report.pageErrors.length === 0 &&
  report.entries.length === 6 &&
  Object.keys(report.storage).length === 2 &&
  Object.values(report.storage).every(state => Object.values(state.checks).every(Boolean));
const json = `${JSON.stringify(report, null, 2)}\n`;
if (values.output) writeFileSync(resolve(values.output), json);
console.log(json);
if (!report.passed) process.exitCode = 1;
