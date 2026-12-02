/**
 * 「主干保护」页（侧栏「设置」组，`/protection`，只有成员管理者可见）：审批阶段的编辑与保存。
 * ADMIN-US-243 在此之上加三档主干保护（无需审核、需要审核、多级审批）、保存前的影响确认与离线只读。
 */
import { CollaborationError, type Member, type Policy, type Stage } from '../model.js';
import { canonical } from '../records.js';
import type { CollaborationController } from './controller.js';
import { alert, badge, button, checkbox, element, input, section, type Perform } from './elements.js';
import { shortId } from './format.js';
import { tx } from './translate.js';

/** 审批策略的编辑草稿：所属账号与工作台、所基于的策略版本、基于的阶段（规范化 JSON，用来判断有没有未保存的编辑）与正在编辑的阶段。 */
interface PolicyDraft {
  scope: string;
  base: number;
  original: string;
  stages: Stage[];
}
const policyDrafts = new WeakMap<CollaborationController, PolicyDraft>();

/**
 * 取审批策略的编辑草稿。换账号或工作台时重建；策略版本前进时，没有未保存的编辑就换成最新策略，
 * 有未保存的编辑则保留——他人并发保存不会静默清掉它，保存时按它所基于的版本提交，由服务端判定版本已变化。
 */
function policyDraft(controller: CollaborationController, policy: Policy): PolicyDraft {
  const scope = JSON.stringify([controller.user?.id, controller.workspace?.teamId, controller.workspace?.appId]);
  const kept = policyDrafts.get(controller);
  if (kept?.scope === scope && (policy.version <= kept.base || canonical(kept.stages) !== kept.original)) return kept;
  const draft = {
    scope,
    base: policy.version,
    original: canonical(policy.stages),
    stages: structuredClone(policy.stages)
  };
  policyDrafts.set(controller, draft);
  return draft;
}

/** 按草稿所基于的版本保存审批策略：成功后草稿以新版本为基准；版本已变化（他人先保存）时丢弃草稿，重绘时载入最新策略。 */
async function savePolicy(controller: CollaborationController, draft: PolicyDraft): Promise<void> {
  const stages = structuredClone(draft.stages);
  try {
    await controller.run({ type: 'policy', stages, expectedVersion: draft.base });
  } catch (error) {
    if (error instanceof CollaborationError && error.code === 'stale') policyDrafts.delete(controller);
    throw error;
  }
  draft.base++;
  draft.original = canonical(stages);
}

/** 按服务端同样的规则预检批准人数（1～100 的整数）：有不合规的就地提示并返回 true，此时不发命令。 */
function reportInvalidStage(container: HTMLElement): boolean {
  const invalid = [...container.querySelectorAll<HTMLInputElement>('input[type="number"]')].find(
    control => !control.checkValidity()
  );
  invalid?.reportValidity();
  return invalid !== undefined;
}

/**
 * 「主干保护」页的内容。
 *
 * @param controller - 协作控制器（策略与成员取自它的快照）
 * @param perform - 执行命令并处理失败
 * @returns 页面内容
 */
export function protectionView(controller: CollaborationController, perform: Perform): HTMLElement {
  const data = controller.snapshot!;
  const draft = policyDraft(controller, data.policy);
  const view = section(tx('主干保护修订号 {v0}', { v0: draft.base }), {
    icon: 'shield-check',
    description:
      '按顺序添加审批阶段；并行阶段不选择前置条件。没有审批阶段时只跳过批准人数，不会跳过检查、冲突或阻塞意见。'
  });
  const key = JSON.stringify([draft.scope, draft.base]);
  const stages = draft.stages;
  const container = element('ol', '', 'space-y-3');
  const draw = () => {
    container.replaceChildren();
    if (!stages.length)
      container.append(alert('没有审批阶段：变更请求不需要批准，但仍要通过检查，且没有冲突与阻塞意见', 'info'));
    stages.forEach((stage, index) => container.append(stageEditor(data.members, stages, stage, index, key, draw)));
  };
  draw();
  const actions = element('div', '', 'flex flex-wrap gap-2');
  actions.append(
    button(
      '添加审批阶段',
      () => {
        const stage: Stage = { id: crypto.randomUUID(), name: tx('新阶段'), minimum: 1, reviewers: [], after: [] };
        stages.push(stage);
        draw();
      },
      false,
      { icon: 'plus' }
    ),
    button(
      '保存主干保护',
      () => (reportInvalidStage(container) ? undefined : perform(() => savePolicy(controller, draft))),
      false,
      { tone: 'primary', icon: 'check' }
    )
  );
  view.append(container, actions);
  return view;
}

/** 一个审批阶段的编辑卡：名称、批准人数、是否等待前面所有阶段、审核人（从成员里勾选，不选即所有审核者）与删除。 */
function stageEditor(
  members: readonly Member[],
  stages: Stage[],
  stage: Stage,
  index: number,
  key: string,
  redraw: () => void
): HTMLLIElement {
  const item = element('li', '', 'space-y-3 rounded-box border border-base-300 bg-base-200/40 p-3');
  const fields = element('div', '', 'grid items-end gap-3 sm:grid-cols-[auto_minmax(0,1fr)_7rem_auto_auto]');
  const name = input('阶段名称', stage.name);
  const minimum = input('批准人数', String(stage.minimum), 'number');
  const ordered = checkbox('等待前面所有阶段', stage.after.length > 0, true);
  for (const [field, control] of Object.entries({ name, minimum, ordered }))
    control.control.dataset['formKey'] = `${key}:${stage.id}:${field}`;
  // 与服务端相同的约束：1～100 的整数；保存前据此预检
  Object.assign(minimum.control, { min: '1', max: '100', step: '1', required: true });
  name.control.oninput = () => {
    stage.name = name.control.value;
  };
  minimum.control.oninput = () => {
    stage.minimum = Number(minimum.control.value);
  };
  ordered.control.onchange = () => {
    stage.after = ordered.control.checked ? stages.slice(0, index).map(s => s.id) : [];
  };
  ordered.wrapper.classList.add('h-8');
  fields.append(
    badge(tx('第 {v0} 阶段', { v0: index + 1 }), 'neutral', true),
    name.wrapper,
    minimum.wrapper,
    ordered.wrapper,
    button(
      '删除阶段',
      () => {
        const removed = stages.splice(index, 1)[0];
        stages.forEach(s => {
          s.after = s.after.filter(id => id !== removed.id);
        });
        redraw();
      },
      false,
      { tone: 'ghost', icon: 'trash-2' }
    )
  );
  const reviewers = element('fieldset', '', 'space-y-1.5');
  reviewers.append(element('legend', '审核人（不选即所有有审核权限的成员）', 'mb-1 text-sm font-medium'));
  const choices = element('div', '', 'flex flex-wrap gap-x-4 gap-y-2');
  for (const member of members) {
    const choice = element('label', '', 'flex cursor-pointer items-center gap-2 text-sm');
    const control = element('input', '', 'checkbox checkbox-sm');
    control.type = 'checkbox';
    control.checked = stage.reviewers.includes(member.id);
    // 服务端只接受有审核权限的审核人：没有权限的成员不能新勾选，已勾选的（后来失去权限）仍可取消
    control.disabled = !member.permissions.includes('review') && !control.checked;
    control.dataset['formKey'] = `${key}:${stage.id}:reviewer:${member.id}`;
    control.onchange = () => {
      stage.reviewers =
        control.checked ? [...stage.reviewers, member.id] : stage.reviewers.filter(id => id !== member.id);
    };
    choice.append(control, element('span', member.email, 'break-all', true));
    if (!member.permissions.includes('review'))
      choice.append(element('span', '（无审核权限）', 'text-xs text-base-content/70'));
    choices.append(choice);
  }
  const listed = new Set(members.map(member => member.id));
  for (const id of stage.reviewers) if (!listed.has(id)) choices.append(removedReviewer(stage, id, key));
  reviewers.append(choices);
  item.append(fields, reviewers);
  return item;
}

/**
 * 已被移出工作台、仍留在阶段里的审核人：成员列表只含有效成员，不单独列出就取消不了，而服务端拒绝带着他的策略，
 * 该阶段也凑不够批准。列为已勾选、只能取消（取消即从阶段移除），不能再勾回。
 */
function removedReviewer(stage: Stage, id: string, key: string): HTMLElement {
  const choice = element('label', '', 'flex cursor-pointer items-center gap-2 text-sm');
  const control = element('input', '', 'checkbox checkbox-sm');
  control.type = 'checkbox';
  control.checked = true;
  control.dataset['formKey'] = `${key}:${stage.id}:reviewer:${id}`;
  control.onchange = () => {
    stage.reviewers = stage.reviewers.filter(reviewer => reviewer !== id);
    control.disabled = true;
  };
  choice.append(control, element('span', tx('已移出的成员 {v0}', { v0: shortId(id) }), 'break-all', true));
  return choice;
}
