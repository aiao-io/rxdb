import { element } from './elements.js';
import { icon } from './icons.js';
import type { SyncBranch, SyncBranchState, SyncWorkbench } from './sync-workbench.js';
import { tx, useTranslation, type Translate } from './translate.js';

/** 挂载顶栏分支芯片的选项；约定同顶栏账号菜单（`mountAccount`）。 */
export interface BranchChipOptions {
  /** 同步工作台内核（芯片读它快照里的 `branch`） */
  readonly workbench: Pick<SyncWorkbench, 'state' | 'subscribe'>;
  readonly translate?: Translate;
  readonly subscribeLanguage?: (listener: () => void) => () => void;
}

/** 分支状态的文字（颜色只作辅助，状态一律写出来）。 */
const stateLabels: Readonly<Record<Exclude<SyncBranchState, 'trunk'>, string>> = {
  local: '仅在此设备',
  pushed: '已推送',
  'in-review': '审核中',
  merged: '已合并'
};

/**
 * 顶栏分支芯片（ADMIN-US-249）：常驻写明我在哪里——「主干」，或「分支：名称 · 状态 · 未推送 n · 落后 m」，为 0 的数字不显示。
 * 可访问名称与悬停提示是带单位的完整描述；窄屏（不大于 768 像素）只显示名称，其余信息在可访问名称里。不在空间里（内核快照没有
 * 分支）时不渲染。
 *
 * @param host - 容器元素（顶栏同步组槽位里、同步组之前）
 * @param options - 内核、翻译与语言订阅
 * @returns 卸载函数
 */
export function mountBranchChip(host: HTMLElement, options: BranchChipOptions): () => void {
  useTranslation(options.translate);
  const { workbench } = options;
  let disposed = false;
  const render = () => {
    if (disposed) return;
    const branch = workbench.state.branch;
    host.replaceChildren(...(branch ? [chip(branch)] : []));
  };
  const unsubscribe = workbench.subscribe(render);
  const unsubscribeLanguage = options.subscribeLanguage?.(render);
  render();
  return () => {
    disposed = true;
    unsubscribe();
    unsubscribeLanguage?.();
    host.replaceChildren();
  };
}

/** 芯片按钮。 */
function chip(branch: SyncBranch): HTMLElement {
  const node = element('button', '', 'btn btn-ghost btn-sm max-w-72 flex-nowrap gap-1 font-normal');
  node.setAttribute('type', 'button');
  node.dataset['testid'] = 'branch-chip';
  node.dataset['branchState'] = branch.state;
  const label = describe(branch);
  node.setAttribute('aria-label', label);
  node.title = label;
  node.append(icon('git-branch', 'size-4 shrink-0'));
  if (branch.state === 'trunk') {
    node.append(element('span', '主干'));
    return node;
  }
  node.append(element('span', tx('分支：{v0}', { v0: branch.name }), 'truncate', true));
  node.append(element('span', ` · ${tx(stateLabels[branch.state])}`, 'shrink-0 whitespace-nowrap max-md:hidden', true));
  if (branch.unpushed) node.append(count(tx('未推送 {v0}', { v0: branch.unpushed }), 'branch-chip-unpushed'));
  if (branch.behind) node.append(count(tx('落后 {v0}', { v0: branch.behind }), 'branch-chip-behind'));
  return node;
}

/** 芯片上的一个数字（窄屏收起）。 */
function count(text: string, testid: string): HTMLElement {
  const node = element('span', ` · ${text}`, 'shrink-0 whitespace-nowrap max-md:hidden', true);
  node.dataset['testid'] = testid;
  return node;
}

/** 带单位的完整描述：可访问名称、悬停提示与下拉的第一行（ADMIN-US-249 AC#3）。 */
export function describe(branch: SyncBranch): string {
  if (branch.state === 'trunk') return tx('当前位置：主干');
  const parts = [tx('分支：{v0}', { v0: branch.name }), tx(stateLabels[branch.state])];
  if (branch.unpushed) parts.push(tx('未推送 {v0} 条记录', { v0: branch.unpushed }));
  if (branch.behind) parts.push(tx('落后 {v0} 个主干版本', { v0: branch.behind }));
  return parts.join(' · ');
}
