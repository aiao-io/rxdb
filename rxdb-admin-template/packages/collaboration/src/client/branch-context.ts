import { element } from './elements.js';
import type { SyncBranch } from './sync-workbench.js';
import { tx } from './translate.js';

/**
 * 分支菜单里的上下文条（ADMIN-US-249；D-28 撤下实体页上方的旧面板后移入分支菜单）：按当前分支的状态写明三件事——修改去哪、何时对别人
 * 可见、是否只存在于此设备。「主干」位置不出现；没有编辑权时的只读说明由实体页给出（ADMIN-US-238），这里不重复。在菜单里是普通文字、
 * 不另起状态区：分支菜单（`role="menu"`）给它一个重绘之间不变的标识，经菜单的 `aria-describedby` 引用，焦点进入菜单时作为菜单的描述读出
 * （`branch-chip.ts`）。
 *
 * @param branch - 内核快照里的当前位置
 * @returns 上下文条（标识 `branch-context`）；不需要时为 null
 */
export function branchContext(branch: SyncBranch | null): HTMLElement | null {
  if (!branch || branch.state === 'trunk') return null;
  const node = element('p', '', 'rounded-box border border-base-300 bg-base-200 px-3 py-2 text-sm');
  // 已移交给他人（ADMIN-US-254 AC#9）：写明新所有者与此后的修改不能推送到它，停在原位、修改都在
  const said =
    branch.transferredTo === undefined ?
      text(branch)
    : tx('分支已移交给 {v0}，此后的修改不能推送到它', { v0: branch.transferredTo });
  node.append(element('span', said, '', true));
  if (branch.transferredTo !== undefined) node.dataset['transferred'] = 'true';
  // 未推送的修改只存在于此设备（ADMIN-US-234 AC#3）：与分支状态「仅在此设备」不是同一个标识，两者可以同时出现
  if (branch.unpushed) node.append(document.createTextNode(tx('；')), unpushedDeviceOnly(branch.unpushed));
  node.dataset['testid'] = 'branch-context';
  node.dataset['branchState'] = branch.state;
  return node;
}

/**
 * 「未推送 n 项，只存在于此设备」（ADMIN-US-234 AC#3）：上下文条与「我的修改」页共用的一句，项数取未推送记录数（同 ↑N）。
 *
 * @param count - 未推送记录数，大于 0
 * @returns 标识 `unpushed-device-only`、带 `data-unpushed` 的一句
 */
export function unpushedDeviceOnly(count: number): HTMLElement {
  const node = element('span', tx('未推送 {v0} 项，只存在于此设备，其他设备与成员看不到', { v0: count }), '', true);
  node.dataset['testid'] = 'unpushed-device-only';
  node.dataset['unpushed'] = String(count);
  return node;
}

/** 四种状态各自的说明（未推送的那一句另由 {@link unpushedDeviceOnly} 给出）。 */
function text(branch: SyncBranch): string {
  switch (branch.state) {
    case 'local':
      return tx('修改保存在此设备；推送后工作台有查看权的成员可以看到，合并后才进入主干');
    case 'pushed':
      return branch.unpushed ? tx('已推送的版本成员可见') : tx('已推送的版本成员可见；合并后才进入主干');
    case 'in-review':
      return tx('这条分支的变更请求在审核中；再次推送会更新变更请求');
    default:
      return branch.unpushed ?
          tx('此分支已合并，不能再推送；未推送的修改在拉取时搬到一条新分支，与主干新版本不一致时在需要处理里导出或放弃')
        : tx('此分支已合并，不能再推送；拉取后回到主干');
  }
}

/**
 * 分支菜单里的落后说明（ADMIN-US-230；D-28 撤下实体页上方的旧面板后移入分支菜单）：当前分支落后主干时写明还有几个主干版本未并入
 * （与芯片的落后数一致）、下一步怎么做；菜单里紧挨着的「主干」一项回到主干位置（分支与修改原样保留），说明本身没有按钮。
 * 按本机记录的落后数显示，刷新后仍在；「主干」位置与不落后时不出现。读屏同上下文条：经分支菜单的 `aria-describedby` 作为菜单的描述读出。
 *
 * @param branch - 内核快照里的当前位置
 * @param canEdit - 有没有编辑权（功能权限表的推送行）；被改为只读成员时下一步改写为恢复编辑权后推送（ADMIN-US-233 AC#11）
 * @returns 落后说明（标识 `branch-behind`，`data-behind` 为落后数）；不需要时为 null
 */
export function branchBehind(branch: SyncBranch | null, canEdit = true): HTMLElement | null {
  if (!branch || branch.state === 'trunk' || !branch.behind) return null;
  const node = element('div', '', 'rounded-box bg-info/10 px-3 py-2 text-sm');
  node.dataset['testid'] = 'branch-behind';
  node.dataset['behind'] = String(branch.behind);
  node.append(
    element(
      'p',
      tx('正在显示旧主干加你的修改，还有 {v0} 个主干版本未并入', { v0: branch.behind }),
      'font-medium',
      true
    ),
    element('p', behindNext(branch, canEdit), '', true)
  );
  if (branch.state !== 'merged') node.append(element('p', behindElsewhere(branch, canEdit), '', true));
  return node;
}

/**
 * 落后时的另外两条路（ADMIN-US-230 AC#3）：「更新分支」入口在（ADMIN-US-256：有编辑权、分支落后主干）时写明可以先用它把主干版本并进来；
 * 一律写明在本菜单里选「主干」看最新主干（分支与修改原样保留）。已合并的分支由 {@link behindNext} 写明去向，不出现这一句。
 */
function behindElsewhere(branch: SyncBranch, canEdit: boolean): string {
  return canEdit && branch.update ?
      tx('也可以用本菜单里的「更新分支」先把这些主干版本并进来；选「主干」可看最新主干')
    : tx('在本菜单里选「主干」可看最新主干');
}

/** 落后时的下一步：已合并的分支与没有编辑权时不再写「继续修改并推送」。 */
function behindNext(branch: SyncBranch, canEdit: boolean): string {
  if (branch.state === 'merged')
    return branch.unpushed ?
        tx(
          '这条分支已合并，未推送的修改与主干新版本不一致、没有搬；选「主干」看合并后的数据，在需要处理里导出或放弃这些修改'
        )
      : tx('这条分支已合并，未并入的主干版本含这次合并本身；拉取后回到主干，看到合并后的数据');
  if (!canEdit) return tx('你现在没有编辑权：这些修改原样留在这条分支上，恢复编辑权后可以推送');
  return tx('可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择');
}
