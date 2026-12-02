/**
 * 「成员与权限」页（侧栏「设置」组，`/members`，只有成员管理者可见）：成员表格，权限成列，勾选后保存；移除前确认。
 * ADMIN-US-241 把权限列换成角色下拉。
 */
import { permissions, type Member, type Permission } from '../model.js';
import type { CollaborationController } from './controller.js';
import { avatar, badge, button, element, modal, modalActions, section, type Perform } from './elements.js';
import { tx } from './translate.js';

export const permissionLabels: Record<Permission, string> = {
  read: '查看',
  edit: '编辑',
  comment: '评论',
  review: '审核',
  merge: '合并',
  manage: '成员管理'
};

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
 * 「成员与权限」页的内容。
 *
 * @param controller - 协作控制器（成员列表取自它的快照）
 * @param perform - 执行命令并处理失败
 * @returns 页面内容
 */
export function membersView(controller: CollaborationController, perform: Perform): HTMLElement {
  const data = controller.snapshot!;
  const view = section('成员与权限', {
    icon: 'users',
    description: '勾选权限后点「保存权限」；移除成员会立即撤销他在工作台的全部权限'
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
    description: tx('移除 {v0} 后，他会立即失去工作台的全部权限，页面随即锁定；他本机的修改保留但不能再推送。', {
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
