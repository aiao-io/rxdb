/**
 * 推送确认条（ADMIN-US-229）：推送前列出这次要推出去的每一条记录，按实体分组；说明预填自动摘要、可改；确认才推送。
 *
 * @remarks
 * 形态是原生 `dialog` 的模态对话框（`elements.ts` 的 `modal()`）：打开期间本页不能保存，焦点圈在对话框里，Esc 等同取消；
 * 打开后焦点落在标题上，关闭后焦点回到打开它的按钮。单组超过 100 行时先渲染 100 行，其余经「显示更多」每次追加 100 行。
 */
import type { SchemaManifest } from '../model.js';
import { schemaModel, systemFieldOf } from '../schema.js';
import { button, element, modal, modalActions } from './elements.js';
import { displayValue, entityText, fieldText } from './labels.js';
import type { PendingOperation, PendingRow } from './pending-rows.js';
import { titleOf } from './records-view.js';
import { tx } from './translate.js';
import type { UsageItem } from './usage-view.js';

/** 一组显示多少行，「显示更多」每次追加多少行。 */
export const pushConfirmPageSize = 100;

/** 打开确认条要的内容。 */
export interface PushConfirmInput {
  /** 待推送清单（一条记录一行） */
  readonly rows: readonly PendingRow[];
  /** 从当前同步组取回焦点，按钮可能已重新渲染。 */
  readonly restoreFocus?: () => void;
  /** 推送到的分支名 */
  readonly branchName: string;
  /** 数据模式清单：实体与字段的显示名、记录标题字段；没有时显示原名 */
  readonly schema: SchemaManifest | undefined;
  /** 只剩上次没传完的版本（工作树没有新修改）：说明已随版本固定，只读 */
  readonly messageLocked?: boolean;
  /** 待确认的上传已超过自动重试期限：确认条里写一行确认，确认即按原请求推送 */
  readonly expired?: boolean;
  /**
   * 分支有审核中的变更请求：确认条写明推送会更新它——服务端在上传的同一事务里重新生成合并预览，已有的批准不再计入（ADMIN-US-262 AC#5）
   */
  readonly reviewing?: boolean;
  /** 修改超过单个版本的上限时要拆成几批（ADMIN-US-229 AC#7）；不给或 1 时不写 */
  readonly batches?: number;
  /**
   * 工作台已达配额 80% 的项（ADMIN-US-248 AC#4，内核的 `quotaNearLimit`）：每项一句写明已用到配额的多少、超过后推送会被拒；不给或为空时不写
   */
  readonly quota?: readonly UsageItem[];
}

/** 摘要里操作的先后：新增、修改、删除、新增后删除（与记录标识的顺序无关）。 */
const operationOrder: readonly PendingOperation[] = ['insert', 'update', 'delete', 'insert-delete'];

const operationLabels: Readonly<Record<PendingOperation, string>> = {
  insert: '新增',
  update: '修改',
  delete: '删除',
  'insert-delete': '新增后删除'
};

/**
 * 自动摘要：按实体汇总新增、修改、删除的条数，如「资产：新增 1、修改 1；资产分类：删除 1」。
 *
 * @param rows - 待推送清单
 * @returns 已翻译的摘要
 */
export function pushSummary(rows: readonly PendingRow[]): string {
  const byEntity = new Map<string, Map<PendingOperation, number>>();
  for (const row of rows) {
    const counts = byEntity.get(row.entity) ?? new Map<PendingOperation, number>();
    counts.set(row.operation, (counts.get(row.operation) ?? 0) + 1);
    byEntity.set(row.entity, counts);
  }
  return [...byEntity.entries()]
    .map(([entity, counts]) => {
      const parts = operationOrder
        .filter(operation => counts.has(operation))
        .map(operation => tx('{v0} {v1}', { v0: tx(operationLabels[operation]), v1: counts.get(operation)! }));
      // 实体标签是中文原文（`labels.ts`），写进占位符之前先经词条表翻译，英文界面里不留中文（ADMIN-US-262 AC#9）
      return tx('{v0}：{v1}', { v0: tx(entityText(entity)), v1: parts.join(tx('、')) });
    })
    .join(tx('；'));
}

/**
 * 打开确认条。
 *
 * @param input - 清单、分支名与数据模式
 * @returns 确认时为说明（清空时落回自动摘要）；取消或 Esc 为 null
 */
export function confirmPush(input: PushConfirmInput): Promise<{ message: string } | null> {
  const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
  const restoreFocus = input.restoreFocus ?? (() => opener?.focus());
  const summary = pushSummary(input.rows);
  const { dialog, box, close } = modal(tx('推送到分支「{v0}」', { v0: input.branchName }), {
    icon: 'cloud-upload',
    description: tx('推送后工作台有查看权的成员都能看到这个版本；主干不变', {}),
    wide: true
  });
  dialog.dataset['testid'] = 'push-confirm';
  const heading = box.querySelector<HTMLElement>('h2')!;
  heading.tabIndex = -1;
  box.append(element('p', tx('共 {v0} 条记录', { v0: input.rows.length }), 'text-sm font-medium', true));
  if (input.reviewing) {
    const review = element(
      'p',
      '推送会更新审核中的变更请求：合并预览随之重新生成，已有的批准要重新给出',
      'text-sm text-info'
    );
    review.dataset['testid'] = 'push-confirm-review';
    box.append(review);
  }
  if (input.batches && input.batches > 1) {
    const split = element(
      'p',
      tx('修改超过单个版本的上限，将分 {v0} 批推送：先在此设备上拆成 {v0} 个版本，再逐批上传', { v0: input.batches }),
      'text-sm text-info',
      true
    );
    split.dataset['testid'] = 'push-confirm-batches';
    split.dataset['batches'] = String(input.batches);
    box.append(split);
  }
  box.append(...quotaHints(input.quota ?? []));
  if (input.expired) {
    const notice = element(
      'p',
      '上次的推送已超过自动重试期限，请先核对云端版本；确认推送即按原请求再发一次',
      'text-sm text-warning'
    );
    notice.dataset['testid'] = 'push-confirm-expired';
    box.append(notice);
  }
  box.append(...recordGroups(input.rows, input.schema));
  const field = element('label', '', 'form-control w-full gap-1');
  field.append(element('span', '说明', 'label-text text-sm'));
  const message = element('textarea', '', 'textarea textarea-bordered w-full');
  message.dataset['testid'] = 'push-confirm-message';
  message.value = summary;
  message.rows = 2;
  message.readOnly = !!input.messageLocked;
  if (input.messageLocked)
    field.append(element('span', '说明已随上次存成的版本固定', 'label-text-alt text-base-content/70'));
  field.append(message);
  box.append(field);
  return new Promise(resolve => {
    let settled = false;
    const finish = (value: { message: string } | null) => {
      if (settled) return;
      settled = true;
      close();
      restoreFocus();
      resolve(value);
    };
    const cancel = button('取消', () => finish(null), false, { tone: 'ghost' });
    cancel.dataset['testid'] = 'push-confirm-cancel';
    const submit = button('推送', () => finish({ message: message.value.trim() || summary }), false, {
      tone: 'primary',
      icon: 'cloud-upload'
    });
    submit.dataset['testid'] = 'push-confirm-submit';
    box.append(modalActions(cancel, submit));
    dialog.addEventListener('cancel', () => finish(null));
    dialog.showModal();
    heading.focus();
  });
}

/** 接近上限的提示（`push-confirm-quota-hint`，带 `data-item`）：每项一句，写明工作台的这一项已用到配额的多少、超过后推送会被拒。 */
function quotaHints(items: readonly UsageItem[]): HTMLElement[] {
  return items.map(item => {
    const hint = element(
      'p',
      tx('工作台的{v0}已用到配额的 {v1}%，超过配额后推送会被拒绝', {
        v0: tx(item.item === 'versions' ? '主干版本数' : '存储'),
        v1: item.percent
      }),
      'text-sm text-warning',
      true
    );
    hint.dataset['testid'] = 'push-confirm-quota-hint';
    hint.dataset['item'] = item.item;
    return hint;
  });
}

/**
 * 按实体分组的待推送清单：组标题写明条数，组内一条记录一行（`push-confirm-row`），展开是字段的改前 → 改后。推送确认条与
 * 推送并送审的对话框（ADMIN-US-262）共用。
 *
 * @param rows - 待推送清单（一条记录一行）
 * @param schema - 数据模式清单；没有时显示原名
 * @returns 各实体一组
 */
export function recordGroups(rows: readonly PendingRow[], schema: SchemaManifest | undefined): HTMLElement[] {
  const model = schema ? schemaModel(schema) : undefined;
  const byEntity = new Map<string, PendingRow[]>();
  for (const row of rows) byEntity.set(row.entity, [...(byEntity.get(row.entity) ?? []), row]);
  return [...byEntity.entries()].map(([entity, rows]) => {
    const section = element('section', '', 'space-y-1');
    section.append(
      element('h3', tx('{v0}（{v1}）', { v0: tx(entityText(entity)), v1: rows.length }), 'text-sm font-semibold', true)
    );
    const list = element('ul', '', 'space-y-1');
    section.append(list);
    let shown = 0;
    const more = button('显示更多', () => showMore(), false, { tone: 'ghost', size: 'xs' });
    const showMore = () => {
      const next = rows.slice(shown, shown + pushConfirmPageSize);
      list.append(...next.map(row => rowItem(row, schema, model?.entity(entity))));
      shown += next.length;
      if (shown >= rows.length) more.remove();
    };
    showMore();
    if (shown < rows.length) section.append(more);
    return section;
  });
}

/** 一行：记录显示名与操作，展开后是字段的改前 → 改后。 */
function rowItem(
  row: PendingRow,
  schema: SchemaManifest | undefined,
  entity: Parameters<typeof titleOf>[0]
): HTMLElement {
  const item = element('li', '', 'rounded-box border border-base-300 px-3 py-2 text-sm');
  item.dataset['testid'] = 'push-confirm-row';
  item.dataset['entity'] = row.entity;
  item.dataset['recordId'] = row.recordId;
  item.dataset['operation'] = row.operation;
  const details = element('details');
  const summary = element('summary', '', 'cursor-pointer');
  const fields = { ...(row.before ?? {}), ...(row.after ?? {}) } as Record<string, string | number | boolean | null>;
  const name = element('span', titleOf(entity, row.recordId, { entity: row.entity, fields }), 'font-medium', true);
  name.dataset['userContent'] = 'true';
  summary.append(name, element('span', ' · ', '', true), element('span', operationLabels[row.operation]));
  details.append(summary, changes(row, schema));
  item.append(details);
  return item;
}

function changes(row: PendingRow, schema: SchemaManifest | undefined): HTMLElement {
  const list = element('ul', '', 'mt-1 space-y-0.5 ps-4 text-base-content/80');
  if (row.operation === 'insert-delete') {
    list.append(element('li', '推送后云端不留这条记录'));
    return list;
  }
  // 系统字段（更新时间等）不算改动，不列出；只剩系统字段变化时同样写明没有字段差异
  const system = schema ? systemFieldOf(schema) : () => false;
  const fields = row.fields.filter(name => !system(row.entity, name));
  if (row.unchanged || !fields.length) {
    list.append(element('li', '没有字段差异'));
    return list;
  }
  for (const name of fields) {
    const label = schema ? tx(fieldText(schema, row.entity, name)) : name;
    const before = row.before ? show(schema, row.entity, name, row.before[name]) : '—';
    const after = row.after ? show(schema, row.entity, name, row.after[name]) : '—';
    list.append(element('li', tx('{v0}：{v1} → {v2}', { v0: label, v1: before, v2: after }), '', true));
  }
  return list;
}

function show(schema: SchemaManifest | undefined, entity: string, field: string, value: unknown): string {
  if (value === undefined || value === null) return '—';
  return schema ? String(displayValue(schema, entity, field, value as never)) : String(value);
}
