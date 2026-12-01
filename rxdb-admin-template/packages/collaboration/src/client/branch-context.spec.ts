import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { branchContext } from './branch-context.js';
import type { SyncBranch } from './sync-workbench.js';

beforeEach(() => {
  const window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

const branch = (state: SyncBranch['state'], unpushed = 0): SyncBranch => ({
  id: 'b',
  name: '调价',
  state,
  unpushed,
  behind: 0
});

describe('上下文条（ADMIN-US-249）', () => {
  it('主干位置与没有位置时不出现', () => {
    expect(branchContext(null)).toBeNull();
    expect(branchContext(branch('trunk'))).toBeNull();
  });

  it('按状态写明修改去哪、何时对别人可见、是否只存在于此设备；读屏可读出（AC#2）', () => {
    const local = branchContext(branch('local', 1))!;
    expect(local.getAttribute('role')).toBe('status');
    expect(local.dataset['testid']).toBe('branch-context');
    expect(local.dataset['branchState']).toBe('local');
    expect(local.textContent).toContain('修改保存在此设备');
    expect(local.textContent).toContain('推送后本空间有查看权的成员可以看到');
    expect(branchContext(branch('pushed', 2))!.textContent).toContain('未推送 2 项，只存在于此设备');
    expect(branchContext(branch('pushed'))!.textContent).not.toContain('未推送');
    expect(branchContext(branch('in-review'))!.textContent).toContain('再次推送会更新变更请求');
    expect(branchContext(branch('merged'))!.textContent).toContain('此分支已合并，不能再推送');
  });
});
