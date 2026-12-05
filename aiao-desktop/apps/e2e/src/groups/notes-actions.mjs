import { expect as playwrightExpect } from 'playwright/test';

import { surgery } from '../harness/database.mjs';
import { traced } from '../harness/host-calls.mjs';

const expect = playwrightExpect.configure({ timeout: 15_000 });
const TABLE = 'desktop$note';

export const notesActions = {
  name: 'notes-actions',
  description: 'Notes 置顶与取消置顶写入本地 SQLite',
  keys: ['notesActions.pinPersists', 'notesActions.unpinPersists', 'notesActions.searchAndClear'],
  async run(session) {
    const { closeAll, launch, win } = session.helpers;
    await session.openDesktop();
    await closeAll();
    await launch('Notes');
    const window = win('notes');
    const rows = () => window.locator('[data-id]');
    await expect(window).toBeVisible();
    const result = traced('notes-actions');
    const note = rows().filter({ hasText: 'Window shadow recipe' });
    await expect(note).toHaveCount(1);
    const search = window.getByRole('textbox', { name: 'Search notes' });
    const initialCount = await rows().count();
    for (const query of ['WINDOW SHADOW RECIPE', 'hairline that defines the edge']) {
      await search.fill(query);
      await expect(rows()).toHaveCount(1);
      await expect(note).toBeVisible();
    }
    await search.fill('missing-note-73392');
    await expect(rows()).toHaveCount(0);
    await search.fill('');
    await expect(rows()).toHaveCount(initialCount);
    result.searchAndClear = true;
    await note.click();
    await window.locator('[data-pin]').click();
    result.pinPersists =
      (
        await surgery(session, db =>
          db.shell.rows(`SELECT pinned FROM "${TABLE}" WHERE title = ?`, ['Window shadow recipe'])
        )
      )?.[0]?.[0] === 1;
    await expect(rows().filter({ hasText: 'Window shadow recipe' })).toHaveCount(1);
    await window.locator('[data-pin]').click();
    result.unpinPersists =
      (
        await surgery(session, db =>
          db.shell.rows(`SELECT pinned FROM "${TABLE}" WHERE title = ?`, ['Window shadow recipe'])
        )
      )?.[0]?.[0] === 0;
    await closeAll();
    return { notesActions: result };
  }
};
