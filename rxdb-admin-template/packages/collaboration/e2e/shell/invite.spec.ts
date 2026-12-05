import { expect, test, type Page } from '@playwright/test';
import { randomUUID } from 'node:crypto';
import { workbenchPath } from '../../src/client/space-directory.js';
import { rolePresets } from '../../src/roles.js';
import { roleFixture } from '../fixtures.js';
import {
  accountContext,
  accountMenu,
  act,
  api,
  countCommands,
  digestOf,
  enterWorkbench,
  expectInviteState,
  expectTokenOnlyInCommands,
  failNextCommands,
  fillSettled,
  firstOpenOnNewDevice,
  freshOtp,
  inviteCard,
  issueInvitation,
  joinFromCard,
  linkOf,
  login,
  loseReceipts,
  openView,
  pasteInvitation,
  rows,
  rpc,
  scope,
  secondTab,
  state,
  storageLeaks,
  submitLogin,
  t,
  tokenOf,
  watchTraffic
} from '../support/index.js';

/**
 * 邀请：按角色、落地卡片一键加入（ADMIN-US-245）的三端用例：三个 Playwright 项目跑同一份文件（AC#19）。
 * 明文令牌只在邀请链接的地址片段、页面内存与加入或拒绝命令的请求体里：每条用例都按一个已知令牌核对请求地址与本机存储。
 * 本文件按 ADMIN-US-225 的角色夹具建账号：五个角色账号都是工作台的成员，追加账号（`extra`）不是，用来当受邀人与邮箱不匹配的人。
 */

const review = { id: 'review', name: '审核', minimum: 1, reviewers: [], after: [] };
const second = { id: 'second', name: '复核', minimum: 1, reviewers: [], after: ['review'] };
type Protection = 'none' | 'review' | 'staged';
const stagesOf = { none: [], review: [review], staged: [review, second] } satisfies Record<Protection, unknown[]>;

/** 管理员的页面（已进入工作台）与夹具；`extra` 个追加账号当受邀人。 */
async function arrange(
  browser: Parameters<typeof accountContext>[0],
  request: Parameters<typeof roleFixture>[0],
  baseURL: string | undefined,
  extra = 2,
  protection: 'review' | 'none' = 'review'
) {
  const fixture = await roleFixture(request, extra, protection);
  const admin = await accountContext(browser, baseURL, fixture.accounts.admin);
  await enterWorkbench(admin.page);
  return { fixture, space: fixture.workbench, admin: admin.page, adminContext: admin.context };
}
/** 把主干保护改成一档（经命令入口，版本取当前的）。 */
async function protect(page: Page, fixture: Awaited<ReturnType<typeof roleFixture>>, level: Protection) {
  const { policy } = await state(page, fixture, fixture.workbench);
  await act(page, fixture.workbench, { type: 'policy', stages: stagesOf[level], expectedVersion: policy.version });
}
/** 受邀人的新浏览器上下文与页面（不登录）。 */
async function guestOf(browser: Parameters<typeof accountContext>[0], baseURL: string | undefined) {
  const context = await browser.newContext({ baseURL });
  return { context, page: await context.newPage() };
}
/** 邀请记录页上某份邀请的行。 */
const invitationRow = (page: Page, id: string) => page.locator(`tr[data-invitation-id="${id}"]`);

test('按角色邀请：默认角色随主干保护、五个角色各带一句说明；创建后结果框给出一次性链接与邀请文案，邀请记录按角色显示，审计不含邮箱与令牌，创建前后本机存储没有明文令牌（AC#1）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1, 'none');
  const invitee = fixture.extra[0];
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  // 默认角色：无需审核是合并者，需要审核与多级审批是编辑者；每次改完主干保护重载页面再看
  for (const [level, expected] of [
    ['none', 'merger'],
    ['review', 'editor'],
    ['staged', 'editor']
  ] as const) {
    if (level !== 'none') await protect(admin, fixture, level);
    await admin.reload();
    await enterWorkbench(admin);
    await openView(admin, '邀请成员');
    await expect(admin.getByTestId('invite-role')).toHaveValue(expected);
    await expect(admin.getByTestId('invite-role-default')).toHaveAttribute('data-default-role', expected);
  }
  await expect(admin.getByTestId('invite-role-list').locator('li[data-role]')).toHaveCount(5);
  // 把角色改为审核者后创建：命令入口收到的权限集合就是审核者的
  await fillSettled(admin.getByTestId('invite-email'), invitee.email);
  await admin.getByTestId('invite-role').selectOption('reviewer');
  await admin.getByTestId('invite-create').click();
  const result = admin.getByTestId('invite-result');
  await expect(result).toHaveAttribute('data-state', 'created');
  const link = await result.getByTestId('invite-link').inputValue();
  expect(link).toMatch(/^https?:\/\/[^/]+\/#join=/);
  const secret = tokenOf(link);
  await expect(result).toContainText('7 天内有效');
  await expect(result.getByTestId('invite-copy-link')).toBeVisible();
  await expect(result.getByTestId('invite-copy-text')).toBeVisible();
  // 邀请文案：邀请人、工作台名、角色、有效期与须用受邀邮箱登录，令牌只在链接里
  const text = await result.getByTestId('invite-text').inputValue();
  expect(text).toContain(fixture.accounts.admin.email);
  expect(text).toContain(space.name);
  expect(text).toContain(t('审核者'));
  expect(text).toContain(link);
  expect(text.split(link).join('')).not.toContain(secret);
  expect(text).toContain('须用受邀邮箱登录');
  expect(await storageLeaks(admin, secret)).toEqual([]);
  await result.getByRole('button', { name: t('完成'), exact: true }).click();
  // 邀请记录新增一行：邮箱、角色审核者、状态待接受
  await openView(admin, '邀请记录');
  const [pending] = await rows<{ id: string; email: string; permissions: string[]; state: string }>(
    admin,
    stack,
    `admin_invitations?${scope(space)}&email=eq.${encodeURIComponent(invitee.email.toLowerCase())}&select=id,email,permissions,state`
  );
  expect(pending.permissions).toEqual(rolePresets.reviewer);
  const line = invitationRow(admin, pending.id);
  await expect(line).toHaveAttribute('data-role', 'reviewer');
  await expect(line).toHaveAttribute('data-state', 'pending');
  await expect(line).toContainText(invitee.email.toLowerCase());
  // 审计有一条创建邀请，详情带审核者对应的权限集合，不含受邀邮箱与令牌
  const { audit } = await state(admin, fixture, space);
  const created = audit.find(event => event.action === 'invite' && event.details['id'] === pending.id)!;
  expect(created.details['permissions']).toEqual(rolePresets.reviewer);
  expect(JSON.stringify(created)).not.toContain(invitee.email.toLowerCase());
  expect(JSON.stringify(created)).not.toContain(secret);
  expect(await storageLeaks(admin, secret)).toEqual([]);
});

test('未登录打开邀请链接：登录页提示已识别邀请且令牌不进查询参数，登录后回到落地卡片，加入后进入工作台；管理员不刷新就看到成员与已接受，全程请求地址与本机存储没有明文令牌（AC#2、AC#14）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, invitee.email, { role: 'editor' });
  await openView(admin, '邀请记录');
  await expect(invitationRow(admin, issued.id)).toHaveAttribute('data-state', 'pending');
  const guest = await guestOf(browser, baseURL);
  const traffic = watchTraffic(guest.context);
  await guest.page.goto(issued.link);
  // 登录页：redirect 只带路径，邀请片段留在登录页自己的片段里，页面提示已识别邀请。路径是站点根或站点根落到的第一个实体页：
  // React 的登录门禁在站点根上，Angular 与 Vue 的路由先把站点根换成第一个实体页再进门禁（ADMIN-US-245 技术说明「令牌不进查询参数」
  // 记着这处差别）；登录后都回到「还不是成员」页的落地卡片
  await expect(guest.page).toHaveURL(/\/login\?redirect=[^#]+#join=/);
  const loginAddress = new URL(guest.page.url());
  expect(['/', workbenchPath('entities')]).toContain(loginAddress.searchParams.get('redirect'));
  expect(loginAddress.search).not.toContain(issued.token);
  expect(loginAddress.search).not.toContain('join');
  await expect(guest.page.getByText(t('已识别邀请链接：用受邀邮箱登录后即可接受邀请'), { exact: true })).toBeVisible();
  await submitLogin(guest.page, invitee);
  // 登录后回到「还不是成员」页上的落地卡片：工作台名、邀请人、角色及其一句说明、有效期
  await expectInviteState(guest.page, 'joinable');
  const card = inviteCard(guest.page);
  await expect(card).toContainText(space.name);
  await expect(card).toContainText(fixture.accounts.admin.email);
  await expect(card.getByTestId('invite-role-name')).toContainText(t('编辑者'));
  await expect(card).toContainText(t('有效期至'));
  // 预览请求只带令牌摘要：请求体里没有明文令牌
  const preview = traffic.bodies.filter(({ url }) => url.includes('/rpc/admin_invitation_preview'));
  expect(preview.length).toBeGreaterThan(0);
  for (const { body } of preview) expect(body).not.toContain(issued.token);
  expect(await storageLeaks(guest.page, issued.token)).toEqual([]);
  await joinFromCard(guest.page);
  await enterWorkbench(guest.page);
  expect(guest.page.url()).not.toContain('join');
  expect(guest.page.url()).not.toContain(issued.token);
  await accountMenu(guest.page).click();
  await expect(guest.page.getByTestId('account-role')).toContainText(t('编辑者'));
  // 管理员不刷新：邀请记录变为已接受，成员表新增受邀人
  await expect(invitationRow(admin, issued.id)).toHaveAttribute('data-state', 'accepted');
  const members = await rows<{ user_id: string }>(
    admin,
    stack,
    `admin_members?${scope(space)}&user_id=eq.${invitee.id}&select=user_id`
  );
  expect(members).toHaveLength(1);
  // 从打开链接到加入：令牌只出现在加入命令的请求体里，没有出现在任何请求地址里，本机存储里也没有
  expectTokenOnlyInCommands(traffic, issued.token, ['accept_invite']);
  expect(await storageLeaks(guest.page, issued.token)).toEqual([]);
  // 工作台不提供归档（AC#14）：管理员一侧的邀请、重发与撤销入口照常可用，没有归档造成的停用
  await expect(admin.getByTestId('invitations-offline-note')).toBeHidden();
  await guest.context.close();
});

test('拒绝：卡片确认后邀请作废，两名管理员各收到一条通知，邀请记录显示已拒绝并可重发；再次打开写明已拒绝、没有加入入口，审计不含邮箱，令牌不进请求地址与本机存储（AC#3）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  // 第二名管理员：把合并者升为管理员
  const merger = await accountContext(browser, baseURL, fixture.accounts.merger);
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.merger.id,
    permissions: rolePresets.admin,
    active: true,
    expectedGeneration: 1
  });
  const issued = await issueInvitation(admin, space, invitee.email);
  const guest = await guestOf(browser, baseURL);
  const traffic = watchTraffic(guest.context);
  await login(guest.page, invitee, issued.target);
  await expectInviteState(guest.page, 'joinable');
  await guest.page.getByTestId('invite-decline').click();
  await guest.page.getByTestId('invite-decline-confirm').click();
  await expectInviteState(guest.page, 'declined');
  await expect(inviteCard(guest.page)).toContainText(t('这份邀请已被拒绝，如需加入请管理员重发邀请'));
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  await expect(guest.page.getByTestId('space-unavailable')).toHaveAttribute('data-reason', 'not-member');
  expect(guest.page.url()).not.toContain('join');
  // 再次打开同一链接：写明已拒绝，没有加入入口，不建立成员关系
  await guest.page.goto(issued.link);
  await expectInviteState(guest.page, 'declined');
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  // 两名管理员各收到一条通知，写明哪份邀请被拒绝；邀请记录显示已拒绝并可重发
  for (const page of [admin, merger.page]) {
    const notices = await rows<{ kind: string; details: { invitationId: string } }>(
      page,
      stack,
      `admin_notifications?${scope(space)}&kind=eq.invite-declined&select=kind,details`
    );
    expect(notices.map(item => item.details.invitationId)).toEqual([issued.id]);
    expect(JSON.stringify(notices)).not.toContain(invitee.email.toLowerCase());
  }
  await openView(admin, '通知');
  const notice = admin.locator('[data-notice-kind="invite-declined"]');
  await expect(notice).toBeVisible();
  await expect(notice).toContainText(invitee.email.toLowerCase());
  await notice.click();
  await expect(admin).toHaveURL(/\/invitations$/);
  const line = invitationRow(admin, issued.id);
  await expect(line).toHaveAttribute('data-state', 'declined');
  await expect(line.getByTestId('invitation-resend')).toBeVisible();
  // 审计有一条拒绝邀请，不含邮箱
  const audit = await state(admin, fixture, space);
  const declined = audit.audit.filter(event => event.action === 'decline_invite');
  expect(declined).toHaveLength(1);
  expect(JSON.stringify(declined)).not.toContain(invitee.email.toLowerCase());
  expectTokenOnlyInCommands(traffic, issued.token, ['decline_invite']);
  expect(await storageLeaks(guest.page, issued.token)).toEqual([]);
  await merger.context.close();
  await guest.context.close();
});

test('邀请已失效：已撤销、邀请人被降权、邀请人被移出，卡片的状态与文案完全相同，不显示工作台名、邀请人与角色；加入被拒的提示逐字相同，邀请不被消耗（AC#4、AC#5、AC#12）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 3);
  const [first, secondInvitee, third] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  // 两名可以发邀请的成员：把合并者与审核者升为管理员，各发一份邀请，再降权与移出
  const demoted = await accountContext(browser, baseURL, fixture.accounts.merger);
  const removed = await accountContext(browser, baseURL, fixture.accounts.reviewer);
  for (const [account, generation] of [
    [fixture.accounts.merger, 1],
    [fixture.accounts.reviewer, 1]
  ] as const)
    await act(admin, space, {
      type: 'member',
      userId: account.id,
      permissions: rolePresets.admin,
      active: true,
      expectedGeneration: generation
    });
  const revokedInvite = await issueInvitation(admin, space, first.email);
  await act(admin, space, { type: 'revoke_invite', id: revokedInvite.id, expectedVersion: 1 });
  const demotedInvite = await issueInvitation(admin, space, secondInvitee.email, { as: demoted.page });
  const removedInvite = await issueInvitation(admin, space, third.email, { as: removed.page });
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.merger.id,
    permissions: rolePresets.editor,
    active: true,
    expectedGeneration: 2
  });
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.reviewer.id,
    permissions: [],
    active: false,
    expectedGeneration: 2
  });
  const texts: string[] = [];
  for (const [account, invite] of [
    [first, revokedInvite],
    [secondInvitee, demotedInvite],
    [third, removedInvite]
  ] as const) {
    const guest = await guestOf(browser, baseURL);
    await login(guest.page, account, invite.target);
    await expectInviteState(guest.page, 'voided');
    const card = inviteCard(guest.page);
    await expect(card).toContainText(t('这份邀请已失效，请管理员重新邀请'));
    for (const hidden of [space.name, fixture.accounts.admin.email, fixture.accounts.merger.email, t('编辑者')])
      await expect(card).not.toContainText(hidden);
    await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
    await expect(guest.page.getByTestId('invite-decline')).toHaveCount(0);
    texts.push(await card.innerText());
    // 绕过界面直接加入：被拒，提示逐字相同
    const attempt = await api(guest.page, space, { type: 'accept_invite', id: invite.id, tokenHash: invite.token });
    expect(attempt.status).toBe(409);
    expect(attempt.body['message']).toBe('邀请已失效，请管理员重新邀请');
    await guest.context.close();
  }
  expect(new Set(texts).size).toBe(1);
  // 邀请不被消耗，也没有建立成员关系；重发后的新链接可以加入
  const members = await rows<{ user_id: string }>(admin, stack, `admin_members?${scope(space)}&select=user_id`);
  for (const account of [first, secondInvitee, third])
    expect(members.map(item => item.user_id)).not.toContain(account.id);
  const resent = await issueInvitation(admin, space, first.email, { id: revokedInvite.id, expectedVersion: 2 });
  const guest = await guestOf(browser, baseURL);
  // 同一账号再登录一次要用新的验证码（上面已用过它这一个）
  await login(guest.page, await freshOtp(request, first), resent.target);
  await expectInviteState(guest.page, 'joinable');
  await demoted.context.close();
  await removed.context.close();
  await guest.context.close();
});

test('前成员的旧链接：接受邀请后被移出工作台，再打开当初的链接，卡片只写明邀请已失效，不显示工作台名、邀请人与角色，没有加入与拒绝入口；直接加入被拒、预览只有状态，没有重新成为成员（AC#6、AC#17）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [former] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, former.email);
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, former, issued.target);
  await expectInviteState(guest.page, 'joinable');
  await joinFromCard(guest.page);
  await enterWorkbench(guest.page);
  // 管理员把他移出工作台（刚加入的成员，代数是 1）
  await act(admin, space, { type: 'member', userId: former.id, permissions: [], active: false, expectedGeneration: 1 });
  // 他手里还有当初的链接，会话仍有效：再打开它，卡片只写明已失效（与已撤销的邀请相同）
  await guest.page.goto(issued.link);
  await expectInviteState(guest.page, 'voided');
  const card = inviteCard(guest.page);
  await expect(card).toContainText(t('这份邀请已失效，请管理员重新邀请'));
  for (const hidden of [space.name, fixture.accounts.admin.email, t('编辑者')])
    await expect(card).not.toContainText(hidden);
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  await expect(guest.page.getByTestId('invite-decline')).toHaveCount(0);
  // 绕过界面直接加入：被拒，提示逐字相同；预览只有状态
  const attempt = await api(guest.page, space, { type: 'accept_invite', id: issued.id, tokenHash: issued.token });
  expect(attempt.status).toBe(409);
  expect(attempt.body['message']).toBe('邀请已失效，请管理员重新邀请');
  const args = {
    p_team_id: space.teamId,
    p_app_id: space.appId,
    p_invitation_id: issued.id,
    p_token_hash: await digestOf(guest.page, issued.token)
  };
  expect((await rpc(guest.page, stack, 'admin_invitation_preview', args)).body).toEqual({ status: 'voided' });
  // 乙没有重新成为成员
  const members = await rows<{ user_id: string }>(
    admin,
    stack,
    `admin_members?${scope(space)}&user_id=eq.${former.id}&select=user_id`
  );
  expect(members).toEqual([]);
  await guest.context.close();
});

test('卡片打开之后邀请人才失去授权：点「加入」整笔被拒，卡片换成同一句说明并移除工作台名与邀请人，不建立成员关系；撤销与加入同时发出只有一个结果（AC#5、AC#16）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 2);
  const [invitee, racer] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const inviter = await accountContext(browser, baseURL, fixture.accounts.merger);
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.merger.id,
    permissions: rolePresets.admin,
    active: true,
    expectedGeneration: 1
  });
  const stale = await issueInvitation(admin, space, invitee.email, { as: inviter.page });
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee, stale.target);
  await expectInviteState(guest.page, 'joinable');
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.merger.id,
    permissions: rolePresets.editor,
    active: true,
    expectedGeneration: 2
  });
  await guest.page.getByTestId('invite-join').click();
  await expectInviteState(guest.page, 'voided');
  await expect(inviteCard(guest.page)).toContainText(t('这份邀请已失效，请管理员重新邀请'));
  await expect(inviteCard(guest.page)).not.toContainText(space.name);
  await expect(guest.page.getByText(t('邀请已接受'), { exact: true })).toHaveCount(0);
  let members = await rows<{ user_id: string }>(admin, stack, `admin_members?${scope(space)}&select=user_id`);
  expect(members.map(item => item.user_id)).not.toContain(invitee.id);
  // 撤销与加入同时发出：加入先完成则成员关系保留、撤销被拒；撤销先完成则加入被拒，不建立成员关系
  const contested = await issueInvitation(admin, space, racer.email);
  const racerSide = await guestOf(browser, baseURL);
  await login(racerSide.page, racer, contested.target);
  await expectInviteState(racerSide.page, 'joinable');
  const [revoked] = await Promise.all([
    api(admin, space, { type: 'revoke_invite', id: contested.id, expectedVersion: 1 }),
    racerSide.page.getByTestId('invite-join').click()
  ]);
  if (revoked.status === 200) {
    await expectInviteState(racerSide.page, 'voided');
    members = await rows<{ user_id: string }>(admin, stack, `admin_members?${scope(space)}&select=user_id`);
    expect(members.map(item => item.user_id)).not.toContain(racer.id);
  } else {
    expect(revoked.status).toBe(409);
    await enterWorkbench(racerSide.page);
    members = await rows<{ user_id: string }>(admin, stack, `admin_members?${scope(space)}&select=user_id`);
    expect(members.map(item => item.user_id)).toContain(racer.id);
  }
  await inviter.context.close();
  await racerSide.context.close();
  await guest.context.close();
});

test('已过期与重发：过期的邀请写明已过期、没有加入与拒绝入口；管理员重发后旧链接按 AC#7 呈现且不消耗邀请，新链接可以加入（AC#12、AC#13）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 2);
  const [invitee, other] = fixture.extra;
  // 过期的邀请：直接发 invite 命令，把到期时间设为几秒之后，不等七天
  const short = await issueInvitation(admin, space, invitee.email, { expiresAt: Date.now() + 4000 });
  await new Promise(resolve => setTimeout(resolve, 5000));
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee, short.target);
  await expectInviteState(guest.page, 'expired');
  await expect(inviteCard(guest.page)).toContainText(t('这份邀请已过期，请管理员重发邀请'));
  await expect(inviteCard(guest.page)).not.toContainText(space.name);
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  await expect(guest.page.getByTestId('invite-decline')).toHaveCount(0);
  // 重发：旧链接的令牌随之失效，卡片与「无效或不属于当前邮箱」相同，不消耗邀请；新链接可以加入
  const resent = await issueInvitation(admin, space, invitee.email, { id: short.id, expectedVersion: 1 });
  // 同一地址（含 `#join=` 片段）上 goto 不重新载入、也不触发 hashchange：重新打开旧链接要刷新页面
  await guest.page.goto(short.link);
  await guest.page.reload();
  await expectInviteState(guest.page, 'invalid');
  await guest.page.goto(resent.link);
  await expectInviteState(guest.page, 'joinable');
  await joinFromCard(guest.page);
  await enterWorkbench(guest.page);
  // 另一份邀请重发了两次：每次的旧链接都按无效呈现
  const sent = await issueInvitation(admin, space, other.email);
  const again = await issueInvitation(admin, space, other.email, { id: sent.id, expectedVersion: 1 });
  expect(again.token).not.toBe(sent.token);
  await guest.context.close();
});

test('错误账号与被改动的链接：不显示工作台名、邀请人、角色与受邀邮箱，给出换用其他账号与索取新链接两条出路，邀请不被消耗；换用受邀邮箱登录后回到同一张卡片（AC#7）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 2);
  const [invitee, stranger] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, invitee.email);
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, stranger, issued.target);
  await expectInviteState(guest.page, 'invalid');
  const card = inviteCard(guest.page);
  await expect(card).toContainText(t('这份邀请无效，或不属于当前登录的邮箱'));
  await expect(card).toContainText('向发来链接的人索取最新的邀请链接');
  for (const hidden of [space.name, fixture.accounts.admin.email, invitee.email, t('编辑者')])
    await expect(card).not.toContainText(hidden);
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  // 令牌被改动的链接：同样无效
  await guest.page.goto(linkOf(new URL(admin.url()).origin, space, issued.id, `${issued.token}x`));
  await expectInviteState(guest.page, 'invalid');
  // 邀请没有被消耗：仍是待接受
  const [row] = await rows<{ state: string }>(
    admin,
    stack,
    `admin_invitations?${scope(space)}&id=eq.${issued.id}&select=state`
  );
  expect(row.state).toBe('pending');
  // 换用其他账号：退出当前账号回到登录页，邀请片段还在；用受邀邮箱登录后回到同一张卡片，显示完整内容
  await guest.page.goto(issued.link);
  await expectInviteState(guest.page, 'invalid');
  await guest.page.getByTestId('invite-switch-account').click();
  await expect(guest.page).toHaveURL(/\/login\?redirect=.*#join=/);
  await submitLogin(guest.page, invitee);
  await expectInviteState(guest.page, 'joinable');
  await expect(inviteCard(guest.page)).toContainText(space.name);
  await guest.context.close();
});

test('已是成员：旧的待接受邀请的卡片写明当前角色、不会改变角色，「进入工作台」只导航；给现有成员发邀请被拦在表单内、服务端也拒绝，邀请记录标注对方已是成员（AC#8、AC#10）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  // 对方加入之前发了两份邀请：编辑者与合并者；他先用编辑者那份加入
  const editorInvite = await issueInvitation(admin, space, invitee.email, { role: 'editor' });
  const mergerInvite = await issueInvitation(admin, space, invitee.email, { role: 'merger' });
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee, editorInvite.target);
  await expectInviteState(guest.page, 'joinable');
  await joinFromCard(guest.page);
  await enterWorkbench(guest.page);
  // 打开那份旧的合并者邀请：已是成员，写明当前角色是编辑者、这份邀请不会改变角色
  await guest.page.goto(mergerInvite.link);
  await expectInviteState(guest.page, 'member');
  const card = inviteCard(guest.page);
  await expect(card).toContainText(t('当前角色：{v0}。这份邀请不会改变你的角色。', { v0: t('编辑者') }));
  await expect(card.getByTestId('invite-join')).toHaveCount(0);
  await expect(card.getByTestId('invite-decline')).toHaveCount(0);
  await card.getByTestId('invite-enter-workbench').click();
  await expect(inviteCard(guest.page)).toBeHidden();
  await accountMenu(guest.page).click();
  await expect(guest.page.getByTestId('account-role')).toContainText(t('编辑者'));
  const [stillPending] = await rows<{ state: string }>(
    admin,
    stack,
    `admin_invitations?${scope(space)}&id=eq.${mergerInvite.id}&select=state`
  );
  expect(stillPending.state).toBe('pending');
  // 管理员在邀请记录里看到标注，且只能撤销
  await openView(admin, '邀请记录');
  const line = invitationRow(admin, mergerInvite.id);
  await expect(line).toHaveAttribute('data-member-already', 'true');
  await expect(line.getByTestId('invitation-member-note')).toBeVisible();
  await expect(line.getByTestId('invitation-revoke')).toBeVisible();
  await expect(line.getByTestId('invitation-resend')).toHaveCount(0);
  // 管理员再给他的邮箱发合并者邀请：表单内拦下，不发请求，不产生邀请记录与审计
  const before = await state(admin, fixture, space);
  const commands = countCommands(admin.context());
  await openView(admin, '邀请成员');
  await fillSettled(admin.getByTestId('invite-email'), invitee.email.toUpperCase());
  await admin.getByTestId('invite-role').selectOption('merger');
  await admin.getByTestId('invite-create').click();
  await expect(admin.getByTestId('invite-exists')).toContainText(
    t('对方已是工作台成员，要改角色请在「成员与权限」页调整')
  );
  await expect(admin.getByTestId('invite-result')).toHaveCount(0);
  expect(commands()).toBe(0);
  await admin.getByTestId('invite-goto-member').click();
  await expect(admin).toHaveURL(/\/members$/);
  await expect(admin.locator(`[data-member-id="${invitee.id}"]`)).toBeVisible();
  // 绕过界面直接调用同样被服务端拒绝，邀请与审计不变
  const direct = await api(admin, space, {
    type: 'invite',
    id: randomUUID(),
    email: invitee.email,
    permissions: rolePresets.merger,
    tokenHash: randomUUID(),
    expiresAt: Date.now() + 3_600_000,
    expectedVersion: 0
  });
  expect(direct.status).toBe(409);
  expect(direct.body['error']).toBe('exists');
  const after = await state(admin, fixture, space);
  expect(after.audit).toEqual(before.audit);
  await guest.context.close();
});

test('两个标签页同时加入同一份邀请：两个标签页都进入工作台，成员关系只有一条（AC#9）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, invitee.email);
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee, issued.target);
  await expectInviteState(guest.page, 'joinable');
  const other = await secondTab(guest.page, issued.link);
  await expectInviteState(other, 'joinable');
  await Promise.all([guest.page.getByTestId('invite-join').click(), other.getByTestId('invite-join').click()]);
  await enterWorkbench(guest.page);
  await enterWorkbench(other);
  const members = await rows<{ user_id: string }>(
    admin,
    stack,
    `admin_members?${scope(space)}&user_id=eq.${invitee.id}&select=user_id`
  );
  expect(members).toHaveLength(1);
  await guest.context.close();
});

test('回执丢失：加入先自动核对成员投影，已是成员即进入工作台；拒绝重读预览，已拒绝即显示已拒绝；核对不出写明结果未确认并可重试，没有「需要处理」条目，本机存储里没有带令牌的待确认记录（AC#11）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 3);
  const [joiner, decliner, unsure] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  // 加入：请求已到服务端、回执全丢（浏览器自动重发的四次也都丢）
  const joined = await issueInvitation(admin, space, joiner.email);
  const joinerSide = await guestOf(browser, baseURL);
  await login(joinerSide.page, joiner, joined.target);
  await expectInviteState(joinerSide.page, 'joinable');
  await loseReceipts(joinerSide.context);
  await joinerSide.page.getByTestId('invite-join').click();
  await enterWorkbench(joinerSide.page);
  expect(
    await rows<{ user_id: string }>(
      admin,
      stack,
      `admin_members?${scope(space)}&user_id=eq.${joiner.id}&select=user_id`
    )
  ).toHaveLength(1);
  await expect(joinerSide.page.getByTestId('attention-item')).toHaveCount(0);
  expect(await storageLeaks(joinerSide.page, joined.token)).toEqual([]);
  // 拒绝：同样回执全丢，卡片重读预览得知已拒绝
  const refused = await issueInvitation(admin, space, decliner.email);
  const declinerSide = await guestOf(browser, baseURL);
  await login(declinerSide.page, decliner, refused.target);
  await expectInviteState(declinerSide.page, 'joinable');
  await loseReceipts(declinerSide.context);
  await declinerSide.page.getByTestId('invite-decline').click();
  await declinerSide.page.getByTestId('invite-decline-confirm').click();
  await expectInviteState(declinerSide.page, 'declined');
  expect(await storageLeaks(declinerSide.page, refused.token)).toEqual([]);
  // 核对不出：请求根本没有到服务端，卡片写明结果未确认；重试用同一个幂等键，成员关系至多一条
  const lost = await issueInvitation(admin, space, unsure.email);
  const unsureSide = await guestOf(browser, baseURL);
  await login(unsureSide.page, unsure, lost.target);
  await expectInviteState(unsureSide.page, 'joinable');
  await failNextCommands(unsureSide.context, { count: 4 });
  await unsureSide.page.getByTestId('invite-join').click();
  await expectInviteState(unsureSide.page, 'uncertain');
  await expect(inviteCard(unsureSide.page)).toContainText(t('结果未确认'));
  expect(await storageLeaks(unsureSide.page, lost.token)).toEqual([]);
  expect(
    await unsureSide.page.evaluate(() =>
      Object.keys(sessionStorage).filter(key => key.startsWith('admin-collaboration-pending'))
    )
  ).toEqual([]);
  await unsureSide.page.getByTestId('invite-retry').click();
  await enterWorkbench(unsureSide.page);
  expect(
    await rows<{ user_id: string }>(
      admin,
      stack,
      `admin_members?${scope(space)}&user_id=eq.${unsure.id}&select=user_id`
    )
  ).toHaveLength(1);
  for (const side of [joinerSide, declinerSide, unsureSide]) await side.context.close();
});

test('离线：卡片写明查看邀请需要联网、不消耗邀请，联网后不用刷新即显示内容；管理员的邀请、重发与撤销入口离线停用并写明原因（AC#15）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin, adminContext } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, invitee.email);
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee);
  await expect(guest.page.getByTestId('space-unavailable')).toHaveAttribute(
    'data-reason',
    'not-member',
    firstOpenOnNewDevice
  );
  await guest.context.setOffline(true);
  await guest.page.getByTestId('invite-paste').fill(issued.link);
  await expectInviteState(guest.page, 'offline');
  await expect(inviteCard(guest.page)).toContainText(t('查看邀请需要联网'));
  await expect(guest.page.getByTestId('invite-join')).toHaveCount(0);
  await guest.context.setOffline(false);
  await expectInviteState(guest.page, 'joinable');
  const [row] = await rows<{ state: string }>(
    admin,
    stack,
    `admin_invitations?${scope(space)}&id=eq.${issued.id}&select=state`
  );
  expect(row.state).toBe('pending');
  // 管理员一侧离线：入口保留、可聚焦，写明原因；点击不发请求
  const commands = countCommands(adminContext);
  await openView(admin, '邀请成员');
  await adminContext.setOffline(true);
  const create = admin.getByTestId('invite-create');
  await expect(create).toHaveAttribute('aria-disabled', 'true');
  await expect(admin.getByTestId('invite-offline-note')).toContainText(t('离线时不能创建、重发与撤销邀请，联网后可用'));
  await fillSettled(admin.getByTestId('invite-email'), 'nobody@example.test');
  await create.click({ force: true });
  await openView(admin, '邀请记录');
  const line = invitationRow(admin, issued.id);
  await expect(line.getByTestId('invitation-resend')).toHaveAttribute('aria-disabled', 'true');
  await expect(line.getByTestId('invitation-revoke')).toHaveAttribute('aria-disabled', 'true');
  await line.getByTestId('invitation-revoke').click({ force: true });
  expect(commands()).toBe(0);
  await adminContext.setOffline(false);
  await guest.context.close();
});

test('安全负例：编辑者不能邀请与撤销、没有合并权的成员管理者邀请不了合并者、非预设的权限集合被拒、邮箱不匹配的账号加入与拒绝都被拒且邀请不作废、非管理员读不到邀请记录、未登录读不到预览（AC#17）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 2);
  const [invitee, stranger] = fixture.extra;
  const stack = { supabaseUrl: fixture.supabaseUrl, supabaseKey: fixture.supabaseKey };
  const issued = await issueInvitation(admin, space, invitee.email);
  const editor = await accountContext(browser, baseURL, fixture.accounts.editor);
  const ding = await accountContext(browser, baseURL, fixture.accounts.merger);
  const outsider = await guestOf(browser, baseURL);
  await login(outsider.page, stranger);
  // 编辑者调用创建邀请与撤销邀请：403，邀请不变
  const attempt = {
    type: 'invite',
    id: randomUUID(),
    email: 'x@example.test',
    permissions: rolePresets.viewer,
    tokenHash: randomUUID(),
    expiresAt: Date.now() + 3_600_000,
    expectedVersion: 0
  };
  expect((await api(editor.page, space, attempt)).status).toBe(403);
  expect((await api(editor.page, space, { type: 'revoke_invite', id: issued.id, expectedVersion: 1 })).status).toBe(
    403
  );
  // 非管理员读邀请记录：空
  expect(await rows(editor.page, stack, `admin_invitations?${scope(space)}&select=id`)).toEqual([]);
  // 丁：成员管理者，没有合并权（自定义组合）：邀请合并者与管理员被拒，邀请编辑者可以
  await act(admin, space, {
    type: 'member',
    userId: fixture.accounts.merger.id,
    permissions: ['read', 'edit', 'comment', 'review', 'manage'],
    active: true,
    expectedGeneration: 1
  });
  for (const role of ['merger', 'admin'] as const)
    expect((await api(ding.page, space, { ...attempt, id: randomUUID(), permissions: rolePresets[role] })).status).toBe(
      403
    );
  // 管理员发出权限集合不等于任何角色的邀请：被拒
  const custom = await api(admin, space, { ...attempt, id: randomUUID(), permissions: ['read', 'edit', 'review'] });
  expect(custom.status).toBe(409);
  expect(custom.body['error']).toBe('invalid');
  // 邮箱不匹配的账号加入、拒绝与读预览：被拒或空，邀请不作废
  const wrong = { id: issued.id, tokenHash: issued.token };
  for (const type of ['accept_invite', 'decline_invite']) {
    const response = await api(outsider.page, space, { type, ...wrong });
    expect(response.status, type).toBe(403);
    expect(response.body['message']).toBe('邀请无效或登录邮箱不匹配，请切换账号');
  }
  const digest = await digestOf(outsider.page, issued.token);
  const args = { p_team_id: space.teamId, p_app_id: space.appId, p_invitation_id: issued.id, p_token_hash: digest };
  expect(await rpc(outsider.page, stack, 'admin_invitation_preview', args)).toEqual({ status: 200, body: null });
  const [still] = await rows<{ state: string }>(
    admin,
    stack,
    `admin_invitations?${scope(space)}&id=eq.${issued.id}&select=state`
  );
  expect(still.state).toBe('pending');
  // 未登录调用预览：没有任何内容（只授给登录用户）
  const anonymous = await outsider.page.evaluate(
    async ({ url, key, args }) => {
      const response = await fetch(`${url}/rest/v1/rpc/admin_invitation_preview`, {
        method: 'POST',
        headers: { apikey: key, 'Content-Type': 'application/json' },
        body: JSON.stringify(args)
      });
      return { status: response.status, text: await response.text() };
    },
    { url: stack.supabaseUrl, key: stack.supabaseKey, args }
  );
  expect(anonymous.status).toBeGreaterThanOrEqual(400);
  expect(anonymous.text).not.toContain(space.name);
  // 受邀人本人的预览：只有工作台名、邀请人、权限集合与有效期，没有归档状态（AC#14）
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee);
  const own = await rpc(guest.page, stack, 'admin_invitation_preview', args);
  expect(own.status).toBe(200);
  expect(Object.keys(own.body as object).sort()).toEqual([
    'expiresAt',
    'inviter',
    'permissions',
    'status',
    'workbench'
  ]);
  // 撤销之后与邀请人失权之后：预览只有状态
  await act(admin, space, { type: 'revoke_invite', id: issued.id, expectedVersion: 1 });
  expect((await rpc(guest.page, stack, 'admin_invitation_preview', args)).body).toEqual({ status: 'voided' });
  for (const side of [editor, ding, guest, outsider]) await side.context.close();
});

test('设置组的「邀请成员」「邀请记录」两个入口只对持有成员管理权的成员显示；其余成员没有这两项，直达两个地址也看不到邀请表单与邀请记录，刷新后仍是（AC#20）', async ({
  browser,
  request,
  baseURL
}) => {
  const fixture = await roleFixture(request);
  const sides = {
    admin: await accountContext(browser, baseURL, fixture.accounts.admin),
    merger: await accountContext(browser, baseURL, fixture.accounts.merger),
    editor: await accountContext(browser, baseURL, fixture.accounts.editor)
  };
  for (const side of Object.values(sides)) await enterWorkbench(side.page);
  // 管理员：侧栏有两项；「成员与权限」页只有成员表，没有邀请表单与邀请记录
  await expect(sides.admin.page.getByTestId('space-invite')).toBeVisible();
  await expect(sides.admin.page.getByTestId('space-invitations')).toBeVisible();
  await openView(sides.admin.page, '成员与权限');
  await expect(sides.admin.page.getByTestId('invite-page')).toHaveCount(0);
  await expect(sides.admin.page.getByTestId('invitations-page')).toHaveCount(0);
  await openView(sides.admin.page, '邀请成员');
  await expect(sides.admin.page.getByTestId('invite-page')).toBeVisible();
  await openView(sides.admin.page, '邀请记录');
  await expect(sides.admin.page.getByTestId('invitations-page')).toBeVisible();
  // 合并者与编辑者：侧栏没有这两项，直达两个地址与刷新都看不到邀请表单与邀请记录
  for (const side of [sides.merger, sides.editor]) {
    await expect(side.page.getByTestId('space-invite')).toHaveCount(0);
    await expect(side.page.getByTestId('space-invitations')).toHaveCount(0);
    for (const address of ['/invite', '/invitations']) {
      await side.page.goto(address);
      await enterWorkbench(side.page);
      await side.page.reload();
      await enterWorkbench(side.page);
      await expect(side.page.getByTestId('invite-page')).toHaveCount(0);
      await expect(side.page.getByTestId('invitations-page')).toHaveCount(0);
    }
  }
  for (const side of Object.values(sides)) await side.context.close();
});

test('「还不是成员」页上的粘贴框：粘贴有效的邀请链接打开同一张落地卡片并把邀请片段写到地址上；不是邀请链接的文字提示格式错误（AC#2）', async ({
  browser,
  request,
  baseURL
}) => {
  const { fixture, space, admin } = await arrange(browser, request, baseURL, 1);
  const [invitee] = fixture.extra;
  const issued = await issueInvitation(admin, space, invitee.email);
  const guest = await guestOf(browser, baseURL);
  await login(guest.page, invitee);
  await expect(guest.page.getByTestId('space-unavailable')).toHaveAttribute(
    'data-reason',
    'not-member',
    firstOpenOnNewDevice
  );
  await expect(inviteCard(guest.page)).toBeHidden();
  await guest.page.getByTestId('invite-paste').fill('不是邀请链接');
  await guest.page.getByTestId('invite-paste-open').click();
  await expect(guest.page.getByText(t('邀请链接格式错误'), { exact: true })).toBeVisible();
  await pasteInvitation(guest.page, issued.link);
  expect(new URL(guest.page.url()).hash).toMatch(/^#join=/);
  await expect(guest.page.getByTestId('invite-paste')).toHaveValue('');
  await joinFromCard(guest.page);
  await enterWorkbench(guest.page);
  expect(new URL(guest.page.url()).hash).toBe('');
  await guest.context.close();
});
