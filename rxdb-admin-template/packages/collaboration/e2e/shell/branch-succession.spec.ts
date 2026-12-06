import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  act,
  api,
  enterWorkbench,
  insertCategory,
  login,
  mergedElsewhere,
  pushedElsewhere,
  rows,
  scope,
  state
} from '../support/index.js';

/**
 * 接替已送审的分支（ADMIN-US-257）在真栈上的服务端断言：按 D-30 本轮只在 React 项目上运行。经界面更新审核中分支的用例在
 * `e2e/shell/branch-update.spec.ts`（「更新入口停用并读出原因」一条：确认框写明变更请求会跟到更新后的分支，更新后变更请求改指接替分支）。
 * 这里只用命令入口：接替登记 `succeed` 改指变更请求、清空合并预览；不是所有者的人调用接替被拒；被接替分支上不能再建变更请求；移交来的分支更新
 * 之后，推送过版本的原所有者仍不能批准（ADMIN-US-254 的两份名单随接替并入）。
 */

test('接替登记改指审核中的变更请求；合并者与管理员替所有者接替被拒；原所有者推送过的版本随名单并入，接替后仍不能批准（AC#1、AC#8，按 D-30 只在 React 上验收）', async ({
  page,
  browser,
  baseURL
}) => {
  test.setTimeout(240_000);
  const fixture = await roleFixture(page.request);
  const editor = fixture.accounts.editor;
  const merger = fixture.accounts.merger;
  // 合并者推送一条分支，移交给编辑者；编辑者接收后送审
  await login(page, merger);
  await enterWorkbench(page);
  const branch = await pushedElsewhere(page, fixture, merger.id, '移交后更新', insertCategory('移交后更新的分类'));
  await act(page, fixture.workbench, { type: 'transfer_task', taskId: branch.taskId, toId: editor.id, expectedRevision: 0 });
  const other = await accountContext(browser, baseURL, editor);
  await act(other.page, fixture.workbench, {
    type: 'answer_transfer',
    taskId: branch.taskId,
    accept: true,
    expectedRevision: 1
  });
  const prId = randomUUID();
  await act(other.page, fixture.workbench, {
    type: 'submit',
    id: prId,
    taskId: branch.taskId,
    title: '移交后更新',
    description: '',
    expectedSource: branch.source
  });
  // 主干前进一个版本（管理员一键合并另一条分支）
  // 夹具的主干保护是需要审核：管理员临时改成无需审核、一键合并后改回
  const admin = await accountContext(browser, baseURL, fixture.accounts.admin);
  const { policy } = await state(admin.page, fixture, fixture.workbench);
  await act(admin.page, fixture.workbench, { type: 'policy', stages: [], expectedVersion: policy.version });
  await mergedElsewhere(admin.page, fixture, fixture.accounts.admin.id, '主干前进', insertCategory('主干前进的分类'));
  await act(admin.page, fixture.workbench, {
    type: 'policy',
    stages: [{ id: 'review', name: '审核', minimum: 1, reviewers: [], after: [] }],
    expectedVersion: policy.version + 1
  });
  const head = (await state(page, fixture, fixture.workbench)).head;
  const succession = (id: string) => ({
    type: 'succeed',
    id,
    taskId: branch.taskId,
    expectedHead: branch.source,
    base: head,
    commits: []
  });
  // 不是所有者：合并者（原所有者）与管理员都被拒，变更请求不动
  for (const side of [page, admin.page]) {
    const refused = await api(side, fixture.workbench, succession(randomUUID()));
    expect(refused.status).toBe(403);
  }
  // 所有者接替：变更请求改指接替分支、合并预览清空
  const successorId = randomUUID();
  const result = await act(other.page, fixture.workbench, succession(successorId));
  expect(result).toMatchObject({ prId, succeededFrom: branch.taskId });
  const [pr] = await rows<{ task_id: string; candidate_id: string | null }>(
    page,
    fixture,
    `admin_prs?${scope(fixture.workbench)}&id=eq.${prId}&select=task_id,candidate_id`
  );
  expect(pr).toEqual({ task_id: successorId, candidate_id: null });
  const [successor] = await rows<{ past_owners: string[]; version_authors: string[] }>(
    page,
    fixture,
    `admin_tasks?${scope(fixture.workbench)}&id=eq.${successorId}&select=past_owners,version_authors`
  );
  expect(successor.past_owners).toEqual(expect.arrayContaining([merger.id, editor.id]));
  expect(successor.version_authors).toContain(merger.id);
  // 被接替分支上不能再建变更请求
  const reopened = await api(other.page, fixture.workbench, {
    type: 'pr',
    id: randomUUID(),
    taskId: branch.taskId,
    title: '再来',
    description: '',
    target: 'shared'
  });
  expect(reopened.status).toBe(409);
  // 原所有者（合并者）推送过版本，从未持有接替分支，批准仍被拒
  const approve = await api(page, fixture.workbench, {
    type: 'review',
    prId,
    candidateId: null,
    expectedSource: head,
    decision: 'approve',
    reason: '',
    expectedRevision: 0
  });
  expect(approve.status).toBe(403);
  await other.context.close();
  await admin.context.close();
});
