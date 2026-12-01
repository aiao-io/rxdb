import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { roleFixture } from '../fixtures.js';
import { accountContext, login, openPr, prepareConflict, rpc, selectTeam, state } from '../support/index.js';

test('非零冲突合并：作者逐项选择冲突取值生成合并预览，审核者批准、合并者合并，共享数据取所选的值且双方各自的修改都保留（ADMIN-US-225 AC#4，承载 ADMIN-US-211 AC#3）', async ({
  page,
  browser,
  baseURL,
  request
}) => {
  const fixture = await roleFixture(request);
  const space = fixture.spaces.review;
  const { editor, merger, reviewer } = fixture.accounts;
  await login(page, editor);
  const mergerSide = await accountContext(browser, baseURL, merger);
  const reviewerSide = await accountContext(browser, baseURL, reviewer);
  const baseline = await prepareConflict(
    {
      editor: { page, id: editor.id },
      merger: { page: mergerSide.page, id: merger.id },
      reviewer: { page: reviewerSide.page, id: reviewer.id }
    },
    fixture,
    space,
    randomUUID()
  );
  // 作者打开自己的 PR：三方合并预览列出这处冲突，选择之前批准与合并都不可用
  await selectTeam(page, space.name);
  await openPr(page, `${baseline.pr.title} · 待审核`);
  await page.getByRole('tab', { name: '数据变更', exact: true }).click();
  const conflicts = page.getByRole('heading', { name: /^冲突：/ });
  await expect(conflicts).toHaveCount(1);
  await expect(conflicts).toHaveText(`冲突：${baseline.recordId} / status`);
  await expect(page.getByRole('button', { name: '批准当前候选', exact: true })).toHaveCount(0);
  await expect(page.getByRole('button', { name: '合并到共享数据', exact: true })).toHaveCount(0);
  await page.getByLabel('冲突处理', { exact: true }).selectOption('source');
  await page.getByRole('button', { name: '生成合并候选并检查', exact: true }).click();
  await expect(page.getByText('未解决冲突：0 · 检查错误：0', { exact: true })).toBeVisible();
  // 审核者打开同一 PR：没有改冲突取值的控件；批准当前候选
  await selectTeam(reviewerSide.page, space.name);
  await openPr(reviewerSide.page, `${baseline.pr.title} · 待审核`);
  await reviewerSide.page.getByRole('tab', { name: '数据变更', exact: true }).click();
  await expect(reviewerSide.page.getByText('未解决冲突：0 · 检查错误：0', { exact: true })).toBeVisible();
  await expect(reviewerSide.page.getByLabel('冲突处理', { exact: true })).toHaveCount(0);
  await expect(reviewerSide.page.getByRole('button', { name: '生成合并候选并检查', exact: true })).toHaveCount(0);
  await reviewerSide.page.getByRole('button', { name: '批准当前候选', exact: true }).click();
  await expect(reviewerSide.page.getByText('审核：1/1 已满足', { exact: true })).toBeVisible();
  // 合并者合并
  await selectTeam(mergerSide.page, space.name);
  await openPr(mergerSide.page, `${baseline.pr.title} · 待审核`);
  await mergerSide.page.getByRole('tab', { name: '数据变更', exact: true }).click();
  await mergerSide.page.getByRole('button', { name: '合并到共享数据', exact: true }).click();
  await expect
    .poll(async () => (await state(page, fixture, space)).prs.find(pr => pr.id === baseline.pr.id)?.candidateId)
    .not.toBeNull();
  await expect.poll(async () => (await state(page, fixture, space)).head).not.toBe(baseline.head);
  const shared = await rpc(page, fixture, 'admin_shared_records', {
    p_team_id: space.teamId,
    p_app_id: space.appId,
    p_record_ids: [baseline.recordId]
  });
  const [record] = (shared.body as { records: { fields: Record<string, unknown> }[] }).records;
  // 冲突字段取所选的值（来源 = 编辑者），双方各自改的另一个字段都保留
  expect(record.fields['status']).toBe(baseline.values.editor.fields['status']);
  expect(record.fields['purchasePrice']).toBe(baseline.values.editor.fields['purchasePrice']);
  expect(record.fields['name']).toBe(baseline.values.merger.fields['name']);
  await mergerSide.context.close();
  await reviewerSide.context.close();
});
