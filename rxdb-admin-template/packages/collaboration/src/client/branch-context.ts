import { element } from './elements.js';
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
