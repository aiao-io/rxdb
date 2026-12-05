import { expect as playwrightExpect } from 'playwright/test';

import { surgery } from '../harness/database.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const NOTE_TABLE = 'desktop$note';

async function editNote(session, notes) {
  const { page } = session;
  const doc = notes.locator('[data-doc]');
  await notes.locator('[data-id]').filter({ hasText: 'Interface rules' }).click();
  await expect(doc.getByRole('checkbox', { checked: true })).toHaveCount(2);
  await expect(doc.getByRole('checkbox', { checked: false })).toHaveCount(2);
  await notes.locator('[data-new]').click();
  await expect(doc.locator('h1')).toHaveText('New Note');
  await notes.locator('[data-new]').focus();
  await page.keyboard.press('Tab');
  await expect(doc).toBeFocused();
  await doc.locator('p').last().click();
  await expect(doc).toBeFocused();
  await expect(doc).toHaveCSS('outline-style', 'none');
  await expect(notes.getByRole('status')).toHaveCount(0);
  await notes.locator('[data-f="bold"]').click();
  await page.keyboard.insertText('smoke-note-body');
  await expect(doc.locator('strong')).toHaveText('smoke-note-body');
  const edit = page.getByRole('menuitem', { name: 'Edit', exact: true });
  await edit.click();
  await page.getByRole('menuitem', { name: 'Undo', exact: true }).click();
  await expect(doc).not.toContainText('smoke-note-body');
  await edit.click();
  await page.getByRole('menuitem', { name: 'Redo', exact: true }).click();
  await expect(doc.locator('strong')).toHaveText('smoke-note-body');
  await expect(notes.locator('[data-items]')).toContainText('smoke-note-body');
  await expect(notes.getByRole('button', { name: /Retry Save|Save a Copy|Discard Changes/ })).toHaveCount(0);
  await expandNoteTable(page, notes, doc);
}

async function expandNoteTable(page, notes, doc) {
  const button = notes.getByRole('button', { name: 'Table', exact: true });
  await doc.press('End');
  await doc.press('Enter');
  await button.click();
  const table = doc.locator('table');
  await expect(table.getByRole('row')).toHaveCount(3);
  await table.locator('tr').nth(1).locator('td').nth(1).click();
  await page.keyboard.insertText('table anchor');
  const anchor = table.getByRole('cell', { name: 'table anchor', exact: true });
  const menu = page.getByRole('menu', { name: 'Table', exact: true });
  await button.press('Enter');
  await expect(menu.getByRole('menuitem', { name: 'Add Row Above', exact: true })).toBeFocused();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(doc).toBeFocused();
  for (const name of ['Add Row Above', 'Add Column to the Right', 'Add Column to the Left']) {
    await anchor.click();
    await button.click();
    await menu.getByRole('menuitem', { name, exact: true }).click();
  }
  await expectExpandedTable(doc, 5);
  await table.locator('tr').last().locator('td').last().click();
  await page.keyboard.press('Tab');
  await expectExpandedTable(doc, 6);
}

async function expectExpandedTable(doc, rowCount) {
  const table = doc.locator('table');
  await expect(table.getByRole('row')).toHaveCount(rowCount);
  await expect(table.getByRole('columnheader')).toHaveCount(5);
  await expect(table.locator('tr').nth(2).locator('td').nth(2)).toHaveText('table anchor');
}

async function checkNoteConflict(session, notes) {
  const row = notes.locator('[data-id]').filter({ hasText: 'smoke-note-body' });
  await row.click();
  const doc = notes.locator('[data-doc]');
  await expect(doc.locator('strong').filter({ hasText: 'smoke-note-body' })).toHaveText('smoke-note-body');
  await expectExpandedTable(doc, 6);
  const id = await row.getAttribute('data-id');
  await surgery(session, async ({ shell }) => {
    const remoteBody = '<h1>New Note</h1><p>remote note change</p>';
    await shell.execute(`UPDATE "${NOTE_TABLE}" SET body = ? WHERE id = ?`, [remoteBody, id]);
    await doc.locator('strong').filter({ hasText: 'smoke-note-body' }).click();
    await doc.press('End');
    await session.page.keyboard.insertText(' local edit');
    await expect(notes.getByRole('alert')).toContainText('changed in another window');
    await expect(doc).toContainText('local edit');
    expect(await shell.rows(`SELECT body FROM "${NOTE_TABLE}" WHERE id = ?`, [id])).toEqual([[remoteBody]]);
    await notes.locator(`[data-id="${id}"]`).click({ button: 'right' });
    await session.page.getByRole('menuitem', { name: 'Duplicate', exact: true }).click();
    await expect(notes.getByRole('alert')).toHaveCount(0);
    await expect(doc).toContainText('local edit');
    expect(await shell.rows(`SELECT id FROM "${NOTE_TABLE}" WHERE body LIKE '%local edit%'`)).toHaveLength(1);
  });
}

/**
 * 持久化（ADESK-US-102）：磁盘、系统设置与内置应用的数据写进本地 SQLite 与 OPFS，刷新后还在；
 * 磁盘工具「抹掉」把磁盘恢复成内置内容。本组自己准备前置数据，不依赖别的检查组先跑。
 */
export const persistence = {
  name: 'persistence',
  description: '持久化：终端写的文件、新建文件夹、备忘录、提醒事项与深色外观刷新后还在；抹掉磁盘恢复内置内容',
  keys: [
    'persistence.fileSurvivesReload',
    'persistence.folderSurvivesReload',
    'persistence.settingsSurviveReload',
    'persistence.noteSurvivesReload',
    'persistence.reminderSurvivesReload',
    'persistence.eraseRestoresDisk'
  ],
  async run(session) {
    const { page } = session;
    const {
      win,
      closeAll,
      launch,
      spotlight,
      appears,
      disappears,
      desktopIcon,
      windowShowsText,
      openTerminal,
      runInShell
    } = session.helpers;
    await session.openDesktop();

    /* 前置数据：终端写一个文件，Finder 新建一个文件夹。 */
    await closeAll();
    await openTerminal();
    await runInShell('echo smoke-from-terminal > ~/Desktop/terminal-note.txt');
    await appears(desktopIcon('terminal-note.txt'));
    await page.locator('#dock .di[data-app="finder"]').click();
    await win('finder').last().locator('[data-place="Desktop"]').click();
    await win('finder').last().locator('[data-more]').click();
    await page.locator('#layer-menu .pop .mi', { hasText: 'New Folder' }).click();
    await appears(desktopIcon('untitled folder'));

    /* 内置应用的数据也在库里：新建一条备忘录、一条提醒事项，刷新后还在。 */
    await closeAll();
    await page.locator('#dock .di[data-app="notes"]').click();
    await editNote(session, win('notes'));
    await closeAll();
    await launch('Reminders');
    const reminders = win('reminders');
    const savedReminder = reminders.locator('[data-ri]').filter({ hasText: 'smoke-reminder' });
    await reminders.locator('[data-radd]').click();
    await reminders.locator('[data-rnew]').click();
    await page.keyboard.type('smoke-reminder');
    await page.keyboard.press('Enter');
    await savedReminder.waitFor();
    await closeAll();

    /* 系统设置也在库里：用聚焦搜索切到深色外观，设置在停手 0.4 秒后写回。 */
    await spotlight('dark mode');
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => document.documentElement.dataset.theme === 'dark', undefined, { timeout: 3_000 });
    await page.waitForTimeout(1_000);

    /* 刷新后改动还在（数据在本地 SQLite 与 OPFS 里）；磁盘工具抹掉后回到内置内容。 */
    await session.reloadDesktop();
    const persistence = {
      fileSurvivesReload: await appears(desktopIcon('terminal-note.txt')),
      folderSurvivesReload: await appears(desktopIcon('untitled folder')),
      settingsSurviveReload: await page
        .waitForFunction(() => document.documentElement.dataset.theme === 'dark', undefined, { timeout: 10_000 })
        .then(
          () => true,
          () => false
        )
    };
    await closeAll();
    await page.locator('#dock .di[data-app="notes"]').click();
    persistence.noteSurvivesReload = await windowShowsText('notes', '[data-items]', 'smoke-note-body');
    await checkNoteConflict(session, win('notes'));
    await closeAll();
    await launch('Reminders');
    persistence.reminderSurvivesReload = await appears(savedReminder);
    await closeAll();
    await launch('Disk Utility');
    await win('diskutil').waitFor();
    await win('diskutil').locator('[data-duerase]').click();
    await page.locator('app-erase-panel').getByRole('button', { name: 'Erase', exact: true }).click();
    persistence.eraseRestoresDisk =
      (await disappears(desktopIcon('terminal-note.txt'), 30_000)) &&
      (await appears(desktopIcon('prasenx.txt'), 30_000));

    return { persistence };
  }
};
