import { expect, type Page } from '@playwright/test';
import { fillSettled } from './editor.js';
import type { Fixture } from './types.js';

/** 任务状态：已保存未提交、已提交未同步与已同步三种之一（任务视图里的状态行，`data-task-state` 标出是哪一种）。 */
export const taskState = (page: Page) => page.locator('[data-task-state]');
/** 任务视图里「有未保存的输入」那一行：编辑界面的对话框里有还没保存的表单输入时才出现（ADMIN-US-205 AC#5）。 */
export const unsavedInput = (page: Page) => page.locator('[data-unsaved-input]');
/**
 * 点「同步」并等它真的完成：提示可能还停在上一次同步的「当前提交已同步」，所以另外等任务状态变成已同步
 * （本机没有已保存未提交的改动，也没有远端头之后的本机提交）。
 */
export async function syncTask(page: Page) {
  await page.getByRole('button', { name: '同步', exact: true }).click();
  await expect(page.locator('.collaboration')).toHaveAttribute('aria-busy', 'true');
  await expect(page.locator('.collaboration')).toHaveAttribute('aria-busy', 'false');
  await expect(taskState(page)).toHaveAttribute('data-task-state', 'synced');
  await expect(page.getByText('当前提交已同步；后续编辑仍需另行同步', { exact: true })).toBeVisible();
}
/** 本机提交历史（任务状态条下方的折叠项）：展开后逐个提交的「消息 · 作者 ID · 提交 ID」（ID 取自 data 属性，界面上只显示短 ID 与邮箱）。 */
export async function localCommits(page: Page) {
  const history = page.locator('details').filter({ has: page.locator('summary', { hasText: /^本机提交历史/ }) });
  if ((await history.getAttribute('open')) === null) await history.locator(':scope > summary').click();
  return history.locator('[data-commit-id]').evaluateAll(nodes =>
    nodes.map(node => {
      const item = node as HTMLElement;
      return `${item.querySelector('p')?.textContent} · ${item.dataset['authorId']} · ${item.dataset['commitId']}`;
    })
  );
}
/**
 * 进入团队：还没进团队时点团队卡片；已经在团队里时经顶栏的团队切换菜单——与重新进入同一个团队一样，会关闭打开着的任务、回到工作区。
 */
export async function selectTeam(page: Page, name: string) {
  const switcher = page.getByTestId('team-switcher');
  if (await switcher.count()) await switcher.locator('summary').click();
  await page.getByRole('button', { name, exact: true }).click();
}
/** 切到顶栏下方的分区页签；页签名后面可能带计数（「数据 PR 2」「通知 1」），按前缀匹配。 */
export async function openView(page: Page, name: '工作区' | '数据 PR' | '历史与审计' | '通知' | '成员与权限') {
  const tab = page.getByRole('tab', { name: new RegExp(`^${name}`) });
  await tab.click();
  await expect(tab).toHaveAttribute('aria-selected', 'true');
}
/** 在工作区的「我的任务」里新建任务（基于当前共享版本），等它打开。 */
export async function createTask(page: Page, name: string) {
  await openView(page, '工作区');
  await fillSettled(page.getByLabel('任务名称', { exact: true }), name);
  await page.getByRole('button', { name: '新建任务', exact: true }).click();
  await expect(page.getByRole('heading', { name: `任务：${name}`, exact: true })).toBeVisible();
}
/** 在数据 PR 分区里打开一个 PR：列表项的名称是「标题 · 状态」。 */
export async function openPr(page: Page, name: string | RegExp) {
  await openView(page, '数据 PR');
  await page.getByRole('button', { name, exact: true }).click();
}
/** 在任务状态条上发起数据 PR：对话框里标题默认是任务名，可选地填说明；创建后页面切到这个 PR。 */
export async function createPr(page: Page, description?: string) {
  await page.getByRole('button', { name: '创建 PR…', exact: true }).click();
  if (description !== undefined) await fillSettled(page.getByLabel('PR 说明', { exact: true }), description);
  await page.getByRole('button', { name: '创建 PR', exact: true }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0, { timeout: 80_000 });
}
/** 顶栏「在线成员」下拉里的列表（Realtime Presence）；下拉收起时内容仍在文档里。 */
export const presence = (page: Page) => page.getByTestId('presence');
/** 在线成员列表里某个成员的那一项（含他正在查看的位置）。 */
export const presenceOf = (page: Page, userId: string) => presence(page).locator(`li[data-user-id="${userId}"]`);
/** 邀请令牌只放在 URL fragment（`#join=<转义后的 JSON>`），不进查询参数，避免落入代理日志与 Referer。 */
export function invitationLink(
  baseURL: string | undefined,
  fixture: Fixture,
  id = fixture.invitation,
  token = fixture.token
) {
  const link = new URL('/collaboration', baseURL);
  const ticket = { teamId: fixture.teamId, appId: fixture.appId, id, token };
  link.hash = `join=${encodeURIComponent(JSON.stringify(ticket))}`;
  return link.toString();
}
export async function accept(
  page: Page,
  fixture: Fixture,
  baseURL: string | undefined,
  id = fixture.invitation,
  token = fixture.token
) {
  await page.getByText('接受团队邀请', { exact: true }).click();
  await page.getByLabel('邀请链接', { exact: true }).fill(invitationLink(baseURL, fixture, id, token));
  await page.getByRole('button', { name: '接受邀请', exact: true }).click();
  // 提示出现时服务端已建立成员关系，后续授权与审批策略才能引用该成员
  await expect(page.getByText('邀请已接受', { exact: true })).toBeVisible();
}
