import type { AttentionItem } from './attention.js';
import { button, element } from './elements.js';
import type { SyncBranch } from './sync-workbench.js';
import { tx } from './translate.js';

/**
 * 实体页上方上下文区的上下文条（ADMIN-US-249）：按当前分支的状态写明三件事——修改去哪、何时对别人可见、是否只存在于此设备。
 * 「主干」位置不出现；没有编辑权时的只读说明由实体页给出（ADMIN-US-238），这里不重复。
 *
 * @param branch - 内核快照里的当前位置
 * @returns 上下文条（`role="status"`，标识 `branch-context`）；不需要时为 null
 */
export function branchContext(branch: SyncBranch | null): HTMLElement | null {
  if (!branch || branch.state === 'trunk') return null;
  const node = element('p', text(branch), 'rounded-box border border-base-300 bg-base-200 px-3 py-2 text-sm', true);
  node.setAttribute('role', 'status');
  node.dataset['testid'] = 'branch-context';
  node.dataset['branchState'] = branch.state;
  return node;
}

/** 四种状态各自的说明。 */
function text(branch: SyncBranch): string {
  switch (branch.state) {
    case 'local':
      return tx('修改保存在此设备；推送后本空间有查看权的成员可以看到，合并后才进入主干');
    case 'pushed':
      return branch.unpushed ?
          tx('已推送的版本成员可见；未推送 {v0} 项，只存在于此设备', { v0: branch.unpushed })
        : tx('已推送的版本成员可见；合并后才进入主干');
    case 'in-review':
      return tx('这条分支的变更请求在审核中；再次推送会更新变更请求');
    default:
      return tx(
        '此分支已合并，不能再推送。在分支芯片的下拉里选「主干」回到主干；还有未推送的修改时用「另存为新分支…」继续'
      );
  }
}

/**
 * 落后主干的常驻提示（ADMIN-US-230）：当前分支落后主干时写明还有几个主干版本未并入（与芯片的落后数一致）、下一步怎么做，
 * 并给出「查看主干」。按本机记录的落后数显示，刷新后仍在；「主干」位置与不落后时不出现。
 *
 * @param branch - 内核快照里的当前位置
 * @param viewMain - 「查看主干」：回到主干位置，分支与修改原样保留
 * @returns 常驻提示（`role="status"`，标识 `branch-behind`，`data-behind` 为落后数）；不需要时为 null
 */
export function branchBehind(branch: SyncBranch | null, viewMain: () => void): HTMLElement | null {
  if (!branch || branch.state === 'trunk' || !branch.behind) return null;
  const node = element('div', '', 'alert alert-info alert-soft items-start text-sm');
  node.setAttribute('role', 'status');
  node.dataset['testid'] = 'branch-behind';
  node.dataset['behind'] = String(branch.behind);
  const lines = element('div', '', 'min-w-0 flex-1 space-y-1');
  lines.append(
    element(
      'p',
      tx('正在显示旧主干加你的修改，还有 {v0} 个主干版本未并入', { v0: branch.behind }),
      'font-medium',
      true
    ),
    element('p', behindNext(branch), '', true)
  );
  const view = button('查看主干', viewMain, false, { tone: 'ghost', size: 'xs' });
  view.dataset['testid'] = 'branch-behind-view-main';
  node.append(lines, view);
  return node;
}

/** 落后时的下一步：已合并的分支不再写「继续修改并推送」。 */
function behindNext(branch: SyncBranch): string {
  if (branch.state === 'merged')
    return tx(
      '这条分支已合并，未并入的主干版本含这次合并本身；用「查看主干」看合并后的数据，还有未推送的修改时用「另存为新分支…」继续'
    );
  return tx('可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择');
}

/**
 * 当前分支的分叉说明（ADMIN-US-230）：内核里登记的分叉条目呈现在实体页上方，写明另一台设备推送了几个版本、本机有几项修改，
 * 出路是上下文区的「另存为新分支…」。阶段 2 的需要处理条目接手后下线（ADMIN-US-232）。
 *
 * @param items - 内核快照里的需要处理条目
 * @param branchId - 当前分支（任务标识）；没有位置时为 null
 * @returns 分叉说明（标识 `branch-diverged`，内含 `attention-item`）；这条分支没有分叉条目时为 null
 */
export function branchDiverged(items: readonly AttentionItem[], branchId: string | null): HTMLElement | null {
  const item = items.find(value => value.kind === 'diverged' && value.branchId === branchId);
  if (!item) return null;
  const node = element('div', '', 'alert alert-warning alert-soft items-start text-sm');
  node.setAttribute('role', 'status');
  node.dataset['testid'] = 'branch-diverged';
  const card = element('div', '', 'min-w-0 flex-1 space-y-1');
  card.dataset['testid'] = 'attention-item';
  card.dataset['kind'] = item.kind;
  card.append(
    element('p', tx(item.reason, item.values), 'font-medium', true),
    element('p', tx('下一步：用「另存为新分支…」把本机的内容另存成一条新分支，原分支随后再拉取就跟上云端'), '', true)
  );
  node.append(card);
  return node;
}
