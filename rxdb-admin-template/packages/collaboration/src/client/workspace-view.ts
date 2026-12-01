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
  withUserContent,
  type Perform
} from './elements.js';
import { importLimit } from './import-anonymous.js';
import { readOnlyRecords } from './records-view.js';
import { tx } from './translate.js';

/**
 * 上下文区的「从本机数据导入…」（ADMIN-US-238 AC#6）：只有有编辑权限的成员、在线时才有这个入口。
 * @param open 打开导入预览。
 */
export function importEntry(open: () => void): HTMLElement {
  const entry = button('从本机数据导入…', open, false, { tone: 'ghost', icon: 'import', size: 'sm' });
  entry.dataset['testid'] = 'import-local';
  return entry;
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
    withUserContent('将 {v0} 条本机记录复制到 {v1} 的新分支', { v0: count, v1: data.name }, 'v1', 'block font-medium'),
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
