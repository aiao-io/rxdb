import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import type { TaskEntry } from '../../src/client/task-ledger.js';
import { legacyLedgerKey, legacyLedgerValue, legacyTaskEntry } from '../../src/client/task-ledger.v1.testing.js';
import { testPointsKey } from '../../src/client/test-points.js';
import { roleFixture } from '../fixtures.js';
import {
  act,
  bilingual,
  branchChip,
  createRecord,
  createTask,
  enterWorkbench,
  expectList,
  freshOtp,
  gate,
  login,
  logout,
  openBranch,
  openView,
  pushBranch,
  state,
  t
} from '../support/index.js';

const branchPrefix = 'admin-collaboration-branch-v1:';
const branchRow = (page: Page, id: string) =>
  page.getByTestId('branch-menu').locator(`[data-testid="branch-menu-item"][data-branch-id="${id}"]`);

async function reenter(page: Page): Promise<void> {
  await page.reload();
  await enterWorkbench(page);
}

async function published(page: Page, name: string): Promise<void> {
  await createTask(page, name);
  await createRecord(page, '资产分类', { 分类名: `${name}的原版` });
  await pushBranch(page);
}

async function oldEntries(page: Page, userId: string) {
  const entries = await page.evaluate(
    prefix =>
      Object.keys(localStorage)
        .filter(key => key.startsWith(prefix))
        .map(key => JSON.parse(localStorage.getItem(key)!) as TaskEntry),
    branchPrefix
  );
  return entries
    .filter(entry => entry.registered && entry.context.userId === userId)
    .map(entry => ({
      ...legacyTaskEntry(
        entry.context,
        { name: entry.name, base: entry.base, head: entry.remoteHead },
        entry.branchId,
        entry.uploads
      ),
      locked: entry.locked,
      verifiedAt: entry.verifiedAt
    }));
}

/** 在下次加载前写入旧账本。`drop` 指定原本没有新格式条目的分支。 */
async function stageOldLedger(page: Page, userId: string, raw: string, drop: readonly string[], removeLoaded = false) {
  const key = legacyLedgerKey(userId);
  const flag = `legacy-upgrade-installed:${randomUUID()}`;
  await page.addInitScript(
    ({ key, flag, raw, drop, prefix, userId, removeLoaded }) => {
      if (sessionStorage.getItem(flag)) return;
      sessionStorage.setItem(flag, 'true');
      if (removeLoaded) {
        const loaded = 'admin-collaboration-space-loaded-v1:';
        for (const name of Object.keys(localStorage))
          if (name.startsWith(loaded + JSON.stringify([userId]).slice(0, -1) + ',')) localStorage.removeItem(name);
      }
      for (const name of Object.keys(localStorage)) {
        if (!name.startsWith(prefix)) continue;
        const entry = JSON.parse(localStorage.getItem(name)!) as TaskEntry;
        if (entry.context.userId === userId && drop.includes(entry.context.taskId)) localStorage.removeItem(name);
      }
      localStorage.setItem(key, raw);
    },
    { key, flag, raw, drop, prefix: branchPrefix, userId, removeLoaded }
  );
}

test('升级核对中关闭标签页，恢复原分支与修改（ADMIN-US-274 AC#5）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '甲');
  await published(page, '乙');
  await createRecord(page, '资产分类', { 分类名: '未推送的乙' });
  const old = await oldEntries(page, account.id);
  await stageOldLedger(
    page,
    account.id,
    legacyLedgerValue(old),
    old.map(entry => entry.context.taskId)
  );
  await page.addInitScript(key => {
    Reflect.set(globalThis, key, {
      'legacy-upgrade-counted': () => {
        sessionStorage.setItem('legacy-upgrade-stopped', 'true');
        return new Promise<void>(() => undefined);
      }
    });
  }, testPointsKey);
  await page.reload();
  await page.waitForFunction(() => sessionStorage.getItem('legacy-upgrade-stopped') === 'true');
  await expect(gate(page)).toBeVisible();
  const context = page.context();
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('/');
  await enterWorkbench(reopened);
  await expect(gate(reopened)).toHaveCount(0);
  await expect(branchChip(reopened)).toContainText('乙');
  await expectList(reopened, '资产分类', 'name', ['乙的原版', '未推送的乙']);
  await branchChip(reopened).click();
  for (const entry of old) await expect(branchRow(reopened, entry.context.taskId)).toHaveCount(1);
});

test('稍后写入的旧账本只补新分支（ADMIN-US-274 AC#6）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '甲的新名称');
  const [first] = await oldEntries(page, account.id);
  await stageOldLedger(page, account.id, legacyLedgerValue([first]), [first.context.taskId]);
  await reenter(page);
  await published(page, '后来出现的乙');
  const second = (await oldEntries(page, account.id)).find(entry => entry.name === '后来出现的乙')!;
  await stageOldLedger(page, account.id, legacyLedgerValue([{ ...first, name: '旧名称' }, second]), [
    second.context.taskId
  ]);
  await reenter(page);
  await branchChip(page).click();
  await expect(branchRow(page, first.context.taskId)).toContainText('甲的新名称');
  await expect(branchRow(page, second.context.taskId)).toContainText('后来出现的乙');
});

test('损坏记录找回唯一匹配的分支，歧义分支可导出（ADMIN-US-274 AC#7）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  const scope = fixture.workbench;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '甲');
  await published(page, '乙');
  await published(page, '丙');
  const original = await oldEntries(page, account.id);
  const jia = original.find(entry => entry.name === '甲')!;
  const yi = original.find(entry => entry.name === '乙')!;
  const bing = original.find(entry => entry.name === '丙')!;
  await createRecord(page, '资产分类', { 分类名: '丙的第一份' });
  await openBranch(page, '甲');
  await page.evaluate(
    ({ prefix, id }) => {
      const key = Object.keys(localStorage).find(name => name.startsWith(prefix) && name.endsWith(`,"${id}"]`));
      if (!key) throw new Error('Missing branch ledger');
      localStorage.removeItem(key);
    },
    { prefix: branchPrefix, id: bing.context.taskId }
  );
  await reenter(page);
  await openBranch(page, '丙');
  await createRecord(page, '资产分类', { 分类名: '丙的第二份' });
  await openBranch(page, '甲');
  await createRecord(page, '资产分类', { 分类名: '甲保留' });
  const ding = randomUUID();
  const { head } = await state(page, fixture, scope);
  await act(page, scope, { type: 'task', id: ding, name: '丁', expectedHead: head });
  const damaged = '[{"context":';
  await stageOldLedger(
    page,
    account.id,
    damaged,
    original.map(entry => entry.context.taskId)
  );
  await reenter(page);
  await expectList(page, '资产分类', 'name', ['甲的原版', '甲保留']);
  await branchChip(page).click();
  await expect(branchRow(page, jia.context.taskId)).toContainText(t('未推送 {v0}', { v0: 1 }));
  await expect(branchRow(page, yi.context.taskId)).not.toContainText(t('未取回'));
  await expect(branchRow(page, ding)).toContainText(t('未取回'));
  await expect(branchRow(page, bing.context.taskId)).toContainText(t('{v0} 份未认领副本', { v0: 2 }));
  await expect(branchRow(page, bing.context.taskId)).toHaveAttribute('aria-disabled', 'true');
  const download = page.waitForEvent('download');
  await page.getByTestId('branch-export-legacy').click();
  const file = await download;
  const csv = await readFile((await file.path())!, 'utf8');
  expect(csv).toContain('丙的第一份');
  expect(csv).toContain('丙的第二份');
  expect(await page.evaluate(key => localStorage.getItem(key), legacyLedgerKey(account.id))).toBe(damaged);
});

test('身份有效时从旧账本离线恢复分支（ADMIN-US-274 AC#8）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '旧账本可离线');
  await createRecord(page, '资产分类', { 分类名: '断网前的修改' });
  await openView(page, '我的修改');
  await expect(page.locator('.collaboration[data-offline-ready]')).toHaveAttribute('data-offline-ready', 'true', {
    timeout: 30_000
  });
  const old = await oldEntries(page, account.id);
  await stageOldLedger(
    page,
    account.id,
    legacyLedgerValue(old),
    old.map(entry => entry.context.taskId),
    true
  );
  const cloud: string[] = [];
  page.on('request', request => {
    if (/\/rest\/v1\/|\/commands\b/.test(new URL(request.url()).pathname)) cloud.push(request.url());
  });
  await page.context().setOffline(true);
  try {
    await reenter(page);
    await expect(branchChip(page)).toContainText('旧账本可离线');
    await expectList(page, '资产分类', 'name', ['旧账本可离线的原版', '断网前的修改']);
    expect(cloud).toEqual([]);
  } finally {
    await page.context().setOffline(false);
  }
});

test('已退出的旧账本仅在原账号重新验证后恢复（ADMIN-US-274 AC#9、AC#10）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '原账号的分支');
  await createRecord(page, '资产分类', { 分类名: '仅原账号可见的修改' });
  const old = await oldEntries(page, account.id);
  const raw = legacyLedgerValue(old.map(entry => ({ ...entry, locked: true })));
  await logout(page);
  await stageOldLedger(
    page,
    account.id,
    raw,
    old.map(entry => entry.context.taskId)
  );
  await page.reload();
  await expect(page.getByTestId('space-page')).toHaveCount(0);
  const key = legacyLedgerKey(account.id);
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(raw);

  await login(page, fixture.accounts.merger);
  await enterWorkbench(page);
  await expect(branchChip(page)).not.toContainText('原账号的分支');
  await branchChip(page).click();
  await expect(branchRow(page, old[0].context.taskId)).toHaveCount(0);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBe(raw);
  await logout(page);

  await login(page, await freshOtp(page.request, account));
  await enterWorkbench(page);
  await expect(branchChip(page)).toContainText('原账号的分支');
  await expectList(page, '资产分类', 'name', ['原账号的分支的原版', '仅原账号可见的修改']);
  expect(await page.evaluate(name => localStorage.getItem(name), key)).toBeNull();
});

test('损坏旧账本的分支列表联网后恢复（ADMIN-US-274 AC#7 离线）', bilingual, async ({ page }) => {
  const fixture = await roleFixture(page.request, 0, 'none');
  const account = fixture.accounts.editor;
  await login(page, account);
  await enterWorkbench(page);
  await published(page, '等联网恢复的分支');
  await openView(page, '我的修改');
  await expect(page.locator('.collaboration[data-offline-ready]')).toHaveAttribute('data-offline-ready', 'true', {
    timeout: 30_000
  });
  const [branch] = await oldEntries(page, account.id);
  await stageOldLedger(page, account.id, '[{', [branch.context.taskId]);
  await page.context().setOffline(true);
  await reenter(page);
  await expect(branchChip(page)).toHaveAttribute('data-branch-state', 'trunk');
  await branchChip(page).click();
  await expect(page.getByTestId('branch-menu-legacy-offline')).toBeVisible();
  await expect(branchRow(page, branch.context.taskId)).toHaveCount(0);
  await page.keyboard.press('Escape');
  await page.context().setOffline(false);
  await expect(async () => {
    const menu = page.getByTestId('branch-menu');
    if (!(await menu.isVisible())) await branchChip(page).click();
    await expect(branchRow(page, branch.context.taskId)).toBeVisible({ timeout: 1000 });
  }).toPass({ timeout: 30_000 });
});
