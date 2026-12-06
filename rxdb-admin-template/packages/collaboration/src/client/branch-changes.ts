/**
 * 团队分支的「查看改动」面板（ADMIN-US-254 AC#1）：同事的一条已推送分支，按实体、记录、字段列出起点到云端分支头的改前与改后（净改动，
 * `CollaborationReader.branchChanges()` 按页读分支自己的版本链），并列出这条分支的版本——说明、作者与时间，先显示最近一页、可继续加载
 * （`CollaborationReader.history()`，每页 50 个）。全部读云端，不把同事的分支导入本机；面板只读，没有编辑、切换、推送与移交入口。
 *
 * testid：面板 `branch-changes-panel`（`data-branch-id`），净改动 `branch-changes-diff`（`data-state` 取 `loading`、`loaded`、`error`），
 * 版本列表 `branch-changes-versions`，每个版本 `branch-changes-version`（`data-version-id`），加载更早 `branch-changes-more`。
 */
import type { VersionDiff } from '../derive.js';
import type { CommitPage, CommitSummary, Member, SchemaManifest } from '../model.js';
import { diffTable } from './diff-table.js';
import { alert, button, element, modal, modalActions, userElement, withUserContent } from './elements.js';
import { readableError } from './error-text.js';
import { timeElement, versionLabel, versionTitle } from './format.js';

/** 面板要的读取与名称。 */
export interface BranchChangesSource {
  /** 分支的云端标识 */
  readonly id: string;
  /** 分支名（用户内容） */
  readonly name: string;
  /** 所有者在界面上的名字 */
  readonly owner: string;
  /** 成员（版本作者的名字） */
  readonly members: readonly Pick<Member, 'id' | 'email'>[];
  /** 当前用户（不在成员列表里时按当前身份写作者） */
  readonly user: { readonly id: string; readonly email: string } | null;
  /** 数据模式清单（记录显示名与字段标签）；还没读到时为 undefined */
  schema(): SchemaManifest | undefined;
  /** 起点到云端分支头的净改动 */
  loadChanges(): Promise<VersionDiff>;
  /** 版本的一页（从新到旧）；`before` 为上一页的游标，第一页为 null */
  loadVersions(before: string | null): Promise<CommitPage>;
}

/** 一个版本：说明（合并版本写作「合并：〈标题〉」）、作者与时间。 */
function versionItem(source: BranchChangesSource, commit: CommitSummary): HTMLElement {
  const label = versionLabel(commit, source.members, source.user);
  const item = element('li', '', 'flex flex-wrap items-baseline gap-x-2 text-sm', true);
  item.dataset['testid'] = 'branch-changes-version';
  item.dataset['versionId'] = commit.id;
  item.append(
    versionTitle(label),
    element('span', ` · ${label.role} `, 'text-base-content/70', true),
    userElement('span', label.person),
    element('span', ' · ', 'text-base-content/70', true),
    timeElement(commit.createdAt)
  );
  return item;
}

/** 净改动区：读完之前写明正在读取，读完是差异表，失败时写明原因。 */
async function fillChanges(source: BranchChangesSource, node: HTMLElement): Promise<void> {
  try {
    const diff = await source.loadChanges();
    const schema = source.schema();
    node.replaceChildren();
    node.dataset['state'] = 'loaded';
    node.append(
      schema ?
        diffTable(diff.before, diff.after, schema, { key: `branch-changes:${source.id}`, columns: ['改前', '改后'] })
      : element('p', '正在读取数据模式', 'text-sm text-base-content/70')
    );
  } catch (error) {
    node.replaceChildren(alert(readableError(error).message, 'warning'));
    node.dataset['state'] = 'error';
  }
}

/** 版本区：先读最近一页，还有更早的时给出「加载更早的版本」，按上一页的游标接着读。 */
async function fillVersions(source: BranchChangesSource, list: HTMLElement, more: HTMLElement): Promise<void> {
  let before: string | null = null;
  const load = async () => {
    try {
      const page = await source.loadVersions(before);
      list.append(...page.commits.map(commit => versionItem(source, commit)));
      before = page.nextBefore;
      more.replaceChildren();
      if (!list.childElementCount) more.append(element('p', '这条分支还没有版本', 'text-sm text-base-content/70'));
      if (before !== null)
        more.append(
          button('加载更早的版本', () => load(), false, { tone: 'ghost', size: 'xs', testid: 'branch-changes-more' })
        );
    } catch (error) {
      more.replaceChildren(alert(readableError(error).message, 'warning'));
    }
  };
  await load();
}

/**
 * 打开「查看改动」面板（`branch-changes-panel`）：上面是净改动，下面是版本列表，只有「关闭」一个动作。
 *
 * @param source - 分支的名称、所有者与两项读取
 */
export function branchChangesPanel(source: BranchChangesSource): void {
  const { dialog, box, close } = modal('查看改动', { icon: 'git-compare', wide: true });
  dialog.dataset['testid'] = 'branch-changes-panel';
  dialog.dataset['branchId'] = source.id;
  const heading = withUserContent(
    '分支「{v0}」，所有者 {v1}',
    { v0: source.name, v1: source.owner },
    ['v0', 'v1'],
    'text-sm text-base-content/80'
  );
  const changes = element('section', '', 'space-y-2');
  changes.dataset['testid'] = 'branch-changes-diff';
  changes.dataset['state'] = 'loading';
  changes.append(element('p', '正在读取这条分支的改动', 'text-sm text-base-content/70'));
  const versions = element('section', '', 'space-y-2');
  versions.dataset['testid'] = 'branch-changes-versions';
  const list = element('ol', '', 'space-y-1');
  const more = element('div', '');
  versions.append(element('h3', '版本', 'text-sm font-semibold'), list, more);
  const shut = button('关闭', close, false, { tone: 'ghost' });
  shut.dataset['action'] = 'close';
  box.append(heading, element('h3', '改动', 'text-sm font-semibold'), changes, versions, modalActions(shut));
  dialog.showModal();
  shut.focus();
  void fillChanges(source, changes);
  void fillVersions(source, list, more);
}
