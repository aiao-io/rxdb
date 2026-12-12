import type { MenuEntry } from '../../services/menu';
import type { RemoteTarget } from '../../services/remote-targets';

export interface EnvironmentMenuInputs {
  readonly targets: readonly RemoteTarget[];
  readonly currentId: string | null;
  readonly canSwitch: boolean;
  readonly localLabel: string;
  readonly newEnvironmentLabel: string;
  readonly onChosen: (id: string | null) => void;
  readonly onNewEnvironment: () => void;
}

/** 环境菜单（对齐真实 Claude 桌面端）：本机项、登记的远程项、分隔线与最下面的「新建环境」。 */
export function environmentMenu(inputs: EnvironmentMenuInputs): readonly MenuEntry[] {
  const { targets, currentId, canSwitch, localLabel, newEnvironmentLabel, onChosen, onNewEnvironment } = inputs;
  const local: MenuEntry = {
    id: 'local',
    label: localLabel,
    icon: 'g-desktop',
    disabled: !canSwitch,
    checked: currentId === null,
    run: () => onChosen(null)
  };
  const remotes: MenuEntry[] = targets.map(target => ({
    id: `target:${target.id}`,
    label: target.name,
    icon: 'g-desktop',
    disabled: !canSwitch,
    checked: currentId === target.id,
    run: () => onChosen(target.id)
  }));
  const create: MenuEntry = {
    id: 'new-environment',
    label: newEnvironmentLabel,
    icon: 'g-plus',
    disabled: !canSwitch,
    run: onNewEnvironment
  };
  return [local, ...(remotes.length ? (['-', ...remotes] as MenuEntry[]) : []), '-', create];
}

/** 环境行显示名：远程目标名，本机是「这台电脑」。 */
export function environmentName(
  targets: readonly RemoteTarget[],
  currentId: string | null,
  localLabel: string
): string {
  return targets.find(target => target.id === currentId)?.name ?? localLabel;
}

/** 环境行悬停标题：远程目标显示「名称 · 系统 · 地址」，本机没有。 */
export function environmentTitle(targets: readonly RemoteTarget[], currentId: string | null): string | null {
  const current = targets.find(target => target.id === currentId);
  return current ? `${current.name} · ${current.system} · ${current.address}` : null;
}
