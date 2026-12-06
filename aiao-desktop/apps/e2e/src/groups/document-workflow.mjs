import { expect as playwrightExpect } from 'playwright/test';

import { PREFERENCES, surgery } from '../harness/database.mjs';
import { diskText, filePanel, traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });

export const documentWorkflow = {
  name: 'document-workflow',
  description: 'TextEdit 新建保存、另存、关闭取消、批量退出与冲突保护',
  keys: [
    'documentWorkflow.nativeEditorChrome',
    'documentWorkflow.nativeSaveSheet',
    'documentWorkflow.richTextReopens',
    'documentWorkflow.newDocumentSaved',
    'documentWorkflow.reopenedBytesMatch',
    'documentWorkflow.savedPathRestored',
    'documentWorkflow.saveAsKeepsOriginal',
    'documentWorkflow.cancelCloseKeepsDraft',
    'documentWorkflow.discardCloses',
    'documentWorkflow.saveOnClose',
    'documentWorkflow.cancelSaveKeepsDraft',
    'documentWorkflow.concurrentConflict',
    'documentWorkflow.conflictCanSaveCopy',
    'documentWorkflow.quitCancellationIsAtomic',
    'documentWorkflow.keyboardDialogFocus',
    'documentWorkflow.closingWindowKeepsNewFocus',
    'documentWorkflow.beforeUnloadProtectsDraft',
    'documentWorkflow.restartCancellationKeepsSession',
    'documentWorkflow.savedDocumentDoesNotBlockUnload'
  ],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    await helpers.closeAll();
    const editor = () => helpers.win('textedit').last();
    const text = () => editor().locator('[data-te-doc]');
    const panel = filePanel(page);
    const command = async name => {
      await page.getByRole('menuitem', { name: 'File', exact: true }).click();
      await page.getByRole('menuitem', { name, exact: true }).click();
    };
    const prompt = () => page.getByRole('alertdialog', { name: 'Save changes before closing?' });
    const saveOnDesktop = async name => {
      await expect(panel.panel).toBeVisible();
      if (!(await panel.location()).endsWith('Desktop')) {
        await panel.up.click();
        await panel.row('Desktop').dblclick();
      }
      await panel.name.fill(name);
      await panel.confirm.click();
      await expect(panel.panel).toHaveCount(0);
      await expect(editor().getByRole('status')).toContainText('Saved');
    };
    const close = async () => {
      await editor().locator('.tl .c').click();
    };
    const openFile = async name => {
      await helpers.desktopIcon(name).dblclick();
      await expect(editor()).toBeVisible();
      await expect(editor().getByRole('status')).toContainText('Saved');
    };
    const result = traced('document-workflow');
    await helpers.launch('TextEdit');
    const toolbar = editor().getByRole('toolbar', { name: 'Text formatting' });
    await expect(toolbar.getByRole('button', { name: 'Underline', exact: true })).toBeVisible();
    await expect(editor().locator('[data-te-ruler]')).toBeVisible();
    result.nativeEditorChrome = await text().evaluate(
      element => getComputedStyle(element).backgroundColor === 'rgb(255, 255, 255)'
    );
    await text().click();
    await expect(text()).toHaveCSS('outline-style', 'none');
    await text().fill('新建文档 🌏\n第二行');
    await text().press('ControlOrMeta+s');
    await expect(panel.panel.getByRole('button', { name: 'Desktop', exact: true })).toBeVisible();
    await expect(panel.panel.getByLabel('File Format:')).toBeVisible();
    await expect(panel.name).toBeFocused();
    await panel.panel.getByRole('button', { name: 'Show fewer options' }).click();
    await expect(panel.list).toBeHidden();
    await panel.panel.getByRole('button', { name: 'Show more options' }).click();
    await expect(panel.list).toBeVisible();
    await expect(panel.panel).toHaveCSS('border-radius', '16px');
    const [cancelSaveButton, saveButton] = await panel.panel
      .locator('[data-fp-cancel], [data-fp-confirm]')
      .evaluateAll(buttons => buttons.map(button => button.getBoundingClientRect().left));
    expect(cancelSaveButton).toBeLessThan(saveButton);
    result.nativeSaveSheet = true;
    await saveOnDesktop('document-workflow.txt');
    result.savedDocumentDoesNotBlockUnload = await page.evaluate(() =>
      window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
    );
    result.newDocumentSaved = (await diskText(session, 'document-workflow.txt')) === '新建文档 🌏\n第二行';
    const layoutKey = `windows:layout:${await page.evaluate(() => sessionStorage.getItem('aiao-desktop:tab-id'))}`;
    await surgery(session, async db => {
      await expect
        .poll(async () => {
          const rows = await db.shell.rows(`SELECT "value" FROM "${PREFERENCES}" WHERE "key" = ?`, [layoutKey]);
          const layout = rows[0] ? JSON.parse(rows[0][0]) : null;
          return layout?.windows.find(item => item.appId === 'textedit')?.options.nodePath;
        })
        .toEqual(['Users', 'stevejobs', 'Desktop', 'document-workflow.txt']);
    });
    await page.reload({ waitUntil: 'load' });
    await expect(editor()).toBeVisible();
    await expect(editor().getByRole('status')).toContainText('Saved');
    result.savedPathRestored =
      (await editor().getAttribute('aria-label')) === 'document-workflow.txt' &&
      (await text().innerText()) === '新建文档 🌏\n第二行';
    const launchpad = page.locator('#dock .di[data-app="launchpad"]');
    const lastWindow = page.locator('.win[data-app="textedit"]');
    await lastWindow.locator('.tl .c').evaluate(button => button.focus());
    await close();
    const closingWindow = lastWindow.and(page.locator('.closing'));
    await closingWindow.evaluate(frame => {
      if (!frame.isConnected) throw new Error('The TextEdit close animation ended before focusing Launchpad');
      const anchor = document.querySelector('#dock .di[data-app="launchpad"]');
      anchor.focus();
      if (document.activeElement !== anchor) throw new Error('Could not focus Launchpad during close');
      frame.focus();
      if (document.activeElement !== anchor) throw new Error('The closing window reclaimed focus');
      frame.querySelector('.tl .c').focus();
      if (document.activeElement !== anchor) throw new Error('A control in the closing window reclaimed focus');
    });
    await expect(lastWindow).toHaveCount(0);
    await expect(launchpad).toBeFocused();
    result.closingWindowKeepsNewFocus = true;
    await openFile('document-workflow.txt');
    result.reopenedBytesMatch = (await text().innerText()) === '新建文档 🌏\n第二行';

    await text().fill('副本内容');
    await command('Save As…');
    await saveOnDesktop('document-copy.txt');
    result.saveAsKeepsOriginal =
      (await diskText(session, 'document-workflow.txt')) === '新建文档 🌏\n第二行' &&
      (await diskText(session, 'document-copy.txt')) === '副本内容';
    await text().fill('keep draft');
    result.beforeUnloadProtectsDraft = !(await page.evaluate(() =>
      window.dispatchEvent(new Event('beforeunload', { cancelable: true }))
    ));
    await page.getByRole('menuitem', { name: 'Apple', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Restart…', exact: true }).click();
    /* 重启现在是两步式（macOS 语义）：确认面板里点 Restart 才拆会话。 */
    await page.getByRole('button', { name: 'Restart', exact: true }).click();
    await expect(prompt()).toBeVisible();
    await prompt().getByRole('button', { name: 'Cancel', exact: true }).click();
    result.restartCancellationKeepsSession =
      (await page.locator('#boot').count()) === 0 && (await text().innerText()) === 'keep draft';
    await close();
    const closeAlert = prompt();
    await expect(closeAlert).toBeVisible();
    await expect(closeAlert.getByRole('heading')).toHaveCSS('text-align', 'center');
    const [discard, cancel, save] = await closeAlert
      .getByRole('button')
      .evaluateAll(buttons =>
        buttons.map(button => ({ label: button.textContent.trim(), left: button.getBoundingClientRect().left }))
      );
    expect([discard.label, cancel.label, save.label]).toEqual(['Don’t Save', 'Cancel', 'Save Changes']);
    expect(discard.left).toBeLessThan(cancel.left);
    expect(cancel.left).toBeLessThan(save.left);
    await expect(closeAlert.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    result.keyboardDialogFocus = await page.evaluate(() => Boolean(document.activeElement?.closest('.te-dialog')));
    await page.keyboard.press('Escape');
    await expect(prompt()).toHaveCount(0);
    result.cancelCloseKeepsDraft = (await text().innerText()) === 'keep draft';
    await close();
    await prompt().getByRole('button', { name: 'Don’t Save', exact: true }).click();
    await expect(helpers.win('textedit')).toHaveCount(0);
    result.discardCloses = (await diskText(session, 'document-copy.txt')) === '副本内容';

    await helpers.launch('TextEdit');
    await text().fill('save on close');
    await close();
    await prompt().getByRole('button', { name: 'Save Changes', exact: true }).click();
    await expect(panel.panel).toBeVisible();
    await panel.cancel.click();
    await expect(panel.panel).toHaveCount(0);
    result.cancelSaveKeepsDraft = (await text().innerText()) === 'save on close';
    await close();
    await prompt().getByRole('button', { name: 'Save Changes', exact: true }).click();
    await expect(panel.panel).toBeVisible();
    await panel.up.click();
    await panel.row('Desktop').dblclick();
    await panel.name.fill('document-close.txt');
    await panel.confirm.click();
    await expect(helpers.win('textedit')).toHaveCount(0);
    result.saveOnClose = (await diskText(session, 'document-close.txt')) === 'save on close';

    await helpers.launch('TextEdit');
    await text().fill('格式 🌏');
    await expect(editor()).toHaveAttribute('aria-label', /Edited/);
    await text().press('ControlOrMeta+a');
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe('格式 🌏');
    await editor().getByRole('button', { name: 'Bold', exact: true }).click();
    await expect(text().locator('b, strong, [style*="font-weight"]')).toHaveText('格式 🌏');
    await text().press('ControlOrMeta+s');
    await expect(panel.name).toBeFocused();
    const sheet = page.getByRole('dialog', { name: 'Save — TextEdit' });
    await sheet.getByRole('button', { name: 'Desktop', exact: true }).click();
    await sheet.getByRole('button', { name: 'New Folder', exact: true }).click();
    const folder = sheet.getByRole('textbox', { name: 'Name of new folder:' });
    await expect(folder).toBeFocused();
    await folder.fill('TextEdit documents');
    await folder.press('Enter');
    await expect(panel.where).toContainText('TextEdit documents');
    await sheet.getByRole('button', { name: 'Tags:' }).click();
    await sheet.getByRole('button', { name: 'Red', exact: true }).click();
    await panel.name.fill('document-rich');
    await panel.name.press('Enter');
    await expect(editor().getByRole('status')).toContainText('Saved');
    const savedHtml = await diskText(session, 'document-rich.html');
    expect(savedHtml).toContain('格式 🌏');
    expect(savedHtml).toMatch(/<b>|font-weight: bold/);
    await expect
      .poll(() =>
        surgery(session, async db => {
          const rows = await db.shell.rows(`SELECT "value" FROM "${PREFERENCES}" WHERE "key" = ?`, ['finder:tags']);
          const tags = rows[0] ? JSON.parse(rows[0][0]) : {};
          return tags['Users/stevejobs/Desktop/TextEdit documents/document-rich.html'];
        })
      )
      .toEqual(['red']);
    await text().press('ControlOrMeta+Shift+s');
    await expect(panel.where).toContainText('TextEdit documents');
    await panel.name.press('Enter');
    const replace = sheet.getByRole('alertdialog');
    await expect(replace.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(panel.name).toBeFocused();
    await expect(panel.name).toHaveValue('document-rich.html');
    await page.keyboard.press('Escape');
    expect(await diskText(session, 'document-rich.html')).toBe(savedHtml);
    await close();
    await expect(helpers.win('textedit')).toHaveCount(0);
    await helpers.launch('TextEdit');
    await command('Open…');
    await expect(page.getByRole('dialog', { name: 'Open — TextEdit' })).toBeVisible();
    await expect(panel.list).toBeFocused();
    if (!(await panel.location()).endsWith('Desktop')) {
      await panel.up.click();
      await panel.row('Desktop').dblclick();
    }
    await panel.row('TextEdit documents').dblclick();
    await panel.row('document-rich.html').dblclick();
    await expect(editor().getByRole('status')).toContainText('Saved');
    await expect(text().locator('b, strong, [style*="font-weight"]')).toHaveText('格式 🌏');
    await text().press('ControlOrMeta+f');
    const search = editor().getByRole('searchbox', { name: 'Find', exact: true });
    await expect(search).toBeFocused();
    await search.fill('格式');
    await search.press('Enter');
    await expect.poll(() => page.evaluate(() => window.getSelection()?.toString())).toBe('格式');
    await expect(editor().getByRole('status')).toContainText('Saved');
    result.richTextReopens = true;
    await helpers.closeAll();
    await expect(helpers.win('textedit')).toHaveCount(0);

    await openFile('document-workflow.txt');
    const first = helpers.win('textedit').first();
    await text().fill('first writer');
    await openFile('document-workflow.txt');
    const second = helpers.win('textedit').last();
    await second.locator('[data-te-doc]').fill('second writer');
    await first.locator('[data-te-doc]').press('ControlOrMeta+s');
    await expect(first.getByRole('status', { includeHidden: true })).toContainText('Saved');
    await second.locator('[data-te-doc]').press('ControlOrMeta+s');
    await expect(second.getByRole('alert')).toContainText('changed in another window');
    result.concurrentConflict =
      (await diskText(session, 'document-workflow.txt')) === 'first writer' &&
      (await second.locator('[data-te-doc]').innerText()) === 'second writer';
    await second.locator('[data-te-doc]').press('ControlOrMeta+Shift+s');
    await saveOnDesktop('document-conflict.txt');
    result.conflictCanSaveCopy = (await diskText(session, 'document-conflict.txt')) === 'second writer';

    await first.locator('[data-te-doc]').fill('first dirty');
    await second.locator('[data-te-doc]').fill('second dirty');
    await page.getByRole('menuitem', { name: 'TextEdit', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Quit TextEdit', exact: false }).click();
    await expect(prompt()).toBeVisible();
    await prompt().getByRole('button', { name: 'Don’t Save', exact: true }).click();
    await expect(prompt()).toBeVisible();
    await prompt().getByRole('button', { name: 'Cancel', exact: true }).click();
    await expect(helpers.win('textedit')).toHaveCount(2);
    result.quitCancellationIsAtomic =
      (await first.locator('[data-te-doc]').innerText()) === 'first dirty' &&
      (await second.locator('[data-te-doc]').innerText()) === 'second dirty';
    return { documentWorkflow: result };
  }
};
