import AxeBuilder from '@axe-core/playwright';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { expect as playwrightExpect } from 'playwright/test';

import { startArtifactServer } from '../fixtures/artifact-server.mjs';
import { PREFERENCES, surgery } from '../harness/database.mjs';
import { diskText, traced } from '../harness/host-calls.mjs';
import { createSession } from '../harness/session.mjs';

const expect = playwrightExpect.configure({ timeout: 20_000 });

function changedManifest(archive, edit) {
  const magic = Buffer.from('AIAO-DESKTOP-BACKUP/1\n');
  const length = archive.readUInt32LE(magic.length);
  const start = magic.length + 4;
  const manifest = JSON.parse(archive.subarray(start, start + length).toString());
  edit(manifest);
  const header = Buffer.from(JSON.stringify(manifest));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  return Buffer.concat([
    magic,
    size,
    header,
    archive.subarray(start + length, archive.length - 32),
    createHash('sha256').update(header).digest()
  ]);
}

async function restoreAndWaitForReload(page, panel) {
  await Promise.all([
    page.waitForEvent('load', { timeout: 30_000 }),
    panel.getByRole('button', { name: 'Restore Desktop', exact: true }).click()
  ]);
  const generation = await page.evaluate(() => JSON.parse(localStorage.getItem('aiao-desktop:data-location'))?.active);
  expect(generation).toMatch(/^[a-f0-9]{12}$/);
}

function prepareBackupPicker(page) {
  // 页面从加载起保持 chooser 拦截；键盘激活不和 Playwright 的异步订阅竞速。
  page.on('filechooser', () => undefined);
}

async function selectBackup(page, openPicker, buffer) {
  const [picker] = await Promise.all([page.waitForEvent('filechooser', { timeout: 10_000 }), openPicker()]);
  await picker.setFiles({ name: 'desktop.aiao-backup', mimeType: 'application/vnd.aiao.desktop-backup', buffer });
}

export const backupStorage = {
  name: 'backup-storage',
  description: '完整备份、校验拒绝、独立恢复与真实存储检查',
  keys: [
    'backupStorage.exportsCompleteArchive',
    'backupStorage.rejectsDamagedArchive',
    'backupStorage.restoreCancellationKeepsData',
    'backupStorage.restoresFilesIntoNewGeneration',
    'backupStorage.firstAidUsesRealData',
    'backupStorage.healthUsesBrowserEstimate',
    'backupStorage.nativeActionsAbsentInBrowser',
    'backupStorage.crossOriginRestoresRecordsAndPreferences',
    'backupStorage.oldTabKeepsDraftAndRejectsWrites',
    'backupStorage.unsavedRestoreAndEraseCancellation',
    'backupStorage.backupControlsAccessible',
    'backupStorage.binaryEmptyAndTrashRoundTrip',
    'backupStorage.exportSerializesOtherTabWrites',
    'backupStorage.restoreKeyboardCancellation',
    'backupStorage.invalidArchiveVariantsKeepData',
    'backupStorage.excludesCladuePairing',
    'backupStorage.restoreOmitsCladuePairing'
  ],
  async run(session) {
    const { page, helpers } = session;
    prepareBackupPicker(page);
    const result = traced('backup-storage');
    await session.openDesktop();
    const readSelection = () => page.evaluate(() => localStorage.getItem('aiao-desktop:data-location'));
    const initialSelection = await readSelection();
    await helpers.closeAll();
    await helpers.launch('Finder');
    const finder = () => page.locator('.win.front[data-app="finder"]:not(.closing)');
    await finder().locator('[data-place="Desktop"]').click();
    await finder()
      .locator('input[type="file"]')
      .setInputFiles([
        { name: 'backup-test.txt', mimeType: 'text/plain', buffer: Buffer.from('备份保留 🌏\nsecond line') },
        {
          name: 'backup-binary.bin',
          mimeType: 'application/octet-stream',
          buffer: Buffer.from([0, 255, 128, 1, 0, 42])
        },
        { name: 'backup-empty.dat', mimeType: 'application/octet-stream', buffer: Buffer.alloc(0) },
        { name: 'backup-trash.txt', mimeType: 'text/plain', buffer: Buffer.from('trash kept') }
      ]);
    await expect(finder().locator('[role="option"][data-name="backup-test.txt"]')).toBeVisible();
    await expect(finder().locator('[role="option"][data-name="backup-trash.txt"]')).toBeVisible();
    await finder().locator('[role="option"][data-name="backup-trash.txt"]').click({ button: 'right' });
    await page.getByRole('menuitem', { name: 'Move to Trash', exact: true }).click();
    await expect(finder().locator('[role="option"][data-name="backup-trash.txt"]')).toHaveCount(0);
    await helpers.launch('Notes');
    await helpers.win('notes').locator('[data-new]').click();
    await expect(helpers.win('notes').locator('[data-doc] h1')).toHaveText('New Note');
    await helpers.win('notes').locator('[data-doc]').fill('backup-note-body');
    await surgery(session, async db => {
      await expect
        .poll(
          async () =>
            (
              await db.shell.rows('SELECT COUNT(*) FROM "desktop$note" WHERE "body" LIKE ?', ['%backup-note-body%'])
            )[0][0]
        )
        .toBe(1);
    });
    await helpers.spotlight('dark mode');
    await page.keyboard.press('Enter');
    await surgery(session, async db => {
      await expect
        .poll(
          async () =>
            (await db.shell.rows(`SELECT "value" FROM "${PREFERENCES}" WHERE "key" = 'system:settings'`))[0]?.[0]
        )
        .toContain('dark');
    });
    /* US-218 AC#8：备份前写入记住的本机配对码（与 app 相同的存储形状），导出归档不得包含它。 */
    await surgery(session, async db => {
      await db.shell.execute(`DELETE FROM "${PREFERENCES}" WHERE "key" = ?`, ['cladue.pairing.v1']);
      await db.shell.execute(
        `INSERT INTO "${PREFERENCES}" ("key", "value", "createdAt", "updatedAt") VALUES (?, ?, datetime('now'), datetime('now'))`,
        [
          'cladue.pairing.v1',
          JSON.stringify({ activeKey: '8787', records: [{ port: '8787', code: 'cladue-model-fixture' }] })
        ]
      );
    });
    await helpers.launch('Disk Utility');
    const disk = () => page.getByRole('dialog', { name: 'Disk Utility', exact: true });
    const exportButton = disk().getByRole('button', { name: 'Export Backup', exact: true });
    const importButton = disk().getByRole('button', { name: 'Import Backup', exact: true });
    result.nativeActionsAbsentInBrowser =
      (await disk().locator('[data-native-update], [data-native-uninstall]').count()) === 0;
    await expect(disk().locator('[data-storage-health]')).toContainText('Origin quota estimate');
    result.healthUsesBrowserEstimate = (await disk().locator('[data-storage-health]').innerText()).includes(
      'Available'
    );
    const writer = await session.openDesktopPage();
    await writer.helpers.closeAll();
    await writer.helpers.launch('Finder');
    await writer.helpers.win('finder').locator('[data-place="Desktop"]').click();
    await page.evaluate(() => {
      const read = FileSystemFileHandle.prototype.getFile;
      FileSystemFileHandle.prototype.getFile = async function (...args) {
        FileSystemFileHandle.prototype.getFile = read;
        window.__backupReading = true;
        await new Promise(resolve => {
          window.__continueBackup = resolve;
        });
        return read.apply(this, args);
      };
    });
    const downloadEvent = page.waitForEvent('download');
    await exportButton.click();
    await expect.poll(() => page.evaluate(() => window.__backupReading === true)).toBe(true);
    await expect(importButton).toBeDisabled();
    await writer.helpers
      .win('finder')
      .locator('input[type="file"]')
      .setInputFiles({ name: 'after-snapshot.txt', mimeType: 'text/plain', buffer: Buffer.from('queued write') });
    await expect
      .poll(() =>
        page.evaluate(
          async () => (await navigator.locks.query()).pending.filter(lock => lock.name === 'aiao-desktop-disk').length
        )
      )
      .toBeGreaterThan(0);
    const waitingRows = await surgery(session, db =>
      db.shell.rows('SELECT COUNT(*) FROM "desktop$desktop_file" WHERE "name" = ?', ['after-snapshot.txt'])
    );
    expect(waitingRows[0][0]).toBe(0);
    await page.evaluate(() => window.__continueBackup());
    const download = await downloadEvent;
    await expect(writer.helpers.win('finder').locator('[role="option"][data-name="after-snapshot.txt"]')).toBeVisible();
    await writer.page.close();
    result.exportSerializesOtherTabWrites = true;
    const archive = await readFile(await download.path());
    result.exportsCompleteArchive = archive.subarray(0, 22).toString().startsWith('AIAO-DESKTOP-BACKUP/1\n');
    /* US-218 AC#8：归档清单与各条目体不得出现配对键文本；已知明文对照（库转储里的种子笔记正文）
       必须能被同一扫描命中，否则判定扫描失效而不是放行。 */
    const magic = Buffer.from('AIAO-DESKTOP-BACKUP/1\n');
    const manifestLength = archive.readUInt32LE(magic.length);
    const manifestStart = magic.length + 4;
    const manifestBytes = archive.subarray(manifestStart, manifestStart + manifestLength);
    const archiveManifest = JSON.parse(manifestBytes.toString());
    const needle = Buffer.from('cladue.pairing.v1');
    const control = Buffer.from('backup-note-body');
    const hitEntries = [];
    if (manifestBytes.includes(needle)) hitEntries.push('manifest');
    let controlHitEntries = 0;
    let entryOffset = manifestStart + manifestLength;
    for (const entry of archiveManifest.entries) {
      const bytes = archive.subarray(entryOffset, entryOffset + entry.size);
      if (bytes.includes(needle)) hitEntries.push(entry.path.join('/'));
      if (bytes.includes(control)) controlHitEntries += 1;
      entryOffset += entry.size;
    }
    result.excludesCladuePairing = hitEntries.length === 0 && controlHitEntries > 0;
    const choose = buffer => selectBackup(page, () => importButton.click(), buffer);
    await expect(disk().locator('app-backup-panel input[type="file"]')).toBeHidden();
    await expect(exportButton).toBeEnabled();
    await exportButton.focus();
    await page.keyboard.press('Tab');
    await expect(importButton).toBeFocused();
    await selectBackup(page, () => page.keyboard.press('Enter'), archive.subarray(0, archive.length - 1));
    await expect(disk().getByRole('alert')).toBeVisible();
    result.rejectsDamagedArchive =
      (await diskText(session, 'backup-test.txt')) === '备份保留 🌏\nsecond line' &&
      (await readSelection()) === initialSelection;
    const invalidArchives = [
      changedManifest(archive, manifest => {
        manifest.schema++;
      }),
      changedManifest(archive, manifest => {
        manifest.entries[1].path = ['files', '..', 'outside'];
      }),
      changedManifest(archive, manifest => {
        manifest.entries[2].path = manifest.entries[1].path;
      }),
      changedManifest(archive, manifest => {
        manifest.entries[1].size = 256 * 1024 * 1024 + 1;
      }),
      Buffer.concat([archive, Buffer.from([1])])
    ];
    const damaged = Buffer.from(archive);
    damaged[damaged.length - 33] ^= 1;
    invalidArchives.push(damaged);
    for (const invalid of invalidArchives) {
      await choose(invalid);
      await expect(disk().getByRole('alert')).toBeVisible();
      await expect(disk().locator('[data-restore-confirm]')).toHaveCount(0);
    }
    result.invalidArchiveVariantsKeepData =
      (await diskText(session, 'backup-test.txt')) === '备份保留 🌏\nsecond line' &&
      (await readSelection()) === initialSelection;
    await choose(archive);
    await expect(disk().locator('[data-restore-confirm]')).toBeVisible();
    await disk().getByRole('button', { name: 'Cancel Restore' }).focus();
    await page.keyboard.press('Tab');
    await expect(disk().getByRole('button', { name: 'Restore Desktop', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await page.keyboard.press('Enter');
    await expect(disk().locator('[data-restore-confirm]')).toHaveCount(0);
    result.restoreKeyboardCancellation = true;
    result.restoreCancellationKeepsData = (await readSelection()) === initialSelection;
    await choose(archive);
    await expect(disk().getByRole('button', { name: 'Restore Desktop', exact: true })).toBeEnabled();
    await helpers.launch('TextEdit');
    const draft = helpers.win('textedit').last();
    await draft.locator('[data-te-doc]').fill('main unsaved draft');
    await helpers.launch('Disk Utility');
    await disk().getByRole('button', { name: 'Restore Desktop', exact: true }).click();
    const prompt = page.getByRole('alertdialog', { name: 'Save changes before closing?' });
    await expect(prompt).toBeVisible();
    await prompt.getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(draft.locator('[data-te-doc]')).toHaveText('main unsaved draft');
    await helpers.launch('Disk Utility');
    await disk().getByRole('button', { name: 'Erase', exact: true }).click();
    await page
      .getByRole('dialog', { name: 'Erase Macintosh HD', exact: true })
      .getByRole('button', { name: 'Erase', exact: true })
      .click();
    await expect(prompt).toBeVisible();
    await prompt.getByRole('button', { name: 'Cancel', exact: true }).click();
    result.unsavedRestoreAndEraseCancellation =
      (await readSelection()) === initialSelection &&
      (await diskText(session, 'backup-test.txt')) === '备份保留 🌏\nsecond line';
    await page.keyboard.press('Escape');
    await draft.locator('.tl .c').click();
    await expect(prompt).toBeVisible();
    await prompt.getByRole('button', { name: 'Don’t Save', exact: true }).click();
    const old = await session.openDesktopPage();
    await old.helpers.desktopIcon('backup-test.txt').dblclick();
    const oldEditor = old.helpers.win('textedit').last();
    await expect(oldEditor.getByRole('status')).toContainText('Saved');
    await oldEditor.locator('[data-te-doc]').fill('draft in another tab');
    await helpers.launch('Disk Utility');
    const accessibility = await new AxeBuilder({ page }).include('app-backup-panel').analyze();
    result.backupControlsAccessible = accessibility.violations.map(issue => `${issue.id}: ${issue.help}`);
    await restoreAndWaitForReload(page, disk());
    await expect(old.page.locator('[data-data-replaced]')).toBeVisible();
    await oldEditor.locator('[data-te-doc]').press('ControlOrMeta+s');
    await expect(oldEditor.getByRole('alert')).toContainText('another tab');
    result.oldTabKeepsDraftAndRejectsWrites =
      (await oldEditor.locator('[data-te-doc]').innerText()) === 'draft in another tab';
    await old.page.close({ runBeforeUnload: false });
    result.restoresFilesIntoNewGeneration = (await diskText(session, 'backup-test.txt')) === '备份保留 🌏\nsecond line';
    /* US-218 AC#8：恢复后的库不还原配对码记录。 */
    const pairingRows = await surgery(session, db =>
      db.shell.rows(`SELECT COUNT(*) FROM "${PREFERENCES}" WHERE "key" = ?`, ['cladue.pairing.v1'])
    );
    result.restoreOmitsCladuePairing = pairingRows[0][0] === 0;
    await helpers.restored();
    await helpers.closeAll();
    await helpers.launch('Disk Utility');
    await disk().getByRole('button', { name: 'First Aid', exact: true }).click();
    const firstAid = page.getByRole('dialog', { name: 'First Aid', exact: true });
    const aidLog = firstAid.getByRole('status');
    /* First Aid 是两步式：先点 Run 才开始检查（macOS 语义）。 */
    await firstAid.getByRole('button', { name: 'Run', exact: true }).click();
    await expect(aidLog).toContainText('Check complete.');
    result.firstAidUsesRealData = (await aidLog.innerText()).includes('File references and sizes are consistent.');
    await firstAid.getByRole('button', { name: 'Done', exact: true }).click();
    const otherServer = await startArtifactServer({ root: session.distRoot });
    const other = await createSession({
      browser: session.browser,
      origin: otherServer.origin,
      label: 'backup-migration',
      distRoot: session.distRoot
    });
    try {
      prepareBackupPicker(other.page);
      await other.openDesktop();
      await other.helpers.closeAll();
      await other.helpers.launch('Disk Utility');
      const target = () => other.helpers.win('diskutil').last();
      const importOnTarget = target().getByRole('button', { name: 'Import Backup', exact: true });
      await selectBackup(other.page, () => importOnTarget.click(), archive);
      await expect(target().getByRole('button', { name: 'Restore Desktop', exact: true })).toBeEnabled();
      await restoreAndWaitForReload(other.page, target());
      await expect(other.page.locator('html')).toHaveAttribute('data-theme', 'dark');
      const notes = await surgery(other, db =>
        db.shell.rows('SELECT COUNT(*) FROM "desktop$note" WHERE "body" LIKE ?', ['%backup-note-body%'])
      );
      result.crossOriginRestoresRecordsAndPreferences =
        other.origin !== session.origin &&
        notes[0][0] === 1 &&
        (await diskText(other, 'backup-test.txt')) === '备份保留 🌏\nsecond line';
      await other.helpers.launch('Finder');
      const restoredFinder = () => other.page.locator('.win.front[data-app="finder"]:not(.closing)');
      await restoredFinder().locator('[data-place="Desktop"]').click();
      await expect(restoredFinder().locator('[data-title]')).toHaveText('Desktop');
      const downloadRestored = async name => {
        const item = restoredFinder().locator(`[role="option"][data-name=${JSON.stringify(name)}]`);
        await expect(item).toBeVisible();
        await item.click({ button: 'right' });
        const downloading = other.page.waitForEvent('download');
        await other.page.getByRole('menuitem', { name: 'Download File', exact: true }).click();
        return readFile(await (await downloading).path());
      };
      const binary = await downloadRestored('backup-binary.bin');
      const empty = await downloadRestored('backup-empty.dat');
      await other.page.locator('#dock .di[data-app="trash"]').click();
      await expect(restoredFinder().locator('[data-title]')).toHaveText('Trash');
      await restoredFinder().locator('[role="option"][data-name="backup-trash.txt"]').click({ button: 'right' });
      await other.page.getByRole('menuitem', { name: 'Put Back', exact: true }).click();
      await expect(restoredFinder().locator('[role="option"][data-name="backup-trash.txt"]')).toHaveCount(0);
      await restoredFinder().locator('[data-place="Desktop"]').click();
      await expect(restoredFinder().locator('[data-title]')).toHaveText('Desktop');
      await expect(restoredFinder().locator('[role="option"][data-name="backup-trash.txt"]')).toBeVisible();
      const restoredTrash = await downloadRestored('backup-trash.txt');
      const binaryMatches = binary.equals(Buffer.from([0, 255, 128, 1, 0, 42]));
      const emptyMatches = empty.length === 0;
      const trashMatches = restoredTrash.toString() === 'trash kept';
      result.binaryEmptyAndTrashRoundTrip = binaryMatches && emptyMatches && trashMatches;
      await expect(restoredFinder().locator('[role="option"][data-name="after-snapshot.txt"]')).toHaveCount(0);
      expect(other.errors).toEqual([]);
    } finally {
      await other.close();
      otherServer.close();
    }
    return { backupStorage: result };
  }
};
