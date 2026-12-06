import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { branchBehind, branchContext } from './branch-context.js';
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

describe('分支菜单里的上下文条（ADMIN-US-249；D-28 从实体页上方移入分支菜单）', () => {
  it('主干位置与没有位置时不出现', () => {
    expect(branchContext(null)).toBeNull();
    expect(branchContext(branch('trunk'))).toBeNull();
  });

  it('按状态写明修改去哪、何时对别人可见、是否只存在于此设备（AC#2）；在菜单里是普通文字，不另起读屏的状态区', () => {
    const local = branchContext(branch('local', 1))!;
    expect(local.getAttribute('role')).toBeNull();
    expect(local.dataset['testid']).toBe('branch-context');
    expect(local.dataset['branchState']).toBe('local');
    expect(local.textContent).toContain('修改保存在此设备');
    expect(local.textContent).toContain('推送后工作台有查看权的成员可以看到');
    expect(branchContext(branch('pushed', 2))!.textContent).toContain('未推送 2 项，只存在于此设备');
    expect(branchContext(branch('pushed'))!.textContent).not.toContain('未推送');
    expect(branchContext(branch('in-review'))!.textContent).toContain('再次推送会更新变更请求');
    expect(branchContext(branch('merged'))!.textContent).toContain('此分支已合并，不能再推送；拉取后回到主干');
    expect(branchContext(branch('merged', 1))!.textContent).toContain('未推送的修改在拉取时搬到一条新分支');
  });
});

describe('「未推送 n 项，只存在于此设备」（ADMIN-US-234 AC#3）', () => {
  it('未推送记录数大于 0 时上下文条带上这一句（unpushed-device-only，带项数），写明其他设备与成员看不到；推送完归零即不出现', () => {
    for (const state of ['local', 'pushed', 'in-review'] as const) {
      const notice = branchContext(branch(state, 2))!.querySelector<HTMLElement>(
        '[data-testid="unpushed-device-only"]'
      )!;
      expect(notice.dataset['unpushed']).toBe('2');
      expect(notice.textContent).toBe('未推送 2 项，只存在于此设备，其他设备与成员看不到');
    }
    expect(branchContext(branch('pushed'))!.querySelector('[data-testid="unpushed-device-only"]')).toBeNull();
    expect(branchContext(branch('pushed', 1))!.textContent).toContain('已推送的版本成员可见');
  });
});

describe('分支菜单里的落后说明（ADMIN-US-230 AC#3、AC#4；D-28 从实体页上方移入分支菜单）', () => {
  it('主干位置与不落后时不出现', () => {
    expect(branchBehind(null)).toBeNull();
    expect(branchBehind({ ...branch('trunk'), behind: 2 })).toBeNull();
    expect(branchBehind(branch('local', 3))).toBeNull();
  });

  it('写明还有几个主干版本未并入（与芯片一致）和下一步；回到主干用菜单里紧挨着的「主干」一项，说明本身没有按钮', () => {
    const node = branchBehind({ ...branch('pushed', 1), behind: 2 })!;
    expect(node.dataset).toMatchObject({ testid: 'branch-behind', behind: '2' });
    expect(node.getAttribute('role')).toBeNull();
    expect(node.querySelector('button')).toBeNull();
    expect(node.textContent).toContain('正在显示旧主干加你的修改，还有 2 个主干版本未并入');
    expect(node.textContent).toContain(
      '可以继续修改并推送；合并时这些主干版本一并并入，同一字段的冲突在合并预览里选择'
    );
  });

  it('没有编辑权（被改为只读成员，ADMIN-US-233 AC#11）：写明修改原样留在这条分支、恢复编辑权后可以推送，不写「继续修改并推送」', () => {
    const node = branchBehind({ ...branch('local', 2), behind: 1 }, false)!;
    expect(node.dataset['behind']).toBe('1');
    expect(node.textContent).toContain('正在显示旧主干加你的修改，还有 1 个主干版本未并入');
    expect(node.textContent).not.toContain('可以继续修改并推送');
    expect(node.textContent).toContain('你现在没有编辑权：这些修改原样留在这条分支上，恢复编辑权后可以推送');
  });

  it('已合并的分支不写「继续修改并推送」', () => {
    const node = branchBehind({ ...branch('merged', 1), behind: 1 })!;
    expect(node.textContent).not.toContain('可以继续修改并推送');
    expect(node.textContent).toContain('这条分支已合并');
    expect(node.textContent).not.toContain('可看最新主干');
  });

  it('另外两条路（AC#3）：「更新分支」入口在时写明可以先用它并进来；一律写明选「主干」看最新主干；没有编辑权时不提更新分支', () => {
    const update = { disabledReason: null };
    const withUpdate = branchBehind({ ...branch('local', 3), behind: 1, update })!;
    expect(withUpdate.textContent).toContain(
      '也可以用本菜单里的「更新分支」先把这些主干版本并进来；选「主干」可看最新主干'
    );
    const plain = branchBehind({ ...branch('pushed', 1), behind: 2 })!;
    expect(plain.textContent).toContain('在本菜单里选「主干」可看最新主干');
    expect(plain.textContent).not.toContain('更新分支');
    const readonly = branchBehind({ ...branch('local', 3), behind: 1, update }, false)!;
    expect(readonly.textContent).toContain('在本菜单里选「主干」可看最新主干');
    expect(readonly.textContent).not.toContain('更新分支');
  });
});
