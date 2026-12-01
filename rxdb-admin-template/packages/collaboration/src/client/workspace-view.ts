import { checkRecords } from '../checks.js';
import type { Records, SchemaManifest } from '../model.js';
import type { CollaborationController } from './controller.js';
import {
  alert,
  badge,
  button,
  element,
  emptyState,
  input,
  modal,
  modalActions,
  section,
  type Perform
} from './elements.js';
import { icon } from './icons.js';
import { importLimit } from './import-anonymous.js';
import { readOnlyRecords } from './records-view.js';
import { tx } from './translate.js';

/**
 * 实体页上方上下文区的「我的分支」：新建分支（基于当前主干）、本人的分支列表（新的在上，打开着的那条高亮）、更早的分支与
 * 「从本机数据导入…」（ADMIN-US-238 AC#6）。只有有编辑权限的成员才有这一栏。
 * @param importLocal 预览从本机数据导入；应用没提供本机数据读取时为 undefined，不显示入口。
 */
export function tasksPanel(
  controller: CollaborationController,
  perform: Perform,
  importLocal?: () => Promise<void>
): HTMLElement {
  const data = controller.snapshot!;
  const panel = section('我的分支', {
    icon: 'git-branch',
    description: '修改先存在分支上，推送后经变更请求合并才进入主干'
  });
  const name = input('分支名称', '', 'text', { placeholder: '例如：采购电脑' });
  const create = button('新建分支', () => perform(() => controller.createTask(name.control.value)), false, {
    tone: 'primary',
    icon: 'plus'
  });
  name.control.addEventListener('keydown', event => {
    if (event.key === 'Enter') create.click();
  });
  panel.append(name.wrapper, create);
  create.classList.add('w-full');
  const mine = data.tasks.filter(task => task.ownerId === controller.user?.id);
  if (mine.length) {
    const list = element('ul', '', 'menu w-full gap-0.5 p-0');
    for (const task of [...mine].reverse()) {
      const current = controller.task?.context.taskId === task.id;
      const node = element('button', '', current ? 'menu-active' : '');
      node.type = 'button';
      node.setAttribute('aria-label', tx('打开分支：{v0}', { v0: task.name }));
      if (current) node.setAttribute('aria-current', 'true');
      node.append(icon('git-branch'), element('span', task.name, 'min-w-0 flex-1 truncate', true));
      node.addEventListener('click', () => void perform(() => controller.openTask(task.id)));
      const item = element('li');
      item.append(node);
      list.append(item);
    }
    panel.append(list);
  } else panel.append(element('p', '还没有分支：新建一条分支来修改数据', 'text-sm text-base-content/70'));
  if (data.earlier.tasks)
    panel.append(
      button('加载更早的分支', () => perform(() => controller.loadEarlierTasks()), false, {
        tone: 'ghost',
        size: 'xs'
      })
    );
  if (importLocal)
    panel.append(
      button('从本机数据导入…', () => perform(importLocal), false, {
        tone: 'ghost',
        icon: 'import',
        className: 'w-full justify-start'
      })
    );
  return panel;
}

/**
 * 上下文区在有编辑权限、还没打开分支时的提示：引导新建或打开分支。没有编辑权限的成员不用它，实体页上方常驻写明角色的只读说明。
 */
export function noTaskNotice(): HTMLElement {
  return emptyState(
    'git-branch',
    '还没有打开的分支',
    '在左侧新建分支或打开已有分支；修改先存在分支上，推送后经变更请求合并才进入主干。'
  );
}

/**
 * 预览从本机数据导入（ADMIN-US-238 AC#6）：数量、同 ID 记录与完整性冲突，确认后新建一条以所填名称命名的分支、切过去并写进它的工作树
 * （不推送）。记录数超过单个版本的上限时不能确认：写明本次的条数与上限，先在本机数据里分批整理。
 * @param read 读取本机数据里属于空间数据模式清单的全部记录（只读）。
 */
export async function importPreview(
  controller: CollaborationController,
  perform: Perform,
  read: (schema: SchemaManifest) => Promise<Records>
): Promise<void> {
  const schema = await controller.loadSchema();
  const records = await read(schema);
  const shared = await controller.loadSharedRecords();
  const data = controller.snapshot!;
  const count = Object.keys(records).length;
  const collisions = Object.keys(records).filter(id => Object.hasOwn(shared, id));
  const checks = checkRecords(schema, { ...shared, ...records });
  const { dialog, box, close } = modal('从本机数据导入', {
    icon: 'import',
    description: '本机数据保持原样；导入不会推送，也不会改动主干。',
    wide: true
  });
  const stats = element('div', '', 'flex flex-wrap gap-2');
  stats.append(
    badge(tx('本机记录 {v0} 条', { v0: count }), 'neutral', true),
    badge(tx('同 ID 记录 {v0} 条', { v0: collisions.length }), collisions.length ? 'warning' : 'ghost', true),
    badge(tx('冲突 {v0} 条', { v0: checks.length }), checks.length ? 'error' : 'ghost', true)
  );
  box.append(
    element('p', tx('将 {v0} 条本机记录复制到 {v1} 的新分支', { v0: count, v1: data.name }), 'font-medium', true),
    stats
  );
  if (collisions.length || checks.length) {
    const issues = element('ul', '', 'max-h-40 space-y-1 overflow-auto rounded-box bg-base-200 p-3 text-sm');
    collisions.forEach(id =>
      issues.append(element('li', tx('同 ID 记录将采用本机内容：{v0}', { v0: id }), 'break-all', true))
    );
    checks.forEach(check =>
      issues.append(element('li', `${check.recordId} / ${check.field}：${tx(check.message)}`, 'break-all', true))
    );
    box.append(issues);
  }
  if (count > importLimit)
    box.append(
      alert(
        tx('本次 {v0} 条，超过单个版本的上限 {v1} 条：请先在本机数据里分批整理后再导入', {
          v0: count,
          v1: importLimit
        }),
        'error'
      )
    );
  const table = element('div', '', 'max-h-80 overflow-auto rounded-box border border-base-300');
  table.append(readOnlyRecords(records, schema));
  const name = input('新分支名称', '从本机数据导入');
  box.append(
    table,
    name.wrapper,
    modalActions(
      button('取消', close, false, { tone: 'ghost' }),
      button(
        '导入到新分支',
        () => {
          close();
          return perform(() => controller.importRecords(name.control.value, records, schema));
        },
        count > importLimit,
        { tone: 'primary', icon: 'import' }
      )
    )
  );
  dialog.showModal();
}
