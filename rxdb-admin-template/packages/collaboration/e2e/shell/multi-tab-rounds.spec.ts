import { expect, test, type Page } from '@playwright/test';
import { roleFixture } from '../fixtures.js';
import {
  branchChip,
  branchMenuNames,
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
 * 乙经界面保存（编辑者）或只观察（只读成员）。编辑者的每次保存要么落在芯片标明的分支上，要么落在本机主干镜像上并被乙的 `mirror-dirty` 遮罩立即发现
 * （记录列在遮罩上、没有丢），经「搬到新分支」搬走之后甲的拉取重试成功；任何一次 `misplaced` 都算失败。三个 Playwright 项目跑同一份文件（AC#15）；
 * 轮次多、耗时长，只在中文项目里跑。绕过界面随机写入的 AC#9 没有纳入（见故事的验收证据）。
 */

const rounds = 20;
const sleep = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));
const reasonOf = (page: Page) => gate(page).getAttribute('data-reason', { timeout: 500 });
/** 落到别的工作分支的遮罩 `misplaced`：任何时候出现都算失败。 */
const misplacedGate = (page: Page) => page.locator('[data-testid="space-gate"][data-reason="misplaced"]');
/** 落到主干镜像的遮罩 `mirror-dirty`：被发现即合乎预期，经「搬到新分支」搬走。 */
const mirrorGate = (page: Page) => page.locator('[data-testid="space-gate"][data-reason="mirror-dirty"]');
/** 搬走记录所在的新分支名的前缀（「找回 日期时间」）。 */
const recoveredPrefix = () => t('找回 {v0}', { v0: '' }).trim();

/** 搬到新分支的账：遮罩上列出的记录名（搬走之前读下来），以及搬了几次。 */
interface Repairs {
  names: string[];
  times: number;
}

/**
 * 乙的 `mirror-dirty` 遮罩上：读下遮罩列出的记录、点「搬到新分支」并确认搬走，等遮罩撤掉。
 * 遮罩上必须列出记录（记录没丢），搬走之后本机主干镜像上没有本机修改（遮罩撤掉即位置自检通过）。
 */
async function repairMirror(page: Page, repairs: Repairs) {
  const shown = gate(page);
  await expect(shown.getByTestId('mirror-gate-record').first()).toBeVisible();
  const names = await shown.getByTestId('mirror-gate-record').allTextContents();
  await shown.getByTestId('mirror-gate-move').click();
  await shown.getByTestId('mirror-move-accept').click();
  await expect(mirrorGate(page)).toHaveCount(0, { timeout: 30_000 });
  repairs.names.push(...names);
  repairs.times += 1;
}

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

/** 等乙的页面没有遮罩；等待期间起了 `mirror-dirty` 就先搬走。 */
async function awaitClear(page: Page, repairs: Repairs) {
  const deadline = Date.now() + 30_000;
  while (Date.now() < deadline) {
    if (!(await gate(page).count())) return;
    if (await mirrorGate(page).count()) await repairMirror(page, repairs);
    else await sleep(200);
  }
  throw new Error('遮罩没有撤掉');
}

/** 乙经界面持续保存，直到收到停止；每次保存记下保存前后的芯片分支名，起了 `mirror-dirty` 就经「搬到新分支」搬走。 */
async function savingLoop(page: Page, attempts: Attempt[], repairs: Repairs, control: { stop: boolean }) {
  for (let count = 1; !control.stop; count++) {
    const attempt: Attempt = { name: `乙-${count}`, seen: new Set(), confirmed: false };
    attempts.push(attempt);
    try {
      await awaitClear(page, repairs);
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
      if (await mirrorGate(page).count()) await repairMirror(page, repairs);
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

  test('编辑者：乙经界面持续保存，每次保存要么落在芯片标明的分支上，要么落在本机主干镜像上并被乙的 mirror-dirty 遮罩立即发现（记录没丢）、经「搬到新分支」搬走后甲的拉取重试成功；没有 misplaced、没有保存丢失（AC#8）', async ({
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
    const repairs: Repairs = { names: [], times: 0 };
    const control = { stop: false };
    const saving = savingLoop(other, attempts, repairs, control);
    /** 上一次甲拉取成功时乙已搬走的次数：之后的每次搬走都是甲的拉取被拒（或被打断）带来的。 */
    let settled = 0;
    /** 甲拉取一次；因镜像上有乙的记录被拒时，乙必须已起 `mirror-dirty`（并搬走），搬走之后重试直到成功。 */
    const pullUntilLanded = async () => {
      for (let attempt = 1; ; attempt++) {
        await expect(gate(page)).toHaveCount(0, { timeout: 45_000 });
        try {
          await pullBranch(page);
          settled = repairs.times;
          return;
        } catch (error) {
          const shown = await page
            .getByTestId('sync-result')
            .innerText({ timeout: 1000 })
            .catch(() => '');
          const rejected = shown.includes(t('本机副本需要修复，修改没有丢'));
          // 被拒（或被乙的遮罩打断）必须是镜像上有乙的记录：乙已起 mirror-dirty，等它搬走
          if (!(rejected || repairs.times > settled || (await mirrorGate(other).count()) > 0) || attempt === 6)
            throw error;
          await expect
            .poll(() => repairs.times > settled, { message: '甲的拉取被拒，乙却没有搬走', timeout: 45_000 })
            .toBe(true);
        }
      }
    };
    for (let round = 1; round <= rounds; round++) {
      await merger.next();
      await pullUntilLanded();
      await openBranch(page, round % 2 ? '补货' : '调价');
      await expect(misplacedGate(other)).toHaveCount(0);
      await expect(misplacedGate(page)).toHaveCount(0);
    }
    control.stop = true;
    await saving;
    await settle(other);
    if (await mirrorGate(other).count()) await repairMirror(other, repairs);
    await expect(gate(other)).toHaveCount(0);
    await expect(gate(page)).toHaveCount(0);
    console.log(`TMPSTAT repairs=${repairs.times} names=${repairs.names.length} attempts=${attempts.length}`);
    const confirmed = attempts.filter(attempt => attempt.confirmed);
    expect(confirmed.length).toBeGreaterThan(0);
    // 每条乙保存的记录：在保存时芯片标明过的那条分支上，或（落到镜像的）在搬走后的新分支上；没有落到别的分支
    const found = new Map<string, string>();
    const recovered = (await branchMenuNames(page)).filter(name => name.startsWith(recoveredPrefix()));
    console.log(`TMPBR recovered=${JSON.stringify(recovered)} repairNames=${JSON.stringify(repairs.names)}`);
    expect(recovered.length > 0, '搬走记录之后应有「找回」分支').toBe(repairs.times > 0);
    for (const branch of ['调价', '补货', ...recovered])
      for (const name of await namesOn(page, branch, '乙-').then(
        list => (console.log(`TMPON ${branch} ${JSON.stringify(list)}`), list)
      )) {
        const attempt = attempts.find(item => item.name === name);
        expect(attempt, `${name} 出现在「${branch}」上，却不是乙保存的`).toBeDefined();
        const moved = branch.startsWith(recoveredPrefix());
        if (moved) expect(repairs.names, `${name} 落在搬走的新分支上，却没有被遮罩列出`).toContain(name);
        else expect([...attempt!.seen], `${name} 落在「${branch}」上`).toContain(branch);
        found.set(name, branch);
      }
    for (const attempt of confirmed) expect(found.has(attempt.name), `${attempt.name} 丢了`).toBe(true);
    for (const name of repairs.names) expect(found.has(name), `遮罩列出的 ${name} 搬走后丢了`).toBe(true);
    // 搬走之后镜像上没有本机修改：再拉取一次仍成功，两页都没有遮罩
    await merger.next();
    await pullBranch(page);
    await expect(gate(page)).toHaveCount(0);
    await expect(gate(other)).toHaveCount(0);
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
