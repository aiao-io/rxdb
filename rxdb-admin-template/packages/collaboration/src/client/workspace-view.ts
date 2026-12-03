import type { SchemaManifest } from '../model.js';
import type { CollaborationController } from './controller.js';
import { alert, button, element, emptyState, modal, modalActions, type Perform } from './elements.js';
import { importLimit, type LocalRecords } from './import-anonymous.js';
import { importBatchLimit, importCounts, type ImportChoice, type ImportPlan } from './import-plan.js';
import { entityText } from './labels.js';
import { tx } from './translate.js';

/**
 * 上下文区的「从本机数据导入…」（ADMIN-US-238 AC#6）：只有有编辑权限的成员才有这个入口；离线照样可用（ADMIN-US-239）。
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
 * 预览从本机数据导入（ADMIN-US-239 步骤三，替代 ADMIN-US-238 AC#6 的「新建分支」）：按实体列出将导入的条数，列出工作台里没有因而不导入
 * 的实体与条数，逐条列出与当前分支同标识、内容不同的记录并让用户逐条或一次全部选覆盖或跳过（没选完不能确认），列出完整性冲突并写明
 * 要在合并前改正。确认后写进当前分支（不新建分支、不推送），按批写入时显示第几批、共几批与已导入的条数；中途失败时写明已导入与剩余的
 * 条数，再导入一次只补剩余的记录。比对对象是当前分支，离线可用。
 * @param read 读取本机数据里属于工作台数据模式清单的全部记录与被跳过的实体（只读）。
 */
export async function importPreview(
  controller: CollaborationController,
  perform: Perform,
  read: (schema: SchemaManifest) => Promise<LocalRecords>
): Promise<void> {
  const preview = await controller.localImportPreview(read);
  const { plan, local, schema } = preview;
  const choices: Record<string, ImportChoice> = {};
  const { dialog, box, close } = modal('从本机数据导入', {
    icon: 'import',
    description: '本机数据保持原样；导入的记录成为当前分支的修改，只在此设备、可以用「放弃修改」撤回，不会推送。',
    wide: true
  });
  dialog.dataset['testid'] = 'import-preview';
  const total = () => plan.fresh.length + plan.duplicates.filter(id => choices[id] === 'overwrite').length;
  const entities = element('ul', '', 'space-y-1 text-sm');
  const batches = element('p', '', 'text-sm text-base-content/70 empty:hidden');
  batches.dataset['testid'] = 'import-preview-batches';
  const duplicates = plan.duplicates.map(id =>
    duplicateRow(id, local.records[id]!.entity, choice => choose([id], choice))
  );
  const progress = element('p', '', 'text-sm empty:hidden');
  progress.dataset['testid'] = 'import-progress';
  progress.setAttribute('role', 'status');
  const cancel = button('取消', close, false, { tone: 'ghost' });
  const confirm = button('导入到当前分支', () => run(), false, {
    tone: 'primary',
    icon: 'import',
    testid: 'import-preview-confirm'
  });
  box.append(entities, ...skippedRows(plan.skipped));
  if (duplicates.length) box.append(duplicatesSection(duplicates, choice => choose(plan.duplicates, choice)));
  if (plan.checks.length) box.append(...checksSection(plan.checks));
  box.append(batches, progress, modalActions(cancel, confirm));
  refresh();
  dialog.showModal();

  /** 选覆盖或跳过之后重算条数、批次与确认按钮。 */
  function choose(ids: readonly string[], choice: ImportChoice) {
    for (const id of ids) choices[id] = choice;
    refresh();
  }
  function refresh() {
    const counts = importCounts(plan, local.records, schema, choices);
    entities.replaceChildren(
      ...(counts.length ?
        counts.map(({ entity, count }) => entityRow(entity, count))
      : [element('li', '没有要导入的记录：本机数据与当前分支相同', 'text-base-content/70')])
    );
    for (const row of duplicates) row.dataset['choice'] = choices[row.dataset['record']!] ?? '';
    batches.replaceChildren(...batchNotes(total()));
    confirm.disabled = !total() || !plan.duplicates.every(id => choices[id]);
  }
  async function run() {
    const expected = total();
    const count = Math.max(Math.ceil(expected / importBatchLimit()), 1);
    let imported = 0;
    cancel.disabled = true;
    showProgress(progress, { state: 'running', batch: 0, batches: count, imported });
    await perform(async () => {
      try {
        await controller.importLocal(preview, { ...choices }, (batch, done) => {
          imported = done;
          showProgress(progress, { state: 'running', batch, batches: count, imported });
        });
        close();
      } catch (error) {
        // 已写入的批次保留：写明已导入与剩余的条数，关闭后再打开预览只列剩余的记录
        showProgress(progress, { state: 'failed', batch: 0, batches: count, imported, remaining: expected - imported });
        confirm.hidden = true;
        cancel.disabled = false;
        throw error;
      }
    });
  }
}

/** 一个实体将导入的条数（`import-preview-entity`）。 */
function entityRow(entity: string, count: number): HTMLElement {
  const row = element('li', tx('{v0}：{v1} 条', { v0: tx(entityText(entity)), v1: count }), '', true);
  Object.assign(row.dataset, { testid: 'import-preview-entity', entity, count: String(count) });
  return row;
}

/** 本机数据里有、工作台里没有因而不导入的实体（`import-preview-skipped`）。 */
function skippedRows(skipped: LocalRecords['skipped']): HTMLElement[] {
  return skipped.map(({ entity, count }) => {
    const row = element(
      'p',
      tx('{v0}：{v1} 条，工作台里没有这个实体，不导入', { v0: tx(entityText(entity)), v1: count }),
      'text-sm text-base-content/70',
      true
    );
    row.dataset['testid'] = 'import-preview-skipped';
    return row;
  });
}

/** 一条同标识记录（`import-preview-duplicate`，`data-choice` 取 `overwrite`、`skip` 或空）：覆盖与跳过两个按钮。 */
function duplicateRow(id: string, entity: string, choose: (choice: ImportChoice) => void): HTMLElement {
  const row = element('li', '', 'flex flex-wrap items-center gap-2');
  Object.assign(row.dataset, { testid: 'import-preview-duplicate', record: id, choice: '' });
  row.append(
    element('span', `${tx(entityText(entity))} / ${id}`, 'min-w-0 flex-1 break-all', true),
    button('覆盖', () => choose('overwrite'), false, { tone: 'ghost', size: 'xs' }),
    button('跳过', () => choose('skip'), false, { tone: 'ghost', size: 'xs' })
  );
  return row;
}

/** 同标识记录的清单与一次全部选择（`import-preview-choose-all`）。 */
function duplicatesSection(rows: readonly HTMLElement[], chooseAll: (choice: ImportChoice) => void): HTMLElement {
  const section = element('div', '', 'space-y-2');
  const all = element('div', '', 'flex flex-wrap gap-2');
  all.dataset['testid'] = 'import-preview-choose-all';
  all.append(
    button('全部覆盖', () => chooseAll('overwrite'), false, { tone: 'ghost', size: 'xs' }),
    button('全部跳过', () => chooseAll('skip'), false, { tone: 'ghost', size: 'xs' })
  );
  const list = element('ul', '', 'max-h-40 space-y-1 overflow-auto rounded-box bg-base-200 p-3 text-sm');
  list.append(...rows);
  section.append(
    element(
      'p',
      tx('与当前分支同标识、内容不同的记录 {v0} 条：逐条或一次全部选择覆盖或跳过', { v0: rows.length }),
      'text-sm font-medium',
      true
    ),
    all,
    list
  );
  return section;
}

/** 完整性冲突（`import-preview-check`）：只列出、不拦确认，写明要在合并前改正。 */
function checksSection(checks: ImportPlan['checks']): HTMLElement[] {
  const list = element('ul', '', 'max-h-40 space-y-1 overflow-auto rounded-box bg-base-200 p-3 text-sm');
  for (const check of checks) {
    const row = element('li', `${check.recordId} / ${check.field}：${tx(check.message)}`, 'break-all', true);
    row.dataset['testid'] = 'import-preview-check';
    list.append(row);
  }
  return [alert('这些记录导入之后与其他记录不一致：需要在合并前改正，否则合并会被检查拦下', 'warning'), list];
}

/** 分批说明：多于一批时写明分几批写入；超过单个版本的上限时写明推送时超出的部分会分批上传。 */
function batchNotes(count: number): Node[] {
  const batches = Math.ceil(count / importBatchLimit());
  const notes: Node[] = [];
  if (batches > 1) notes.push(document.createTextNode(tx('将分 {v0} 批写入当前分支。', { v0: batches })));
  if (count > importLimit)
    notes.push(
      document.createTextNode(tx('超过单个版本的上限 {v0} 条：推送时超出的部分会分批上传。', { v0: importLimit }))
    );
  return notes;
}

/** 分批进度（`import-progress`，`data-batch`、`data-batches`、`data-imported`）：进行中或中途失败。 */
function showProgress(
  node: HTMLElement,
  progress: { state: 'running' | 'failed'; batch: number; batches: number; imported: number; remaining?: number }
): void {
  Object.assign(node.dataset, {
    state: progress.state,
    batch: String(progress.batch),
    batches: String(progress.batches),
    imported: String(progress.imported)
  });
  node.classList.toggle('text-error', progress.state === 'failed');
  node.textContent =
    progress.state === 'failed' ?
      tx('导入没有完成：已导入 {v0} 条，剩余 {v1} 条。关闭后再导入一次，只补剩余的记录', {
        v0: progress.imported,
        v1: progress.remaining ?? 0
      })
    : tx('正在写入第 {v0} / {v1} 批，已导入 {v2} 条', {
        v0: progress.batch,
        v1: progress.batches,
        v2: progress.imported
      });
}
