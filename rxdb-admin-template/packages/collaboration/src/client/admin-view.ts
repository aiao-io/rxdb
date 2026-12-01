import {
  CollaborationError,
  permissions,
  type InvitationSummary,
  type Member,
  type Permission,
  type Policy,
  type Stage
} from '../model.js';
import { canonical } from '../records.js';
import type { CollaborationController } from './controller.js';
import {
  alert,
  avatar,
  badge,
  button,
  checkbox,
  element,
  input,
  modal,
  modalActions,
  section,
  type BadgeTone,
  type Perform
} from './elements.js';
import { dateTime, shortId } from './format.js';
import { createInvitationLink } from './invitation-link.js';
import { tx } from './translate.js';

export const permissionLabels: Record<Permission, string> = {
  read: '查看',
  edit: '编辑',
  comment: '评论',
  review: '审核',
  merge: '合并',
  manage: '成员管理'
};
/** 审批策略的编辑草稿：所属账号与团队、所基于的策略版本、基于的阶段（规范化 JSON，用来判断有没有未保存的编辑）与正在编辑的阶段。 */
interface PolicyDraft {
  scope: string;
  base: number;
  original: string;
  stages: Stage[];
}
const policyDrafts = new WeakMap<CollaborationController, PolicyDraft>();
/**
 * 邀请有效期。服务端要求到期时间晚于它的此刻、且不超过它的此刻加 7 天，到期时间却只能按本机时钟算：
 * 少算一小时，给本机时钟偏快留出余量，免得时钟稍快的管理员每次创建或重发邀请都被拒。
 */
const invitationLifetime = 7 * 86_400_000 - 3_600_000;

/** 一组权限复选框：每个权限一个，`key` 区分表单草稿；`values()` 读出勾选的权限。 */
function permissionChecks(values: readonly Permission[], key: string, describe: (label: string) => string) {
  const controls = permissions.map(permission => {
    const wrapper = element('label', '', 'inline-flex cursor-pointer items-center justify-center p-1');
    const control = element('input', '', 'checkbox checkbox-sm');
    control.type = 'checkbox';
    control.checked = values.includes(permission);
    control.dataset['formKey'] = `${key}:${permission}`;
    wrapper.append(control, element('span', describe(tx(permissionLabels[permission])), 'sr-only', true));
    return { permission, wrapper, control };
  });
  return {
    controls,
    values: () => controls.filter(item => item.control.checked).map(item => item.permission)
  };
}

/**
 * 「成员与权限」分区（只有成员管理者可见）：成员表格（权限成列，勾选后保存；移除前确认）、邀请成员、邀请记录与审批策略。
 */
export function adminView(controller: CollaborationController, perform: Perform) {
  const view = element('div', '', 'space-y-4');
  view.append(membersTable(controller, perform), inviteCard(controller, perform));
  if (controller.snapshot!.invitations.length) view.append(invitationsTable(controller, perform));
  view.append(policyView(controller, perform));
  return view;
}

function membersTable(controller: CollaborationController, perform: Perform): HTMLElement {
  const data = controller.snapshot!;
  const view = section('成员与权限', {
    icon: 'users',
    description: '勾选权限后点「保存权限」；移除成员会立即撤销他在这个空间的全部权限'
  });
  const frame = element('div', '', 'overflow-x-auto rounded-box border border-base-300');
  const table = element('table', '', 'table table-sm');
  const head = element('thead');
  const header = element('tr');
  header.append(element('th', '成员'));
  for (const permission of permissions) header.append(element('th', permissionLabels[permission], 'text-center'));
  header.append(element('th', '操作', 'text-end'));
  head.append(header);
  const body = element('tbody');
  for (const member of data.members) body.append(memberRow(controller, perform, member));
  table.append(head, body);
  frame.append(table);
  view.append(frame);
  return view;
}

function memberRow(controller: CollaborationController, perform: Perform, member: Member): HTMLTableRowElement {
  const row = element('tr');
  row.dataset['memberId'] = member.id;
  const who = element('td');
  const name = element('div', '', 'flex items-center gap-2');
  name.append(avatar(member.email, 'sm'), element('span', member.email, 'break-all font-medium', true));
  if (member.id === controller.user?.id) name.append(badge('你', 'ghost'));
  who.append(name);
  row.append(who);
  const selected = permissionChecks(member.permissions, `${member.id}:${member.generation}`, label =>
    tx('{v0} 的权限：{v1}', { v0: member.email, v1: label })
  );
  for (const item of selected.controls) {
    const cell = element('td', '', 'text-center');
    cell.append(item.wrapper);
    row.append(cell);
  }
  const actions = element('td');
  const bar = element('div', '', 'flex justify-end gap-1');
  bar.append(
    button(
      '保存权限',
      () =>
        perform(() =>
          controller.run({
            type: 'member',
            userId: member.id,
            permissions: selected.values(),
            active: true,
            expectedGeneration: member.generation
          })
        ),
      false,
      { size: 'xs' }
    ),
    button('移除成员', () => confirmRemove(controller, perform, member), false, {
      tone: 'ghost',
      size: 'xs',
      icon: 'trash-2'
    })
  );
  actions.append(bar);
  row.append(actions);
  return row;
}

/** 移除成员前确认：移除即撤销全部权限，对方页面立即锁定；他的本机草稿保留但锁定。 */
function confirmRemove(controller: CollaborationController, perform: Perform, member: Member): void {
  const { dialog, box, close } = modal('移除成员', {
    icon: 'trash-2',
    description: tx('移除 {v0} 后，他会立即失去这个空间的全部权限，页面随即锁定；他本机的修改保留但不能再推送。', {
      v0: member.email
    })
  });
  box.append(
    modalActions(
      button('取消', close, false, { tone: 'ghost' }),
      button(
        '确认移除',
        () => {
          close();
          return perform(() =>
            controller.run({
              type: 'member',
              userId: member.id,
              permissions: [],
              active: false,
              expectedGeneration: member.generation
            })
          );
        },
        false,
        { tone: 'danger', icon: 'trash-2' }
      )
    )
  );
  dialog.showModal();
}

/** 创建（或重发）邀请：服务端只保存令牌摘要，明文令牌只出现在发给对方的链接里。 */
async function invite(
  controller: CollaborationController,
  target: { email: string; permissions: Permission[]; id?: string; expectedVersion?: number }
): Promise<string> {
  const data = controller.snapshot!;
  const id = target.id ?? crypto.randomUUID();
  const token = `${crypto.randomUUID()}${crypto.randomUUID()}`;
  await controller.run({
    type: 'invite',
    id,
    email: target.email,
    permissions: target.permissions,
    tokenHash: token,
    expiresAt: Date.now() + invitationLifetime,
    expectedVersion: target.expectedVersion ?? 0
  });
  // 受邀人还不是成员：链接落到空间列表页（带出邀请），不指向空间地址（ADMIN-US-237）
  return createInvitationLink(new URL('/s', location.origin).href, {
    teamId: data.teamId,
    appId: data.appId,
    id,
    token
  });
}

/** 邀请创建好之后：显示链接并提供复制。 */
function showInvitation(email: string, link: string): void {
  const { dialog, box, close } = modal('邀请已创建', {
    icon: 'user-plus',
    description: tx('把链接发给 {v0}；对方用这个邮箱登录后即可接受邀请，链接 7 天内有效。', { v0: email })
  });
  const field = input('邀请链接（发送给目标邮箱用户）', link, 'text', { size: 'md' });
  field.control.readOnly = true;
  field.control.classList.add('font-mono');
  const feedback = element('div', '', 'empty:hidden');
  const copy = button(
    '复制链接',
    async () => {
      try {
        await navigator.clipboard.writeText(link);
        feedback.replaceChildren(alert('已复制到剪贴板', 'success'));
      } catch {
        field.control.select();
        feedback.replaceChildren(alert('浏览器不允许直接复制，已选中链接，请手动复制', 'warning'));
      }
    },
    false,
    { icon: 'copy' }
  );
  box.append(field.wrapper, feedback, modalActions(copy, button('完成', close, false, { tone: 'primary' })));
  dialog.showModal();
}

function inviteCard(controller: CollaborationController, perform: Perform): HTMLElement {
  const view = section('邀请成员', {
    icon: 'user-plus',
    description: '为一个邮箱创建一次性邀请链接（7 天内有效）；对方用受邀邮箱登录后接受'
  });
  const email = input('邀请邮箱', '', 'email', { placeholder: 'name@company.com' });
  const grants = element('fieldset', '', 'space-y-2');
  grants.append(element('legend', '授予权限', 'mb-1.5 text-sm font-medium'));
  const chips = element('div', '', 'flex flex-wrap gap-x-4 gap-y-2');
  const controls = permissions.map(permission => {
    const item = checkbox(permissionLabels[permission], ['read', 'edit', 'comment'].includes(permission));
    item.control.dataset['formKey'] = `invitation:${permission}`;
    chips.append(item.wrapper);
    return { permission, control: item.control };
  });
  grants.append(chips);
  const create = button(
    '创建邀请链接',
    () =>
      perform(async () => {
        const target = {
          email: email.control.value,
          permissions: controls.filter(item => item.control.checked).map(item => item.permission)
        };
        showInvitation(target.email, await invite(controller, target));
      }),
    false,
    { tone: 'primary', icon: 'link' }
  );
  const form = element('div', '', 'grid gap-4 md:grid-cols-[minmax(0,20rem)_1fr]');
  form.append(email.wrapper, grants);
  view.append(form, create);
  return view;
}

/** 邀请的状态：待接受（未过期）、已过期、已接受与已撤销。 */
function invitationState(invitation: InvitationSummary): { label: string; tone: BadgeTone } {
  if (invitation.state === 'accepted') return { label: '已接受', tone: 'success' };
  if (invitation.state === 'revoked') return { label: '已撤销', tone: 'neutral' };
  if (invitation.expiresAt < Date.now()) return { label: '已过期', tone: 'warning' };
  return { label: '待接受', tone: 'info' };
}

function invitationsTable(controller: CollaborationController, perform: Perform): HTMLElement {
  const data = controller.snapshot!;
  const view = section('邀请记录', { icon: 'link', level: 3 });
  const frame = element('div', '', 'overflow-x-auto rounded-box border border-base-300');
  const table = element('table', '', 'table table-sm');
  const head = element('thead');
  const header = element('tr');
  ['邮箱', '权限', '状态', '有效期至', '操作'].forEach(label => header.append(element('th', label)));
  head.append(header);
  const body = element('tbody');
  for (const invitation of data.invitations) {
    const row = element('tr');
    row.dataset['invitationId'] = invitation.id;
    const grants = element('td');
    const list = element('div', '', 'flex flex-wrap gap-1');
    invitation.permissions.forEach(permission => list.append(badge(permissionLabels[permission], 'ghost')));
    grants.append(list);
    const state = invitationState(invitation);
    const status = element('td');
    status.append(badge(state.label, state.tone));
    const actions = element('td');
    const bar = element('div', '', 'flex flex-wrap gap-1');
    if (invitation.state !== 'accepted')
      bar.append(
        button(
          '重发邀请',
          () =>
            perform(async () =>
              showInvitation(
                invitation.email,
                await invite(controller, {
                  id: invitation.id,
                  expectedVersion: invitation.version,
                  email: invitation.email,
                  permissions: invitation.permissions
                })
              )
            ),
          false,
          { size: 'xs', icon: 'send' }
        )
      );
    if (invitation.state === 'pending')
      bar.append(
        button(
          '撤销邀请',
          () =>
            perform(() =>
              controller.run({ type: 'revoke_invite', id: invitation.id, expectedVersion: invitation.version })
            ),
          false,
          { tone: 'ghost', size: 'xs', icon: 'x' }
        )
      );
    actions.append(bar);
    row.append(
      element('td', invitation.email, 'break-all font-medium'),
      grants,
      status,
      element('td', dateTime(invitation.expiresAt), 'whitespace-nowrap text-xs'),
      actions
    );
    body.append(row);
  }
  table.append(head, body);
  frame.append(table);
  view.append(frame);
  return view;
}

/**
 * 取审批策略的编辑草稿。换账号或团队时重建；策略版本前进时，没有未保存的编辑就换成最新策略，
 * 有未保存的编辑则保留——他人并发保存不会静默清掉它，保存时按它所基于的版本提交，由服务端判定版本已变化。
 */
function policyDraft(controller: CollaborationController, policy: Policy): PolicyDraft {
  const scope = JSON.stringify([controller.user?.id, controller.workspace?.teamId, controller.workspace?.appId]);
  const kept = policyDrafts.get(controller);
  if (kept?.scope === scope && (policy.version <= kept.base || canonical(kept.stages) !== kept.original)) return kept;
  const draft = {
    scope,
    base: policy.version,
    original: canonical(policy.stages),
    stages: structuredClone(policy.stages)
  };
  policyDrafts.set(controller, draft);
  return draft;
}

/** 按草稿所基于的版本保存审批策略：成功后草稿以新版本为基准；版本已变化（他人先保存）时丢弃草稿，重绘时载入最新策略。 */
async function savePolicy(controller: CollaborationController, draft: PolicyDraft): Promise<void> {
  const stages = structuredClone(draft.stages);
  try {
    await controller.run({ type: 'policy', stages, expectedVersion: draft.base });
  } catch (error) {
    if (error instanceof CollaborationError && error.code === 'stale') policyDrafts.delete(controller);
    throw error;
  }
  draft.base++;
  draft.original = canonical(stages);
}

/** 按服务端同样的规则预检批准人数（1～100 的整数）：有不合规的就地提示并返回 true，此时不发命令。 */
function reportInvalidStage(container: HTMLElement): boolean {
  const invalid = [...container.querySelectorAll<HTMLInputElement>('input[type="number"]')].find(
    control => !control.checkValidity()
  );
  invalid?.reportValidity();
  return invalid !== undefined;
}

function policyView(controller: CollaborationController, perform: Perform) {
  const data = controller.snapshot!;
  const draft = policyDraft(controller, data.policy);
  const view = section(tx('主干保护修订号 {v0}', { v0: draft.base }), {
    icon: 'shield-check',
    description:
      '按顺序添加审批阶段；并行阶段不选择前置条件。没有审批阶段时只跳过批准人数，不会跳过检查、冲突或阻塞意见。'
  });
  const key = JSON.stringify([draft.scope, draft.base]);
  const stages = draft.stages;
  const container = element('ol', '', 'space-y-3');
  const draw = () => {
    container.replaceChildren();
    if (!stages.length)
      container.append(alert('没有审批阶段：变更请求不需要批准，但仍要通过检查，且没有冲突与阻塞意见', 'info'));
    stages.forEach((stage, index) => container.append(stageEditor(data.members, stages, stage, index, key, draw)));
  };
  draw();
  const actions = element('div', '', 'flex flex-wrap gap-2');
  actions.append(
    button(
      '添加审批阶段',
      () => {
        const stage: Stage = { id: crypto.randomUUID(), name: tx('新阶段'), minimum: 1, reviewers: [], after: [] };
        stages.push(stage);
        draw();
      },
      false,
      { icon: 'plus' }
    ),
    button(
      '保存主干保护',
      () => (reportInvalidStage(container) ? undefined : perform(() => savePolicy(controller, draft))),
      false,
      { tone: 'primary', icon: 'check' }
    )
  );
  view.append(container, actions);
  return view;
}

/** 一个审批阶段的编辑卡：名称、批准人数、是否等待前面所有阶段、审核人（从成员里勾选，不选即所有审核者）与删除。 */
function stageEditor(
  members: readonly Member[],
  stages: Stage[],
  stage: Stage,
  index: number,
  key: string,
  redraw: () => void
): HTMLLIElement {
  const item = element('li', '', 'space-y-3 rounded-box border border-base-300 bg-base-200/40 p-3');
  const fields = element('div', '', 'grid items-end gap-3 sm:grid-cols-[auto_minmax(0,1fr)_7rem_auto_auto]');
  const name = input('阶段名称', stage.name);
  const minimum = input('批准人数', String(stage.minimum), 'number');
  const ordered = checkbox('等待前面所有阶段', stage.after.length > 0, true);
  for (const [field, control] of Object.entries({ name, minimum, ordered }))
    control.control.dataset['formKey'] = `${key}:${stage.id}:${field}`;
  // 与服务端相同的约束：1～100 的整数；保存前据此预检
  Object.assign(minimum.control, { min: '1', max: '100', step: '1', required: true });
  name.control.oninput = () => {
    stage.name = name.control.value;
  };
  minimum.control.oninput = () => {
    stage.minimum = Number(minimum.control.value);
  };
  ordered.control.onchange = () => {
    stage.after = ordered.control.checked ? stages.slice(0, index).map(s => s.id) : [];
  };
  ordered.wrapper.classList.add('h-8');
  fields.append(
    badge(tx('第 {v0} 阶段', { v0: index + 1 }), 'neutral', true),
    name.wrapper,
    minimum.wrapper,
    ordered.wrapper,
    button(
      '删除阶段',
      () => {
        const removed = stages.splice(index, 1)[0];
        stages.forEach(s => {
          s.after = s.after.filter(id => id !== removed.id);
        });
        redraw();
      },
      false,
      { tone: 'ghost', icon: 'trash-2' }
    )
  );
  const reviewers = element('fieldset', '', 'space-y-1.5');
  reviewers.append(element('legend', '审核人（不选即所有有审核权限的成员）', 'mb-1 text-sm font-medium'));
  const choices = element('div', '', 'flex flex-wrap gap-x-4 gap-y-2');
  for (const member of members) {
    const choice = element('label', '', 'flex cursor-pointer items-center gap-2 text-sm');
    const control = element('input', '', 'checkbox checkbox-sm');
    control.type = 'checkbox';
    control.checked = stage.reviewers.includes(member.id);
    // 服务端只接受有审核权限的审核人：没有权限的成员不能新勾选，已勾选的（后来失去权限）仍可取消
    control.disabled = !member.permissions.includes('review') && !control.checked;
    control.dataset['formKey'] = `${key}:${stage.id}:reviewer:${member.id}`;
    control.onchange = () => {
      stage.reviewers =
        control.checked ? [...stage.reviewers, member.id] : stage.reviewers.filter(id => id !== member.id);
    };
    choice.append(control, element('span', member.email, 'break-all', true));
    if (!member.permissions.includes('review'))
      choice.append(element('span', '（无审核权限）', 'text-xs text-base-content/70'));
    choices.append(choice);
  }
  const listed = new Set(members.map(member => member.id));
  for (const id of stage.reviewers) if (!listed.has(id)) choices.append(removedReviewer(stage, id, key));
  reviewers.append(choices);
  item.append(fields, reviewers);
  return item;
}

/**
 * 已被移出团队、仍留在阶段里的审核人：成员列表只含有效成员，不单独列出就取消不了，而服务端拒绝带着他的策略，
 * 该阶段也凑不够批准。列为已勾选、只能取消（取消即从阶段移除），不能再勾回。
 */
function removedReviewer(stage: Stage, id: string, key: string): HTMLElement {
  const choice = element('label', '', 'flex cursor-pointer items-center gap-2 text-sm');
  const control = element('input', '', 'checkbox checkbox-sm');
  control.type = 'checkbox';
  control.checked = true;
  control.dataset['formKey'] = `${key}:${stage.id}:reviewer:${id}`;
  control.onchange = () => {
    stage.reviewers = stage.reviewers.filter(reviewer => reviewer !== id);
    control.disabled = true;
  };
  choice.append(control, element('span', tx('已移出的成员 {v0}', { v0: shortId(id) }), 'break-all', true));
  return choice;
}
