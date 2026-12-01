import { expect, test } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { roleFixture, type Role } from '../fixtures.js';
import {
  accountContext,
  accountMenu,
  act,
  api,
  currentAccount,
  failNextCommands,
  login,
  logout,
  rows,
  scope,
  secondTab,
  selectTeam,
  spaceSnapshot,
  whileOffline
} from '../support/index.js';

const roles: Role[] = ['admin', 'merger', 'editor', 'reviewer', 'viewer'];

test('角色夹具：五个角色账号在两个空间都是有效成员、权限与预设一致，追加账号不属于任何空间，七个账号都能用验证码登录（ADMIN-US-225 AC#1）', async ({
  page,
  request
}) => {
  const fixture = await roleFixture(request, 2);
  expect(Object.keys(fixture.accounts).sort()).toEqual([...roles].sort());
  expect(fixture.extra).toHaveLength(2);
  await login(page, fixture.accounts.admin);
  for (const [kind, space] of Object.entries(fixture.spaces)) {
    const members = await rows<{ user_id: string; permissions: string[] }>(
      page,
      fixture,
      `admin_members?${scope(space)}&select=user_id,permissions`
    );
    expect(Object.fromEntries(members.map(member => [member.user_id, [...member.permissions].sort()]))).toEqual(
      Object.fromEntries(roles.map(role => [fixture.accounts[role].id, [...fixture.permissions[role]].sort()]))
    );
    const [workspace] = await rows<{ policy_stages: unknown[] }>(
      page,
      fixture,
      `admin_workspaces?${scope(space)}&select=policy_stages`
    );
    expect(workspace.policy_stages, kind).toHaveLength(kind === 'review' ? 1 : 0);
  }
  await expect(page.getByRole('button', { name: fixture.spaces.review.name, exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: fixture.spaces.direct.name, exact: true })).toBeVisible();
  await logout(page);
  for (const role of roles.filter(item => item !== 'admin')) {
    await login(page, fixture.accounts[role]);
    await expect(page.getByRole('button', { name: fixture.spaces.review.name, exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: fixture.spaces.direct.name, exact: true })).toBeVisible();
    await logout(page);
  }
  for (const outsider of fixture.extra) {
    await login(page, outsider);
    await expect(
      page.getByText('暂无可访问的空间，请接受邀请。登录不会自动成为管理员。', { exact: true })
    ).toBeVisible();
    for (const space of Object.values(fixture.spaces))
      await expect(page.getByRole('button', { name: space.name, exact: true })).toHaveCount(0);
    await logout(page);
  }
});

test('共享助手：双账号各自的上下文、同账号第二标签页、断网与恢复、命令入口返回 503（ADMIN-US-225 AC#3）', async ({
  page,
  browser,
  baseURL,
  request
}) => {
  const fixture = await roleFixture(request);
  const space = fixture.spaces.review;
  const { editor, reviewer } = fixture.accounts;
  await login(page, editor);
  const other = await accountContext(browser, baseURL, reviewer);
  // 两个上下文各是自己的账号
  await expect(accountMenu(page)).toContainText(editor.email);
  await expect(accountMenu(other.page)).toContainText(reviewer.email);
  expect(await currentAccount(page)).toEqual({ id: editor.id, email: editor.email });
  expect(await currentAccount(other.page)).toEqual({ id: reviewer.id, email: reviewer.email });
  await other.context.close();
  // 同一账号的第二个标签页：不经登录页即进入同一空间
  await selectTeam(page, space.name);
  const tab = await secondTab(page, '/collaboration');
  await expect(accountMenu(tab)).toContainText(editor.email);
  expect(tab.url()).not.toContain('/login');
  await selectTeam(tab, space.name);
  await expect(tab.getByTestId('shell-location')).toHaveText(space.name);
  await tab.close();
  const branch = () => ({ type: 'task', id: randomUUID(), name: '助手自检', expectedHead: '' });
  const before = await spaceSnapshot(page, fixture, space);
  const command = async () => api(page, space, { ...branch(), expectedHead: before.head });
  // 断网：命令发不出去，空间状态不变；恢复后不重新登录即可再发一条命令并成功
  await whileOffline(page, async () => {
    await expect(command()).rejects.toThrow();
  });
  expect(await spaceSnapshot(page, fixture, space)).toEqual(before);
  await act(page, space, { ...branch(), expectedHead: before.head });
  const afterOnline = await spaceSnapshot(page, fixture, space);
  expect(afterOnline.branches).toHaveLength(before.branches.length + 1);
  // 命令入口对下一条命令返回 503：这条失败、空间状态不变，紧接着的下一条照常成功
  await failNextCommands(page, { count: 1, status: 503 });
  const unavailable = await api(page, space, { ...branch(), expectedHead: afterOnline.head });
  expect(unavailable.status).toBe(503);
  expect(unavailable.body['error']).toBe('unavailable');
  expect(await spaceSnapshot(page, fixture, space)).toEqual(afterOnline);
  await act(page, space, { ...branch(), expectedHead: afterOnline.head });
  expect((await spaceSnapshot(page, fixture, space)).branches).toHaveLength(afterOnline.branches.length + 1);
});
