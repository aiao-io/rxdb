import AxeBuilder from '@axe-core/playwright';
import { expect } from 'playwright/test';

const APP_IDS = ['notes', 'freeform', 'vscode', 'photos', 'saltline', 'reminders'];

export const appStore = {
  name: 'app-store',
  description: '预装应用的获取状态、商店详情、开源鸣谢与直接打开',
  keys: ['appStore.acquired', 'appStore.details', 'appStore.opensInstalledApp'],
  async run(session) {
    const { page, helpers } = session;
    await session.openDesktop();
    await helpers.closeAll();
    await page.getByRole('menuitem', { name: 'Apple', exact: true }).click();
    await page.getByRole('menuitem', { name: 'App Store…', exact: true }).click();
    const store = helpers.win('appstore');
    const row = id => store.locator(`[data-store-app="${id}"]`);
    const back = store.getByRole('button', { name: 'Back', exact: true });
    const detail = store.locator('app-store-detail');
    const search = store.getByRole('searchbox', { name: 'Search Apps' });
    await expect(store.getByRole('heading', { name: 'Discover', exact: true })).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).include('app-app-store').analyze();
    expect(violations.flatMap(violation => violation.nodes.map(node => [violation.id, node.target]))).toEqual([]);
    await expect(store.getByText('Demo Store', { exact: true })).toHaveCount(0);
    await expect(store.getByRole('button', { name: 'Approved Apps', exact: true })).toHaveCount(0);
    await expect(store.getByText('Acquired', { exact: true })).toHaveCount(APP_IDS.length);
    for (const id of APP_IDS) {
      const app = row(id);
      const link = app.getByRole('button');
      await link.click();
      await expect(detail.getByText('Acquired', { exact: true })).toBeVisible();
      await expect(store.getByRole('heading', { name: 'Preview', exact: true })).toBeVisible();
      const screenshot = store.locator('figure img');
      await screenshot.scrollIntoViewIfNeeded();
      await expect.poll(() => screenshot.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
      await expect(store.getByRole('heading', { name: 'Information', exact: true })).toBeVisible();
      await expect(store.getByRole('heading', { name: 'Open Source Acknowledgements', exact: true })).toBeVisible();
      await back.click();
      await expect(link).toBeFocused();
    }
    await search.fill('freeform');
    await row('freeform')
      .getByRole('button', { name: /^Freeform\b/ })
      .click();
    const drawnix = store.getByRole('link', { name: 'Drawnix', exact: true });
    await expect(drawnix).toHaveAttribute('href', 'https://github.com/plait-board/drawnix');
    await back.click();
    await expect(search).toHaveValue('freeform');
    await expect(row('notes')).toHaveCount(0);
    await search.fill('notes');
    await row('notes')
      .getByRole('button', { name: /^Notes\b/ })
      .click();
    await expect(store.getByRole('link', { name: 'Tiptap', exact: true })).toBeVisible();
    await store.getByRole('button', { name: 'Open', exact: true }).click();
    await expect(helpers.win('notes').locator('app-notes')).toBeVisible();
    return { appStore: { acquired: true, details: true, opensInstalledApp: true } };
  }
};
