import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { branchBehind, branchContext, branchDiverged } from './branch-context.js';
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
    expect(local.textContent).toContain('推送后工作台有查看权的成员可以看到');
    expect(branchContext(branch('pushed', 2))!.textContent).toContain('未推送 2 项，只存在于此设备');
    expect(branchContext(branch('pushed'))!.textContent).not.toContain('未推送');
    expect(branchContext(branch('in-review'))!.textContent).toContain('再次推送会更新变更请求');
    expect(branchContext(branch('merged'))!.textContent).toContain('此分支已合并，不能再推送');
  });
});

describe('落后主干的常驻提示（ADMIN-US-230 AC#3、AC#4）', () => {
  it('主干位置与不落后时不出现', () => {
    expect(branchBehind(null, vi.fn())).toBeNull();
    expect(branchBehind({ ...branch('trunk'), behind: 2 }, vi.fn())).toBeNull();
    expect(branchBehind(branch('local', 3), vi.fn())).toBeNull();
  });

  it('写明还有几个主干版本未并入（与芯片一致）和下一步，给出「查看主干」', () => {
    const viewMain = vi.fn();
    const node = branchBehind({ ...branch('pushed', 1), behind: 2 }, viewMain)!;
    expect(node.dataset).toMatchObject({ testid: 'branch-behind', behind: '2' });
    expect(node.getAttribute('role')).toBe('status');
    expect(node.textContent).toContain('正在显示旧主干加你的修改，还有 2 个主干版本未并入');
    expect(node.textContent).toContain(
      '可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择'
    );
    node.querySelector<HTMLButtonElement>('[data-testid="branch-behind-view-main"]')!.click();
    expect(viewMain).toHaveBeenCalledOnce();
  });

  it('已合并的分支不写「继续修改并推送」', () => {
    const node = branchBehind({ ...branch('merged', 1), behind: 1 }, vi.fn())!;
    expect(node.textContent).not.toContain('可以继续修改并推送');
    expect(node.textContent).toContain('这条分支已合并');
  });
});

describe('分叉说明（ADMIN-US-230 AC#5、AC#10）', () => {
  const item = {
    id: 'diverged:task-1',
    kind: 'diverged' as const,
    branchId: 'task-1',
    createdAt: 1,
    reason: '这条分支在另一台设备上推送了 {v0} 个版本，本机也有 {v1} 项云端没有的修改',
    values: { v0: 1, v1: 2 },
    ways: ['fork']
  };

  it('当前分支有分叉条目时写明两边各有什么与出路；别的分支的条目不显示', () => {
    expect(branchDiverged([item], 'task-2')).toBeNull();
    expect(branchDiverged([], 'task-1')).toBeNull();
    const node = branchDiverged([item], 'task-1')!;
    expect(node.dataset['testid']).toBe('branch-diverged');
    const card = node.querySelector<HTMLElement>('[data-testid="attention-item"]')!;
    expect(card.dataset['kind']).toBe('diverged');
    expect(card.textContent).toContain('这条分支在另一台设备上推送了 1 个版本，本机也有 2 项云端没有的修改');
    expect(card.textContent).toContain('另存为新分支…');
  });
});
