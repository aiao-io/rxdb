import type { CollaborationController } from './controller.js';
import { alert, button, element, iconTile, input, modal, modalActions, statusDot, type Perform } from './elements.js';
import { icon } from './icons.js';
import { tx } from './translate.js';

/** 任务视图用到的控制器部分。 */
export type TaskViewController = Pick<
  CollaborationController,
  'task' | 'online' | 'unsavedInput' | 'discardDraft' | 'fork'
>;

/** 任务视图里与 PR 相关的入口，由挂载方提供；不传则不显示。 */
export interface TaskPrActions {
  /** 这个任务进行中的 PR（草稿或待审核）；有的话显示「查看 PR」而不是「创建 PR…」。 */
  openPr?: { id: string; title: string };
  /** 打开「创建 PR」对话框；任务还没有同步过的提交、或没有编辑权限时为 undefined。 */
  createPr?: () => void;
  /** 切到 PR 分区并选中这个 PR。 */
  showPr?: (id: string) => void;
}

type TaskState = 'saved' | 'committed' | 'synced';

/**
 * 打开着的团队任务的状态条（ADMIN-US-205 AC#3～5、ADMIN-US-206）：任务名、三种可见状态之一——已保存未提交（工作树有条目）、
 * 已提交未同步（远端头之后有本机提交）、已同步——以及创建或查看变更请求、另存为新分支与放弃修改。推送与拉取在顶栏同步组里
 * （ADMIN-US-229 起，旧的「同步」「拉取」、过期上传的确认按钮、版本信息行与本机提交历史下线）。记录的新增、修改与删除在应用渲染的
 * 模型驱动编辑界面里，每次保存都进入任务工作树。表单里还没点保存的输入属于编辑界面，不在工作树里，推送也不会带上它：
 * 编辑界面报告有这样的输入时（ADMIN-US-205 AC#5），在三种状态之外另起一行标出；这时推送与切换都会被拦下，要先在编辑界面里保存或取消。
 */
export function taskView(controller: TaskViewController, perform: Perform, pr: TaskPrActions = {}): HTMLElement {
  const task = controller.task!;
  const view = element('section', '', 'rounded-box border border-base-300 bg-base-100');
  const top = element('div', '', 'flex flex-wrap items-start justify-between gap-4 p-4 sm:p-5');
  const title = element('div', '', 'flex min-w-0 items-start gap-3');
  const text = element('div', '', 'min-w-0 space-y-1');
  const heading = element('h2', tx('任务：{v0}', { v0: task.name }), 'text-base font-semibold break-all', true);
  const kind = stateKind(controller);
  const stateRow = element('div', '', 'flex items-center gap-2 text-sm');
  const state = element('p', stateText(controller), 'font-medium', true);
  state.setAttribute('role', 'status');
  state.dataset['taskState'] = kind;
  stateRow.append(statusDot(kind === 'synced' ? 'success' : 'warning'), state);
  text.append(heading, stateRow);
  title.append(iconTile('git-branch'), text);
  top.append(title, actions(controller, perform, pr));
  view.append(top);
  const notices = element('div', '', 'space-y-2 px-4 pb-4 empty:hidden sm:px-5');
  if (controller.unsavedInput) notices.append(unsavedLine());
  if (task.restoring) notices.append(alert('工作树来自历史版本的恢复，同步后形成新的提交', 'info'));
  view.append(notices);
  return view;
}

/** 「有未保存的输入」那一行：与状态行同为 `status`，屏幕阅读器在它出现、消失时同样会读出。 */
function unsavedLine(): HTMLElement {
  const box = element(
    'div',
    '',
    'flex items-start gap-3 rounded-box border border-warning/60 bg-warning/10 px-4 py-3 text-sm'
  );
  const line = element('p', '有未保存的输入：先在编辑界面里保存或取消，才能推送或切换分支', 'font-medium');
  line.setAttribute('role', 'status');
  line.dataset['unsavedInput'] = 'true';
  box.append(icon('triangle-alert', 'mt-0.5 size-4 text-warning'), line);
  return box;
}

/** 三种状态之一：已保存未提交（`saved`）优先，其次已提交未同步（`committed`），否则已同步（`synced`）。 */
function stateKind(controller: TaskViewController): TaskState {
  const task = controller.task!;
  if (task.saved || task.restoring) return 'saved';
  return task.unpushed ? 'committed' : 'synced';
}
/** 状态行的文案，与 {@link stateKind} 一一对应。 */
function stateText(controller: TaskViewController): string {
  const task = controller.task!;
  if (task.saved || task.restoring) return tx('有已保存未提交的改动（{v0} 项）', { v0: task.saved });
  if (task.unpushed) return tx('有已提交未同步的提交（{v0} 个）', { v0: task.unpushed });
  return tx('已同步：本机与远端确认的版本一致');
}
function actions(controller: TaskViewController, perform: Perform, pr: TaskPrActions): HTMLElement {
  const task = controller.task!;
  const bar = element('div', '', 'flex flex-wrap items-center gap-2');
  if (pr.openPr && pr.showPr) {
    const target = pr.openPr.id;
    bar.append(button('查看变更请求', () => pr.showPr!(target), false, { icon: 'git-pull-request' }));
  } else if (pr.createPr) bar.append(button('创建变更请求…', pr.createPr, false, { icon: 'git-pull-request' }));
  bar.append(
    button('另存为新任务…', () => openFork(controller, perform), !controller.online, {
      tone: 'ghost',
      icon: 'git-fork'
    })
  );
  if (task.saved || task.restoring)
    bar.append(button('放弃修改', () => confirmDiscard(controller, perform), false, { tone: 'ghost', icon: 'undo-2' }));
  return bar;
}

/** 另存为新任务：先把已保存的改动形成提交，再以远端头为分叉起点另存；原任务与 PR 保持原远端版本。 */
function openFork(controller: TaskViewController, perform: Perform): void {
  const task = controller.task!;
  const { dialog, box, close } = modal('另存为新分支', {
    icon: 'git-fork',
    description:
      '已保存的改动先形成提交，再另存为一个新任务；原任务与它的 PR 保持原来的远端版本，之后可以拉取远端版本跟随。'
  });
  const name = input('另存任务名称', tx('{v0}（分叉）', { v0: task.name }), 'text', { size: 'md' });
  box.append(
    name.wrapper,
    modalActions(
      button('取消', close, false, { tone: 'ghost' }),
      button(
        '另存为新分支',
        () => {
          close();
          return perform(() => controller.fork(name.control.value));
        },
        !controller.online,
        { tone: 'primary', icon: 'git-fork' }
      )
    )
  );
  dialog.showModal();
}

/** 放弃草稿前确认：已保存未提交的改动会全部撤回，列表与表单回到任务头；已形成的提交不受影响。 */
function confirmDiscard(controller: TaskViewController, perform: Perform): void {
  const { dialog, box, close } = modal('放弃修改', {
    icon: 'undo-2',
    description: '已保存未提交的改动会全部撤回，列表与表单回到任务上次提交的版本；已形成的提交不受影响。'
  });
  box.append(
    modalActions(
      button('取消', close, false, { tone: 'ghost' }),
      button(
        '确认放弃',
        () => {
          close();
          return perform(() => controller.discardDraft());
        },
        false,
        { tone: 'danger', icon: 'undo-2' }
      )
    )
  );
  dialog.showModal();
}
