import { expect, test, type Page } from '@playwright/test';
import { roleFixture, type Role } from '../fixtures.js';
import {
  accountContext,
  api,
  bilingual,
  branchChip,
  createPr,
  createRecord,
  createTask,
  enterWorkbench,
  expectForbidden,
  login,
  mainRecords,
  mergeToMain,
  openPr,
  openView,
  pushBranch,
  state,
  syncAction,
  syncGroup,
  t
} from '../support/index.js';
import { expectNoRetiredTerms } from '../support/terms.js';

/**
 * 停用词走查（ADMIN-US-228 AC#1、AC#5、AC#6、AC#8）：五个角色各走一遍工作台的分区，页面与可访问名称里不出现停用说法；中文与英文各一遍
 * （`@bilingual`，英文项目按英文停用说法查）。按 D-30 本轮只在 React（`react`、`react-en`）上验收。用户录入的内容（分支名、标题、记录值，
 * 带 `data-user-content`）不查。
 *
 * 依赖的 testid：同步组 `workbench-sync-group`、同步按钮 `sync-action`、`sync-status`；芯片 `branch-chip`、`branch-menu`、`branch-new`、
 * `branch-dialog`；推送确认 `push-confirm`、`push-confirm-cancel`；空态 `space-empty-state`；变更请求页的 `pr-merge`、`pr-merge-reason`；
 * 历史页 `history-page`、`history-row`。
 */

const roles: readonly Role[] = ['admin', 'merger', 'editor', 'reviewer', 'viewer'];

/** 走过这个角色能进的每个分区；成员与权限只有管理员有菜单项。 */
async function walk(page: Page, role: Role) {
  await expectNoRetiredTerms(page);
  for (const view of ['我的修改', '变更请求', '历史', '审计', '通知'] as const) {
    await openView(page, view);
    await expectNoRetiredTerms(page);
  }
  if (role === 'admin') {
    for (const view of ['成员与权限', '邀请成员', '邀请记录', '主干保护'] as const) {
      await openView(page, view);
      await expect(page.getByTestId('space-page')).toBeVisible();
      await expectNoRetiredTerms(page);
    }
  }
  // 打开拉取与推送的停用说明（悬停提示与读屏描述都在可访问名称里）
  await expect(syncGroup(page)).toBeVisible();
  await expectNoRetiredTerms(page);
}

for (const role of roles)
  test(
    `停用词走查：${role} 走过实体页、我的修改、变更请求、历史与审计、通知（管理员另有设置组四页），没有停用说法（AC#1，按 D-30 只在 React 上验收）`,
    bilingual,
    async ({ page }) => {
      const fixture = await roleFixture(page.request);
      await login(page, fixture.accounts[role]);
      await enterWorkbench(page);
      await walk(page, role);
    }
  );

test(
  '停用词走查：实体空态、分支上有未推送的修改、芯片下拉与新建分支对话框、推送确认、离线时，没有停用说法（AC#1，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request);
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    // 新工作台的实体页是空态
    await openView(page, '分支');
    const emptyId = test.info().project.name.startsWith('react') ? 'entity-empty-state' : 'space-empty-state';
    await expect(page.getByTestId(emptyId).first()).toBeVisible({ timeout: 20_000 });
    await expectNoRetiredTerms(page);
    await createTask(page, '走查');
    await createRecord(page, '资产分类', { 分类名: '走查的记录' });
    await expectNoRetiredTerms(page);
    await branchChip(page).click();
    await expect(page.getByTestId('branch-menu')).toBeVisible();
    await expectNoRetiredTerms(page);
    await page.getByTestId('branch-new').click();
    await expect(page.getByTestId('branch-dialog')).toBeVisible();
    await expectNoRetiredTerms(page);
    await page.keyboard.press('Escape');
    await expect(page.getByTestId('branch-dialog')).toHaveCount(0);
    // 推送确认：列出未推送的修改与说明输入，不确认
    await expect(syncAction(page)).toHaveAttribute('data-action', 'push');
    await syncAction(page).click();
    await expect(page.getByTestId('push-confirm')).toBeVisible();
    await expectNoRetiredTerms(page);
    await page.getByTestId('push-confirm-cancel').click();
    await expect(page.getByTestId('push-confirm')).toHaveCount(0);
    await page.context().setOffline(true);
    await expect(page.getByTestId('sync-status')).toHaveText(t('离线'));
    await expectNoRetiredTerms(page);
    await openView(page, '我的修改');
    await expectNoRetiredTerms(page);
    await page.context().setOffline(false);
  }
);

test(
  '批准尚未凑齐的变更请求：没有合并权的编辑者绕过界面调用合并被拒（403 forbidden），合并者的「合并到主干」停用并写明缺少有效批准、直接调用同样被拒（approval），主干不变，文案用新词（AC#5，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page, browser, baseURL }) => {
    const fixture = await roleFixture(page.request);
    const space = fixture.workbench;
    await login(page, fixture.accounts.editor);
    await enterWorkbench(page);
    await createTask(page, '待批准');
    await createRecord(page, '资产分类', { 分类名: '待批准的分类' });
    await pushBranch(page);
    await createPr(page);
    const prId = new URL(page.url()).pathname.split('/').at(-1)!;
    const current = await state(page, fixture, space);
    const pr = current.prs.find(item => item.id === prId)!;
    const candidate = current.candidates[pr.candidateId!]!;
    const merge = {
      type: 'merge',
      prId,
      candidateId: candidate.id,
      expectedSource: candidate.source,
      expectedTarget: current.head
    };
    // 编辑者没有合并权：服务端以无权限拒绝，工作台不变
    await expectForbidden(page, fixture, space, merge);

    const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
    await enterWorkbench(merger.page);
    await openPr(merger.page, /^待批准 · /);
    const button = merger.page.getByTestId('pr-merge');
    await expect(button).toHaveAttribute('aria-disabled', 'true', { timeout: 20_000 });
    await expect(merger.page.getByTestId('pr-merge-reason')).toHaveText(t('缺少当前合并预览的有效批准'));
    // 停用的入口保留、可聚焦：按下不发请求，焦点移到合并条件清单上的那一项
    await button.focus();
    await button.press('Enter');
    await expect(merger.page.locator('#merge-condition-stages')).toBeFocused();
    await expectNoRetiredTerms(merger.page);
    // 合并者绕过界面直接调用：服务端按合并条件拒绝（缺少有效批准），与界面上的原因同一句
    const before = (await state(merger.page, fixture, space)).head;
    const refused = await api(merger.page, space, merge);
    expect(refused.status, JSON.stringify(refused.body)).toBeGreaterThanOrEqual(400);
    expect(refused.body['error']).toBe('approval');
    expect((await state(merger.page, fixture, space)).head).toBe(before);
    expect(await mainRecords(merger.page, fixture, space)).not.toContain('待批准的分类');
    await merger.context.close();
  }
);

test(
  '名称、标题与说明里含旧词的分支与变更请求：用户录入的内容原样显示、英文界面不翻译，周围的产品文案用新词；合并进主干的那个版本在历史里写「合并：〈原标题〉」并标合并人（AC#6，按 D-30 只在 React 上验收）',
  bilingual,
  async ({ page }) => {
    const fixture = await roleFixture(page.request, 0, 'none');
    const branch = '团队空间的任务：直接推送草稿 PR';
    const record = '共享数据里的候选 Draft';
    await login(page, fixture.accounts.admin);
    await enterWorkbench(page);
    await createTask(page, branch);
    await createRecord(page, '资产分类', { 分类名: record });
    // 芯片上的分支名原样显示，旁边是新词
    await expect(branchChip(page)).toContainText(branch);
    await expectNoRetiredTerms(page, undefined, [branch, record]);
    await pushBranch(page);
    await mergeToMain(page);
    await expectNoRetiredTerms(page, undefined, [branch, record]);
    // 历史页：主干上的那个版本写「合并：〈原标题〉」与合并人，标题不经翻译
    await openView(page, '历史');
    const merged = page
      .getByTestId('history-page')
      .getByTestId('history-row')
      .filter({ hasText: t('合并：{v0}', { v0: branch }) });
    await expect(merged.first()).toBeVisible({ timeout: 20_000 });
    await expect(merged.first()).toContainText(t('{v0}：{v1}', { v0: t('合并人'), v1: fixture.accounts.admin.email }));
    await expectNoRetiredTerms(page, undefined, [branch, record]);
    expect(await mainRecords(page, fixture, fixture.workbench)).toContain(record);
  }
);
