import type { CollaborationController } from './controller.js';
import { alert, button, element, input, modal, modalActions, type Perform } from './elements.js';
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

/**
 * 当前分支的操作条（ADMIN-US-249 起位置与状态在顶栏分支芯片与上下文条里，这里不再写分支名与状态行）：创建或查看变更请求、
 * 另存为新分支与放弃修改，以及「有未保存的输入」与历史恢复的说明。推送与拉取在顶栏同步组里（ADMIN-US-229）。记录的新增、修改与删除在
 * 应用渲染的实体页里，每次保存都进入分支工作树；表单里还没点保存的输入不在工作树里，编辑界面报告有这样的输入时（ADMIN-US-205 AC#5）
 * 另起一行标出，这时推送与切换都会被拦下。
 */
export function taskView(controller: TaskViewController, perform: Perform, pr: TaskPrActions = {}): HTMLElement {
  const task = controller.task!;
  const view = element('section', '', 'space-y-2');
  view.dataset['testid'] = 'branch-actions';
  view.append(actions(controller, perform, pr));
  if (controller.unsavedInput) view.append(unsavedLine());
  if (task.restoring) view.append(alert('工作树来自历史版本的恢复，同步后形成新的提交', 'info'));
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
