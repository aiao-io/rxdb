/**
 * 「我的修改」页「历史」页签里本分支与主干两组（ADMIN-US-258 AC#12，D-26 第 5 项）：待拉取一组沿用 ADMIN-US-231 的 `my-changes-incoming`，
 * 这里交付另外两组——本分支此设备上已有的版本、主干此设备上已有的版本。行用历史页的同一个行渲染（`history-row`，说明经 `versionLabel()`），
 * 可展开逐字段改动，「在历史页查看」带版本标识打开 `/history` 并定位到那一行。页签只读：没有对比与恢复入口。
 */
import type { CommitSummary } from '../model.js';
import type { CollaborationController } from './controller.js';
import type { Disclosures } from './disclosure.js';
import { button, element, loading } from './elements.js';
import { historyPath, versionRow } from './history-view.js';
import { tx } from './translate.js';

/** 两组用到的控制器成员。 */
export type MyChangesHistorySource = Pick<
  CollaborationController,
  | 'task'
  | 'snapshot'
  | 'user'
  | 'online'
  | 'commitHistory'
  | 'versionFacts'
  | 'localMainHead'
  | 'commitContent'
  | 'loadedCommitContent'
  | 'schema'
>;

/** 两组的可选项。 */
export interface MyChangesHistoryOptions {
  /** 站内导航：「在历史页查看」 */
  readonly navigate: (path: string) => void;
  /** 首次展开一行时重绘（页面自己重绘） */
  readonly redraw: () => void;
}

/** 各行的展开状态，按控制器记（页面整块重绘之间保留）。 */
const openRows = new WeakMap<object, Set<string>>();

/**
 * 「我的修改」页历史页签的本分支与主干两组（`my-changes-history`）。在「主干」位置只有主干一组；分支仅在此设备时本分支一组写明推送后才有
 * 云端版本。两组只列此设备上已有的版本：本分支从本机记下的云端头往下，主干从本机主干头往下；尚未拉取的在待拉取一组里。
 *
 * @param source - 控制器
 * @param options - 导航与重绘
 * @returns 页签内容
 */
export function myChangesHistory(source: MyChangesHistorySource, options: MyChangesHistoryOptions): HTMLElement {
  const node = element('section', '', 'flex min-w-0 flex-col gap-4');
  node.dataset['testid'] = 'my-changes-history';
  const opened = openRows.get(source) ?? new Set<string>();
  openRows.set(source, opened);
  const disclosures: Disclosures = {
    isOpen: key => opened.has(key),
    reveal: () => queueMicrotask(options.redraw)
  };
  const task = source.task;
  if (task && task.nameSource !== 'unnamed') node.append(branchGroup(source, options, disclosures));
  node.append(mainGroup(source, options, disclosures));
  // 记下展开与收起，在捕获阶段记：行自己的「首次展开」通知是目标上的监听，浏览器在每个监听返回后都跑一次微任务，那次重绘会在
  // 目标之后的监听之前就跑完；先在这里记下，重绘按记下的状态生成（toggle 不冒泡，但捕获阶段照样经过这一组）
  node.addEventListener(
    'toggle',
    event => {
      const details = event.target as HTMLDetailsElement | null;
      const key = details?.dataset['disclosureKey'];
      if (!key) return;
      if (details.open) opened.add(key);
      else opened.delete(key);
    },
    true
  );
  return node;
}

/** 一组的外框：标题与行。 */
function group(kind: 'branch' | 'main', title: string, body: readonly HTMLElement[]): HTMLElement {
  const node = element('section', '', 'flex min-w-0 flex-col gap-2');
  node.dataset['testid'] = 'my-changes-history-group';
  node.dataset['group'] = kind;
  node.append(element('h3', title, 'text-sm font-semibold', true), ...body);
  return node;
}

/** 本分支此设备上已有的版本：本机记下的云端头往下到起点；仅在此设备的分支没有云端版本。 */
function branchGroup(
  source: MyChangesHistorySource,
  options: MyChangesHistoryOptions,
  disclosures: Disclosures
): HTMLElement {
  const task = source.task!;
  const title = tx('本分支「{v0}」的版本', { v0: task.name });
  if (!task.registered)
    return group('branch', title, [note('这条分支仅在此设备：推送后才有云端版本', 'my-changes-history-local')]);
  const history = source.commitHistory({ taskId: task.context.taskId });
  if (!history) return group('branch', title, [pending(source)]);
  const from = history.commits.findIndex(commit => commit.id === task.remoteHead);
  const commits = from < 0 ? [] : history.commits.slice(from);
  const rows = rowList(source, options, disclosures, commits, { kind: 'branch', branch: task.context.taskId });
  return group('branch', title, [commits.length ? rows : note('还没有已推送的版本', 'my-changes-history-empty')]);
}

/** 主干此设备上已有的版本：本机主干头往下（第一页里的）。 */
function mainGroup(
  source: MyChangesHistorySource,
  options: MyChangesHistoryOptions,
  disclosures: Disclosures
): HTMLElement {
  const history = source.commitHistory({ branch: 'shared' });
  if (!history) return group('main', tx('主干的版本'), [pending(source)]);
  const from = history.commits.findIndex(commit => commit.id === source.localMainHead());
  const commits = from < 0 ? [] : history.commits.slice(from);
  const rows = rowList(source, options, disclosures, commits, { kind: 'merge', branch: null });
  return group('main', tx('主干的版本'), [
    commits.length ? rows : note('此设备上还没有主干版本', 'my-changes-history-empty')
  ]);
}

/** 一组里的行：与历史页同一个行渲染，展开后有「在历史页查看」。 */
function rowList(
  source: MyChangesHistorySource,
  options: MyChangesHistoryOptions,
  disclosures: Disclosures,
  commits: readonly CommitSummary[],
  at: { readonly kind: 'merge' | 'branch'; readonly branch: string | null }
): HTMLElement {
  const list = element('ul', '', 'divide-y divide-base-300 rounded-box border border-base-300');
  const facts = source.versionFacts(commits);
  for (const commit of commits)
    list.append(
      versionRow(source, disclosures, commit, {
        kind: at.kind,
        pulled: true,
        fact: facts.get(commit.id),
        key: `my-changes-history:${at.kind}`,
        actions: () => [
          button(
            '在历史页查看',
            () => options.navigate(historyPath({ branch: at.branch, version: commit.id })),
            false,
            { icon: 'history', size: 'xs', testid: 'my-changes-history-open' }
          )
        ]
      })
    );
  return list;
}

/** 还没读到：在线时是加载占位，离线时写明需要联网。 */
function pending(source: MyChangesHistorySource): HTMLElement {
  return source.online ? loading() : note('需要联网才能读取版本历史', 'my-changes-history-offline');
}

function note(text: string, testid: string): HTMLElement {
  const node = element('p', text, 'text-sm text-base-content/70');
  node.dataset['testid'] = testid;
  return node;
}
