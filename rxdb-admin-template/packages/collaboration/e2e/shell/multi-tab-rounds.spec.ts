import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  branchChip,
  chipName,
  createRecord,
  editor,
  enterWorkbench,
  entityTab,
  expectUnpushed,
  gate,
  listRecords,
  login,
  mainMerger,
  oneTab,
  openBranch,
  pullBranch,
  t
} from '../support/index.js';

/**
 * 多轮拉取与切换下的落点（ADMIN-US-250 AC#8）：甲连续完成 20 轮「另一账号向主干合并 1 个版本、拉取、切换分支」，乙同时持续写入或旁观。
 * 乙经界面保存（编辑者）或只观察（只读成员），任何一次 `misplaced` 或本机副本需要修复的遮罩都算失败。三个 Playwright 项目跑同一份文件（AC#15）；
 * 轮次多、耗时长，只在中文项目里跑。绕过界面随机写入的 AC#9 没有纳入（见故事的验收证据）。
 */

const rounds = 20;
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const reasonOf = (page: Page) => gate(page).getAttribute('data-reason', { timeout: 500 });
/** 落错的两种遮罩：别的工作分支上的 `misplaced` 与主干镜像上的 `mirror-dirty`。 */
const wrongGate = (page: Page) =>
  page.locator(
    '[data-testid="space-gate"][data-reason="misplaced"], [data-testid="space-gate"][data-reason="mirror-dirty"]'
  );

/** 乙的一次保存尝试：名称、过程中观察到的芯片分支名，以及是否确认保存成功（对话框关闭、没有被遮罩打断）。 */
interface Attempt {
  name: string;
  seen: Set<string>;
  confirmed: boolean;
}

/** 让页面回到可操作的状态：有表单输入时的 `moved` 遮罩选放弃并跟随，其余自动消失的遮罩等它消失，残留的对话框用 Esc 关掉。 */
async function settle(page: Page) {
  const deadline = Date.now() + 40_000;
  while (Date.now() < deadline) {
    if (await gate(page).count()) {
      const reason = await reasonOf(page).catch(() => null);
      if (reason === 'misplaced' || reason === 'mirror-dirty') return;
      if (reason === 'moved') {
        await gate(page).locator('[data-action="discard-follow"]').click();
        await gate(page).locator('[data-action="discard-confirm"]').click();
      }
      await sleep(300);
      continue;
    }
    if (await page.getByRole('tab', { name: t('基本信息'), exact: true }).count()) {
      await page.keyboard.press('Escape');
      await sleep(300);
      continue;
    }
    return;
  }
  throw new Error('页面没有回到可操作的状态');
}

/** 乙经界面持续保存，直到收到停止；每次保存记下保存前后的芯片分支名。 */
async function savingLoop(page: Page, attempts: Attempt[], control: { stop: boolean }) {
  for (let count = 1; !control.stop; count++) {
    const attempt: Attempt = { name: `乙-${count}`, seen: new Set(), confirmed: false };
    attempts.push(attempt);
    try {
      await expect(gate(page)).toHaveCount(0, { timeout: 30_000 });
      attempt.seen.add(await chipName(page));
      await createRecord(page, '资产分类', { 分类名: attempt.name });
      attempt.seen.add(await chipName(page));
      // 对话框关闭不等于保存成功（页面重挂也会关掉它）：记录出现在列表里才算确认保存了
      await expect
        .poll(async () => ((await listRecords(page, ['name'])) ?? []).some(record => record['name'] === attempt.name), {
          timeout: 5000
        })
        .toBe(true);
      attempt.confirmed = true;
    } catch {
      if (control.stop) return;
      attempt.seen.add(await chipName(page).catch(() => ''));
      await settle(page).catch(() => undefined);
    }
  }
}

/** 一个分支上、名称以 `prefix` 开头的记录。 */
async function namesOn(page: Page, branch: string, prefix: string): Promise<string[]> {
  await openBranch(page, branch);
  await entityTab(page, '资产分类');
  let names: string[] = [];
  await expect(async () => {
    names = ((await listRecords(page, ['name'])) ?? []).map(record => String(record['name']));
    expect(names.length).toBeGreaterThan(0);
  }).toPass({ timeout: 15_000 });
  return names.filter(name => name.startsWith(prefix));
}

test.describe('多轮拉取与切换', () => {
  test.setTimeout(900_000);

  test('编辑者：乙经界面持续保存，每次都落在保存当时芯片标明的分支上，没有 misplaced、没有本机副本需要修复的遮罩；之后再拉取一次仍成功（AC#8）', async ({
    page,
    browser,
    baseURL
  }) => {
    const fixture = await oneTab(page, 'none', true);
    const other = await page.context().newPage();
    await other.goto(page.url());
    await expect(branchChip(other)).toBeVisible({ timeout: 20_000 });
    const merger = await mainMerger(browser, baseURL, fixture);
    const attempts: Attempt[] = [];
    const control = { stop: false };
    const saving = savingLoop(other, attempts, control);
    for (let round = 1; round <= rounds; round++) {
      await merger.next();
      await pullBranch(page);
      await openBranch(page, round % 2 ? '补货' : '调价');
      await expect(wrongGate(other)).toHaveCount(0);
      await expect(wrongGate(page)).toHaveCount(0);
    }
    control.stop = true;
    await saving;
    await settle(other);
    await expect(wrongGate(other)).toHaveCount(0);
    await expect(wrongGate(page)).toHaveCount(0);
    const confirmed = attempts.filter(attempt => attempt.confirmed);
    expect(confirmed.length).toBeGreaterThan(0);
    // 每条乙保存的记录都在保存时芯片标明过的那条分支上，没有落到别的分支
    const found = new Map<string, string>();
    for (const branch of ['调价', '补货'])
      for (const name of await namesOn(page, branch, '乙-')) {
        const attempt = attempts.find(item => item.name === name);
        expect(attempt, `${name} 出现在「${branch}」上，却不是乙保存的`).toBeDefined();
        expect([...attempt!.seen], `${name} 落在「${branch}」上`).toContain(branch);
        found.set(name, branch);
      }
    for (const attempt of confirmed) expect(found.has(attempt.name), `${attempt.name} 丢了`).toBe(true);
    // 之后再拉取一次仍成功
    await merger.next();
    await pullBranch(page);
    await expect(wrongGate(page)).toHaveCount(0);
    await merger.close();
  });

  test('只读成员：两个标签页，甲连续 20 轮拉取，乙全程 ↑N 为 0、没有任何落点遮罩；之后再拉取一次仍成功（AC#8）', async ({
    page,
    browser,
    baseURL
  }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    await login(page, fixture.accounts.viewer);
    await enterWorkbench(page);
    const other = await page.context().newPage();
    await other.goto(page.url());
    await expect(branchChip(other)).toHaveAttribute('data-branch-state', 'trunk', { timeout: 20_000 });
    await expect(editor(other).getByRole('button', { name: t('+ 新增'), exact: true })).toHaveCount(0);
    const merger = await mainMerger(browser, baseURL, fixture);
    for (let round = 1; round <= rounds; round++) {
      await merger.next();
      await pullBranch(page);
      await expect(gate(page)).toHaveCount(0, { timeout: 30_000 });
      await expect(gate(other)).toHaveCount(0, { timeout: 30_000 });
      await expectUnpushed(page, 0);
      await expectUnpushed(other, 0);
    }
    await merger.next();
    await pullBranch(page);
    await expectUnpushed(other, 0);
    await merger.close();
  });
});
