import { featureCatalog } from './feature-catalog';

export const TARGETS_EN = {
  'targets.title': 'Remote targets',
  'targets.name': 'Target name',
  'targets.system': 'Operating system',
  'targets.address': 'Gateway address',
  'targets.coding': 'Coding',
  'targets.terminal': 'Terminal',
  'targets.overlay': 'Workspace changes',
  'targets.capabilities': 'Authorized capabilities',
  'targets.consent': 'I authorize this target and the selected capabilities',
  'targets.register': 'Register target',
  'targets.disconnected': 'Disconnected',
  'targets.empty': 'No registered targets',
  'targets.invalid': 'Enter a name, a system and at least one authorized capability.',
  'targets.addressError': 'Enter a secure gateway origin without credentials, a path or a query.',
  'targets.duplicate': 'This gateway address is already registered.',
  'targets.saveError': 'Could not save the target. Try again.'
};
export const TARGETS_ZH = {
  'targets.title': '远程目标',
  'targets.name': '目标名称',
  'targets.system': '操作系统',
  'targets.address': '网关地址',
  'targets.coding': '编码',
  'targets.terminal': '终端',
  'targets.overlay': '工作区变更',
  'targets.capabilities': '授权能力',
  'targets.consent': '我授权此目标和所选能力',
  'targets.register': '登记目标',
  'targets.disconnected': '未连接',
  'targets.empty': '尚未登记目标',
  'targets.invalid': '请输入名称和系统，并至少授权一项能力。',
  'targets.addressError': '请输入安全的网关来源地址，请去掉凭据、路径和查询参数。',
  'targets.duplicate': '此网关地址已经登记。',
  'targets.saveError': '保存目标失败，请重试。'
} satisfies Record<keyof typeof TARGETS_EN, string>;
export const useTargetCatalog = featureCatalog(TARGETS_EN, TARGETS_ZH);
