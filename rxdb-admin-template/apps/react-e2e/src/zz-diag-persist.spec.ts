import { expect, test, type Page } from '@playwright/test';
import { createCategory, resetE2eState } from './e2e-utils.js';

// 临时诊断：workbench.spec.ts:25 刷新后丢数据，分步骤定位是哪一次载入丢的。诊断完删除。
async function settledRows(page: Page): Promise<'rows' | 'no-rows-after-12s'> {
  return page
    .waitForFunction(
      () => {
        const canvas = document.querySelector('[data-testid="entity-shell"] canvas') as
          | (HTMLCanvasElement & { __vtable__?: { records?: unknown[] } })
          | null;
        return (canvas?.__vtable__?.records?.length ?? 0) > 0;
      },
      undefined,
      { timeout: 12000 }
    )
    .then(
      () => 'rows' as const,
      () => 'no-rows-after-12s' as const
    );
}

async function openCategories(page: Page): Promise<void> {
  await page.getByRole('link', { name: '打开工作台', exact: true }).click();
  await page.getByTestId('admin-menu').getByRole('link', { name: '资产分类' }).click();
}

type Variant = 'V1-goto-reload';
const variants: Variant[] = ['V1-goto-reload'];

test.describe('diag', () => {
  test.beforeEach(async ({ page }) => {
    await resetE2eState(page);
  });

  for (const variant of variants)
    test(`persist ${variant}`, async ({ page }) => {
      const log: string[] = [];
      page.on('console', message => {
        if (message.text().startsWith('[idb]')) log.push(message.text());
      });
      await page.addInitScript(() => {
        const load = Math.random().toString(36).slice(2, 6);
        const start = performance.now();
        const stamp = () => `${load}@${Math.round(performance.now() - start)}ms ${location.pathname}`;
        const open = indexedDB.open.bind(indexedDB);
        indexedDB.open = (name: string, version?: number) => {
          console.log(`[idb] ${stamp()} open ${name.slice(0, 6)} v${version ?? ''}`);
          return open(name, version);
        };
        const deleteDatabase = indexedDB.deleteDatabase.bind(indexedDB);
        indexedDB.deleteDatabase = (name: string) => {
          console.log(`[idb] ${stamp()} DELETE ${name}`);
          return deleteDatabase(name);
        };
        const transaction = IDBDatabase.prototype.transaction;
        IDBDatabase.prototype.transaction = function (this: IDBDatabase, stores: string | string[], mode?: IDBTransactionMode, options?: IDBTransactionOptions) {
          if (mode === 'readwrite') console.log(`[idb] ${stamp()} rw ${this.name.slice(0, 6)} [${Array.from(typeof stores === 'string' ? [stores] : stores).join(',')}]`);
          return transaction.call(this, stores, mode, options);
        } as typeof IDBDatabase.prototype.transaction;
        addEventListener('pagehide', event => console.log(`[idb] ${stamp()} pagehide persisted=${(event as PageTransitionEvent).persisted}`));
      });
      await page.goto('/');
      await openCategories(page);
      await createCategory(page, '首页持久化分类');
      await page.waitForTimeout(1000);
      if (variant === 'V1-goto-reload') {
        await page.goto('/');
        await page.reload();
        await openCategories(page);
      } else {
        await page.goto('/');
        await page.reload();
        await page.waitForTimeout(3000);
        await openCategories(page);
      }
      const outcome = await settledRows(page);
      const loads = new Map<string, { first: number; last: number; rw: Map<string, number>; opens: number }>();
      for (const line of log) {
        const match = /^\[idb\] (\w+)@(\d+)ms \S+ (\w+)(?: \S+)?(?: \[(.*)\])?/.exec(line);
        if (!match) continue;
        const [, id, ms, op, stores] = match;
        const entry = loads.get(id) ?? { first: Number(ms), last: Number(ms), rw: new Map(), opens: 0 };
        entry.last = Number(ms);
        if (op === 'open') entry.opens += 1;
        if (op === 'rw') entry.rw.set(stores ?? '', (entry.rw.get(stores ?? '') ?? 0) + 1);
        loads.set(id, entry);
      }
      const summary = [...loads].map(
        ([id, entry]) =>
          `${id} ${entry.first}-${entry.last}ms opens=${entry.opens} rw=${JSON.stringify(Object.fromEntries(entry.rw))}`
      );
      console.log(`[diag] ${variant} outcome=${outcome} | ${summary.join(' | ')}`);
      expect(outcome).toBe('rows');
    });
});
