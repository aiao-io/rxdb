import { describe, expect, it, vi } from 'vitest';

import type { MenuEntry } from '../../services/menu';
import type { RemoteTarget } from '../../services/remote-targets';
import { environmentMenu, environmentName, environmentTitle } from './coding-environment-menu';

const targets: readonly RemoteTarget[] = [
  { id: 'r1', name: 'Remote 1', system: 'macOS', address: 'https://remote.example', capabilities: ['coding'] },
  { id: 'r2', name: 'Remote 2', system: 'Linux', address: 'https://other.example', capabilities: ['coding'] }
];

const base = {
  targets,
  currentId: null as string | null,
  canSwitch: true,
  localLabel: 'apps.coding.localEnvironment',
  newEnvironmentLabel: 'apps.coding.newEnvironment',
  onChosen: vi.fn<(id: string | null) => void>(),
  onNewEnvironment: vi.fn()
};

const idOf = (entry: MenuEntry): string | '-' => (typeof entry === 'object' && 'id' in entry ? entry.id : '-');
const item = (entries: readonly MenuEntry[], id: string) =>
  entries.find(
    (entry): entry is Extract<MenuEntry, { id: string }> =>
      typeof entry === 'object' && 'id' in entry && entry.id === id
  );

describe('environmentMenu 环境菜单条目', () => {
  it('本机项打勾在最前，远程项跟在分隔线后，最下面是新建环境', () => {
    const entries = environmentMenu(base);
    expect(entries.map(idOf)).toEqual(['local', '-', 'target:r1', 'target:r2', '-', 'new-environment']);
    expect(item(entries, 'local')?.label).toBe('apps.coding.localEnvironment');
    expect(item(entries, 'local')?.checked).toBe(true);
    expect(item(entries, 'target:r1')?.label).toBe('Remote 1');
    expect(item(entries, 'target:r1')?.checked).toBe(false);
    expect(item(entries, 'new-environment')?.label).toBe('apps.coding.newEnvironment');
  });

  it('当前是远程目标时勾选移到该目标', () => {
    const entries = environmentMenu({ ...base, currentId: 'r1' });
    expect(item(entries, 'local')?.checked).toBe(false);
    expect(item(entries, 'target:r1')?.checked).toBe(true);
  });

  it('没有远程目标时省略远程分隔线', () => {
    const entries = environmentMenu({ ...base, targets: [] });
    expect(entries.map(idOf)).toEqual(['local', '-', 'new-environment']);
  });

  it('canSwitch 为 false 时全部条目禁用', () => {
    const entries = environmentMenu({ ...base, canSwitch: false });
    for (const entry of entries) {
      if (typeof entry === 'object' && 'id' in entry) expect(entry.disabled).toBe(true);
    }
  });

  it('执行本地项回发 null，执行远程项回发目标 id', () => {
    const onChosen = vi.fn<(id: string | null) => void>();
    const entries = environmentMenu({ ...base, onChosen });
    item(entries, 'local')?.run?.();
    expect(onChosen).toHaveBeenCalledWith(null);
    item(entries, 'target:r2')?.run?.();
    expect(onChosen).toHaveBeenCalledWith('r2');
  });

  it('执行新建环境项回发新建请求', () => {
    const onNewEnvironment = vi.fn();
    const entries = environmentMenu({ ...base, onNewEnvironment });
    item(entries, 'new-environment')?.run?.();
    expect(onNewEnvironment).toHaveBeenCalledTimes(1);
  });
});

describe('environmentName 环境行显示名', () => {
  it('未连接远程时是本机名，连接远程时是目标名', () => {
    expect(environmentName(targets, null, 'apps.coding.localEnvironment')).toBe('apps.coding.localEnvironment');
    expect(environmentName(targets, 'r1', 'apps.coding.localEnvironment')).toBe('Remote 1');
  });
});

describe('environmentTitle 环境行悬停标题', () => {
  it('远程目标显示名称 · 系统 · 地址，本机没有', () => {
    expect(environmentTitle(targets, null)).toBeNull();
    expect(environmentTitle(targets, 'r1')).toBe('Remote 1 · macOS · https://remote.example');
  });
});
