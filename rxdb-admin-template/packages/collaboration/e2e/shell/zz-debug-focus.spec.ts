import { expect, test } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import { createRecord, createTask, enterWorkbench, login, pushDialog, syncAction } from '../support/index.js';

// 临时调试（不提交）：打开推送弹窗之后焦点的每一次移动
test('debug push dialog focus', async ({ page }) => {
  const fixture = await roleFixture(page.request);
  await login(page, fixture.accounts.editor);
  await enterWorkbench(page);
  await createTask(page, '焦点调试');
  await createRecord(page, '资产分类', { 分类名: '办公' });
  await page.evaluate(() => {
    const w = window as unknown as { __log: string[] };
    w.__log = [];
    const name = (n: EventTarget | null) => {
      const e = n as HTMLElement | null;
      if (!e || !e.tagName) return String(n);
      return `${e.tagName.toLowerCase()}${e.dataset?.['testid'] ? `[${e.dataset['testid']}]` : ''}${e.getAttribute('aria-label') ? `(${e.getAttribute('aria-label')})` : ''}${e.isConnected ? '' : '{detached}'}`;
    };
    const t0 = performance.now();
    document.addEventListener('focusin', ev => w.__log.push(`${Math.round(performance.now() - t0)} in ${name(ev.target)}`), true);
    document.addEventListener('focusout', ev => w.__log.push(`${Math.round(performance.now() - t0)} out ${name(ev.target)} -> ${name((ev as FocusEvent).relatedTarget)}`), true);
    new MutationObserver(records => {
      for (const r of records)
        for (const n of r.removedNodes)
          if (n instanceof HTMLElement && n.querySelector?.('[data-testid="my-changes-message"]'))
            w.__log.push(`${Math.round(performance.now() - t0)} removed subtree with message: ${name(n)}`);
    }).observe(document.body, { childList: true, subtree: true });
  });
  await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
  await syncAction(page).click();
  await expect(pushDialog(page).getByTestId('my-changes-list')).toBeVisible();
  await page.waitForTimeout(3000);
  const log = await page.evaluate(() => (window as unknown as { __log: string[] }).__log);
  console.log('FOCUSLOG\n' + log.join('\n'));
  console.log('ACTIVE', await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 200)));
});
