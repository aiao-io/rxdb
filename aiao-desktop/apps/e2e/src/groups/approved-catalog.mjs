import { expect } from 'playwright/test';

import { createApprovedCatalogArtifact } from '../fixtures/approved-catalog.mjs';
import { PREFERENCES, surgery } from '../harness/database.mjs';
import { diskCount, diskText } from '../harness/host-calls.mjs';
import { standinProbe } from '../harness/standin.mjs';

const id = 'catalog:editor';
const name = 'Approved Editor';
const release = {
  id,
  name,
  bundleId: 'io.example.editor',
  version: '1.0.0',
  url: 'https://vscode.aiao.io/releases/1.0.0/editor/',
  summary: 'Previously installed application.',
  capabilities: ['window'],
  allow: [],
  readyTimeout: 10000
};

async function seedInstallation(session, fixture) {
  const records = {
    'apps:approved-catalog': { digest: fixture.sha256, contents: fixture.contents },
    'apps:installed': { version: 1, apps: [{ id, version: release.version, previous: null }] }
  };
  await surgery(session, async db => {
    for (const [key, value] of Object.entries(records)) {
      await db.shell.execute(
        `INSERT INTO "${PREFERENCES}" ("key", value, createdAt, updatedAt) VALUES (?, ?, datetime('now'), datetime('now'))`,
        [key, JSON.stringify(value)]
      );
    }
  });
}

export const approvedCatalog = {
  name: 'approved-catalog',
  description: '此前安装的批准应用仍能恢复、打开并从启动台卸载',
  standins: ['aiao-code'],
  keys: ['approvedCatalog.offlineAndReloadKeepInstallation', 'approvedCatalog.uninstallKeepsUserAndRemoteData'],
  async run(session, server) {
    const { page, helpers } = session;
    const fixture = await createApprovedCatalogArtifact({ source: session.distRoot, releases: [release] });
    try {
      server.switchTo(fixture.root);
      await session.openDesktop();
      await helpers.win('finder').locator('[data-place="Desktop"]').click();
      await helpers
        .win('finder')
        .locator('input[type="file"]')
        .setInputFiles([{ name: 'catalog-user.txt', mimeType: 'text/plain', buffer: Buffer.from('user data stays') }]);
      await expect(helpers.win('finder').locator('[role="option"][data-name="catalog-user.txt"]')).toHaveAttribute(
        'aria-selected',
        'true'
      );
      await page.goto('about:blank');
      await seedInstallation(session, fixture);
      await session.context.route(`${session.origin}/approved-apps.json`, route => route.abort());
      await session.openDesktop();
      expect(await diskText(session, 'catalog-user.txt')).toBe('user data stays');
      await helpers.win('finder').locator('[data-place="Applications"]').click();
      await expect(helpers.win('finder').locator(`[role="option"][data-name="${name}.app"]`)).toBeVisible();
      await helpers.launch(name);
      const editor = helpers.win(id);
      await expect(editor.locator('[data-webapp-state="ready"]')).toBeVisible();
      await (await standinProbe(page).frame()).evaluate(() => localStorage.setItem('catalog-remote-data', 'keep'));
      await editor.locator('.tl .c').click();
      const close = page.locator('[data-catalog-close-confirm]');
      await close.getByRole('button', { name: 'Close Window', exact: true }).click();
      await expect(editor).toHaveCount(0);

      await page.locator('#dock .di[data-app="launchpad"]').click();
      const launchpad = page.getByRole('dialog', { name: 'Launchpad' });
      await launchpad.getByRole('textbox', { name: 'Search Launchpad' }).fill(name);
      const tile = launchpad.getByRole('button', { name, exact: true });
      await tile.click({ button: 'right' });
      await page.getByRole('menuitem', { name: 'Delete', exact: true }).click();
      const dialog = launchpad.getByRole('alertdialog');
      await expect(dialog.getByRole('button', { name: 'Cancel', exact: true })).toBeFocused();
      await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
      await expect(tile).toHaveCount(0);
      await expect.poll(() => diskCount(session, `${name}.app`)).toBe(0);
      expect(await diskText(session, 'catalog-user.txt')).toBe('user data stays');
      const origin = new URL(release.url).origin;
      await session.context.route(`${origin}/catalog-data-check`, route =>
        route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Data check</title>' })
      );
      const remote = await session.openPage();
      await remote.goto(`${origin}/catalog-data-check`);
      expect(await remote.evaluate(() => localStorage.getItem('catalog-remote-data'))).toBe('keep');
      await remote.close();
      return { approvedCatalog: { offlineAndReloadKeepInstallation: true, uninstallKeepsUserAndRemoteData: true } };
    } finally {
      server.switchTo(session.distRoot);
      await fixture.dispose();
    }
  }
};
