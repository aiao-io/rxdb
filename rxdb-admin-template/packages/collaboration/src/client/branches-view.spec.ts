import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CollaborationError } from '../model.js';
import type { BranchRow } from './branch-list.js';
import type { BranchesSource } from './branch-management.js';
import { mountBranches } from './branches-view.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node', 'SVGElement', 'CSS'] as const)
    vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

const row = (patch: Partial<BranchRow> & Pick<BranchRow, 'id'>): BranchRow => ({
  name: patch.id,
  state: 'local',
  partition: 'mine',
  current: false,
  registered: false,
  unpushed: 0,
  ahead: null,
  behind: null,
  pushedAt: null,
  request: null,
  unsubmitted: false,
  revision: 0,
  ownerId: 'me',
  transferPending: null,
  transferTo: null,
  transferredFrom: null,
  fetched: true,
  actions: [],
  ...patch
});

/** 数据来源的替身：行可换，动作记下调用。 */
function stub(
  given: { mine: BranchRow[]; archived: BranchRow[]; team?: BranchRow[]; teamArchived?: BranchRow[] },
  online = true
) {
  const listeners = new Set<() => void>();
  const calls: string[] = [];
  const full = (value: typeof given) => ({ team: [], teamArchived: [], ...value });
  let current = full(given);
  const source: BranchesSource = {
    rows: () => current,
    subscribe: listener => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    refreshOverview: vi.fn(async () => undefined),
    rename: vi.fn(async (target: BranchRow, name: string) => {
      if (!name.trim()) throw new CollaborationError('invalid', '名称不能为空');
      if (name === '重名') throw new CollaborationError('conflict', '与我已有的分支重名');
      calls.push(`rename:${target.id}:${name}`);
    }),
    archive: vi.fn(async (target: BranchRow) => void calls.push(`archive:${target.id}`)),
    restore: vi.fn(async (target: BranchRow) => void calls.push(`restore:${target.id}`)),
    remove: vi.fn(async (target: BranchRow) => void calls.push(`remove:${target.id}`)),
    switchTo: vi.fn(async (target: BranchRow) => void calls.push(`switch:${target.id}`)),
    changesPath: target => `/history?branch=${target.id}`,
    changes: vi.fn((target: BranchRow) => ({
      id: target.id,
      name: target.name,
      owner: `${target.ownerId}@example.test`,
      members: [],
      user: null,
      schema: () => undefined,
      loadChanges: vi.fn(async () => ({ before: {}, after: {}, changed: 0 })),
      loadVersions: vi.fn(async () => ({ commits: [], nextBefore: null }))
    })),
    requestPath: target => (target.request ? `/changes/${target.request.id}` : null),
    teamReadAt: () => (online ? null : Date.UTC(2026, 11, 6, 2, 0)),
    online: () => online,
    personName: id => (id === 'gone' ? `已离开的成员 ${id}` : `${id}@example.test`),
    recipients: () => [
      { id: 'yi', email: 'yi@example.test', permissions: ['read', 'edit'], generation: 1, active: true }
    ],
    transfer: vi.fn(async (target: BranchRow, toId: string) => void calls.push(`transfer:${target.id}:${toId}`)),
    cancelTransfer: vi.fn(async (target: BranchRow) => void calls.push(`cancel:${target.id}`)),
    answerTransfer: vi.fn(
      async (target: BranchRow, accept: boolean) => void calls.push(`answer:${target.id}:${accept}`)
    )
  };
  const set = (next: typeof given) => {
    current = full(next);
    listeners.forEach(listener => listener());
  };
  return { source, calls, set, listeners };
}

const settle = () => new Promise(resolve => setTimeout(resolve, 0));
const host = () => document.createElement('div') as unknown as HTMLElement;
const rowsOf = (node: HTMLElement, partition: string) => [
  ...node.querySelectorAll<HTMLElement>(`[data-testid="${partition}"] [data-testid="branch-row"]`)
];
const action = (node: HTMLElement, id: string, name: string) =>
  node.querySelector<HTMLButtonElement>(`[data-branch-id="${id}"] [data-testid="branch-row-${name}"]`)!;

describe('团队分支与移交（ADMIN-US-254）', () => {
  it('AC#1：团队分支分区列出同事的行，带所有者与 data-owner-id，只有查看改动；已归档切到全部成员时列出同事的已归档分支', async () => {
    const { source } = stub({
      mine: [],
      archived: [row({ id: 'mine-old', state: 'archived', partition: 'archived', registered: true })],
      team: [
        row({
          id: 'p',
          state: 'pushed',
          partition: 'team',
          registered: true,
          ownerId: 'jia',
          actions: [{ action: 'changes', blocked: null }]
        })
      ],
      teamArchived: [row({ id: 's', state: 'archived', partition: 'team-archived', registered: true, ownerId: 'jia' })]
    });
    const host = document.createElement('div');
    mountBranches(host as unknown as HTMLElement, { source, navigate: vi.fn() });
    const team = host.querySelector('[data-testid="branches-team"]')!;
    const peer = team.querySelector<HTMLElement>('[data-testid="branch-row"]')!;
    expect(peer.dataset['ownerId']).toBe('jia');
    expect(peer.querySelector('[data-testid="branch-row-owner"]')!.textContent).toBe('所有者：jia@example.test');
    expect([...peer.querySelectorAll<HTMLElement>('[data-action]')].map(node => node.dataset['action'])).toEqual([
      'changes'
    ]);
    const archived = () =>
      [...host.querySelectorAll<HTMLElement>('[data-testid="branches-archived"] [data-testid="branch-row"]')].map(
        node => node.dataset['branchId']
      );
    expect(archived()).toEqual(['mine-old']);
    host.querySelector<HTMLElement>('[data-testid="branches-archived-filter"] [data-filter="all"]')!.click();
    expect(archived()).toEqual(['mine-old', 's']);
  });

  it('AC#4：待接收的移交在行上标 data-transfer-pending 并写明待谁接收；移交对话框只列可选的成员、写明接收后的后果，确认后发移交；接收、拒绝与撤回各调一次', async () => {
    const { source, calls } = stub({
      mine: [
        row({
          id: 'out',
          state: 'pushed',
          registered: true,
          transferPending: 'outgoing',
          transferTo: 'yi',
          actions: [{ action: 'transfer-cancel', blocked: null }]
        }),
        row({ id: 'free', state: 'pushed', registered: true, actions: [{ action: 'transfer', blocked: null }] })
      ],
      archived: [],
      team: [
        row({
          id: 'in',
          state: 'pushed',
          partition: 'team',
          registered: true,
          ownerId: 'jia',
          transferPending: 'incoming',
          transferTo: 'me',
          actions: [
            { action: 'transfer-accept', blocked: null },
            { action: 'transfer-decline', blocked: null }
          ]
        })
      ]
    });
    const host = document.createElement('div');
    document.body.append(host);
    mountBranches(host as unknown as HTMLElement, { source, navigate: vi.fn() });
    const rowOf = (id: string) =>
      host.querySelector<HTMLElement>(`[data-testid="branch-row"][data-branch-id="${id}"]`)!;
    expect(rowOf('out').dataset['transferPending']).toBe('outgoing');
    expect(rowOf('out').querySelector('[data-testid="branch-row-transfer-state"]')!.textContent).toBe(
      '待 yi@example.test 接收'
    );
    expect(rowOf('in').querySelector('[data-testid="branch-row-transfer-state"]')!.textContent).toBe('待你接收');
    rowOf('free').querySelector<HTMLElement>('[data-testid="branch-row-transfer"]')!.click();
    const dialog = document.querySelector<HTMLElement>('[data-testid="branch-transfer-dialog"]')!;
    expect(dialog.querySelector('[data-testid="branch-transfer-consequence"]')!.textContent).toContain(
      '接收后你不能审核这条分支的变更请求'
    );
    const options = [...dialog.querySelectorAll('option')].map(option => option.getAttribute('value'));
    expect(options).toEqual(['yi']);
    dialog.querySelector<HTMLElement>('[data-action="transfer"]')!.click();
    rowOf('out').querySelector<HTMLElement>('[data-testid="branch-row-transfer-cancel"]')!.click();
    rowOf('in').querySelector<HTMLElement>('[data-testid="branch-row-transfer-accept"]')!.click();
    rowOf('in').querySelector<HTMLElement>('[data-testid="branch-row-transfer-decline"]')!.click();
    await vi.waitFor(() =>
      expect(calls).toEqual(['transfer:free:yi', 'cancel:out', 'answer:in:true', 'answer:in:false'])
    );
  });

  it('AC#4：我接收移交得到的分支在「我的分支」行上写明移交自谁；此设备还没有它时标未取回', () => {
    const { source } = stub({
      mine: [
        row({ id: 'handed', state: 'pushed', registered: true, transferredFrom: 'jia', fetched: false }),
        row({ id: 'own', state: 'pushed', registered: true })
      ],
      archived: []
    });
    const host = document.createElement('div');
    mountBranches(host as unknown as HTMLElement, { source, navigate: vi.fn() });
    const rowOf = (id: string) =>
      host.querySelector<HTMLElement>(`[data-testid="branch-row"][data-branch-id="${id}"]`)!;
    const from = rowOf('handed').querySelector<HTMLElement>('[data-testid="branch-row-transferred-from"]')!;
    expect(from.textContent).toBe('移交自 jia@example.test');
    expect(from.querySelector('[data-user-content]')!.textContent).toBe('jia@example.test');
    expect(rowOf('handed').querySelector('[data-testid="branch-row-unfetched"]')!.textContent).toBe('未取回');
    expect(rowOf('own').querySelector('[data-testid="branch-row-transferred-from"]')).toBeNull();
    expect(rowOf('own').querySelector('[data-testid="branch-row-unfetched"]')).toBeNull();
  });

  it('AC#3：离线时团队分支写明需要联网才能刷新，读到过的标明读取时间', () => {
    const { source } = stub({ mine: [], archived: [] }, false);
    const host = document.createElement('div');
    mountBranches(host as unknown as HTMLElement, { source, navigate: vi.fn() });
    const note = host.querySelector('[data-testid="branches-team-offline"]')!;
    expect(note.getAttribute('role')).toBe('note');
    expect(note.textContent).toContain('需要联网才能刷新团队分支；下面是');
  });
});

describe('分支页（ADMIN-US-253）', () => {
  it('AC#1：两个分区按给定顺序列出行，每行带标识、状态与当前标记，列出名称、状态词、未推送、领先、落后、最近推送与变更请求；数字的完整说法带单位', () => {
    const { source } = stub({
      mine: [
        row({ id: 'a', name: 'A', unpushed: 3, behind: 1 }),
        row({
          id: 'c',
          name: 'C',
          state: 'in-review',
          registered: true,
          ahead: 1,
          behind: 0,
          request: { id: 'pr-c', title: 'C', status: 'review' }
        }),
        row({
          id: 'b',
          name: 'B',
          state: 'pushed',
          registered: true,
          current: true,
          ahead: 2,
          behind: 1,
          pushedAt: '2026-01-01T00:00:00.000Z'
        })
      ],
      archived: [row({ id: 'h', name: 'H', state: 'archived', partition: 'archived', registered: true, behind: 101 })]
    });
    const node = host();
    mountBranches(node, { source, navigate: () => undefined });
    expect(node.querySelector('[data-testid="branches-page"]')).not.toBeNull();
    const mine = rowsOf(node, 'branches-mine');
    expect(mine.map(item => [item.dataset['branchId'], item.dataset['branchState'], item.dataset['current']])).toEqual([
      ['a', 'local', 'false'],
      ['c', 'in-review', 'false'],
      ['b', 'pushed', 'true']
    ]);
    const [a, c, b] = mine;
    expect(a?.textContent).toContain('仅在此设备');
    expect(a?.querySelector('[data-testid="branch-row-unpushed"]')?.textContent).toContain('未推送 3 条记录');
    expect(a?.querySelector('[data-testid="branch-row-behind"]')?.textContent).toContain('落后 1 个主干版本');
    expect(a?.querySelector('[data-testid="branch-row-ahead"]')).toBeNull();
    expect(a?.querySelector('[data-testid="branch-row-pushed-at"]')).toBeNull();
    expect(b?.querySelector('[data-testid="branch-row-current"]')?.textContent).toBe('当前所在');
    expect(b?.querySelector('[data-testid="branch-row-ahead"]')?.textContent).toContain('领先 2');
    expect(b?.querySelector('[data-testid="branch-row-pushed-at"]')).not.toBeNull();
    expect(c?.querySelector<HTMLElement>('[data-testid="branch-row-request"]')?.dataset['requestId']).toBe('pr-c');
    const [h] = rowsOf(node, 'branches-archived');
    expect(h?.dataset['branchState']).toBe('archived');
    // AC#6：超过 100 显示「100+」，读屏读出「超过 100 个」
    const behind = h?.querySelector('[data-testid="branch-row-behind"]');
    expect(behind?.querySelector('[aria-hidden="true"]')?.textContent).toBe('落后 100+');
    expect(behind?.querySelector('.sr-only')?.textContent).toBe('落后超过 100 个主干版本');
  });

  it('空的分区写明没有分支；未送审的变更请求写在关联的变更请求一列', () => {
    const { source } = stub({
      mine: [row({ id: 'b', state: 'pushed', registered: true, unsubmitted: true })],
      archived: []
    });
    const node = host();
    mountBranches(node, { source, navigate: () => undefined });
    expect(node.querySelector('[data-testid="branches-archived"]')?.textContent).toContain('没有已归档的分支');
    expect(node.querySelector('[data-testid="branch-row-request"]')?.textContent).toBe('变更请求：未送审');
  });

  it('停用的行内动作保留、可聚焦，aria-disabled 并读出原因与出路，点击不执行；可用的动作执行并跟随数据来源重绘', async () => {
    const { source, calls, set } = stub({
      mine: [
        row({
          id: 'a',
          current: true,
          actions: [
            { action: 'rename', blocked: null },
            { action: 'archive', blocked: '这是当前所在的分支：先切到别的分支' }
          ]
        }),
        row({
          id: 'b',
          actions: [
            { action: 'switch', blocked: null },
            { action: 'archive', blocked: null }
          ]
        })
      ],
      archived: [
        row({ id: 'g', state: 'archived', partition: 'archived', actions: [{ action: 'restore', blocked: null }] })
      ]
    });
    const node = host();
    mountBranches(node, { source, navigate: () => undefined });
    const blocked = action(node, 'a', 'archive');
    expect(blocked.getAttribute('aria-disabled')).toBe('true');
    expect(blocked.disabled).toBe(false);
    expect(blocked.getAttribute('aria-description')).toBe('这是当前所在的分支：先切到别的分支');
    blocked.click();
    action(node, 'b', 'switch').click();
    action(node, 'b', 'archive').click();
    action(node, 'g', 'restore').click();
    await settle();
    expect(calls).toEqual(['switch:b', 'archive:b', 'restore:g']);
    set({ mine: [], archived: [] });
    expect(rowsOf(node, 'branches-mine')).toEqual([]);
  });

  it('AC#2：改名对话框——空白与重名在对话框里写明原因、对话框保留；保存后关闭', async () => {
    const { source, calls } = stub({
      mine: [row({ id: 'a', name: 'A', actions: [{ action: 'rename', blocked: null }] })],
      archived: []
    });
    const node = host();
    mountBranches(node, { source, navigate: () => undefined });
    action(node, 'a', 'rename').click();
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="branch-row-dialog"]')!;
    const field = dialog.querySelector('input')!;
    expect(field.value).toBe('A');
    const save = dialog.querySelector<HTMLButtonElement>('[data-action="save"]')!;
    field.value = '   ';
    save.click();
    await settle();
    expect(dialog.textContent).toContain('名称不能为空');
    field.value = '重名';
    save.click();
    await settle();
    expect(dialog.textContent).toContain('与我已有的分支重名');
    expect(dialog.isConnected).toBe(true);
    field.value = '新名';
    save.click();
    await settle();
    expect(calls).toEqual(['rename:a:新名']);
    expect(dialog.isConnected).toBe(false);
  });

  it('改名被服务端拒绝或结果不确定：关掉对话框，交给统一的失败提示', async () => {
    const { source } = stub({
      mine: [row({ id: 'b', registered: true, actions: [{ action: 'rename', blocked: null }] })],
      archived: []
    });
    source.rename = vi.fn(async () => {
      throw new CollaborationError('network', '网络中断');
    });
    const failures: unknown[] = [];
    const node = host();
    mountBranches(node, {
      source,
      navigate: () => undefined,
      perform: async work => {
        await work().catch((error: unknown) => void failures.push(error));
      }
    });
    action(node, 'b', 'rename').click();
    const dialog = document.querySelector<HTMLDialogElement>('[data-testid="branch-row-dialog"]')!;
    dialog.querySelector<HTMLButtonElement>('[data-action="save"]')!.click();
    await settle();
    expect(dialog.isConnected).toBe(false);
    expect(failures).toEqual([expect.objectContaining({ code: 'network' })]);
  });

  it('AC#4、AC#9：删除确认框写明分支名、将丢失的未推送项数、云端版本会保留（只对已登记的）与不能撤销；取消零变化，确认后删除', async () => {
    const { source, calls } = stub({
      mine: [row({ id: 'a', name: 'A', unpushed: 3, actions: [{ action: 'delete', blocked: null }] })],
      archived: [
        row({
          id: 'b',
          name: 'B',
          state: 'archived',
          partition: 'archived',
          registered: true,
          unpushed: 2,
          actions: [{ action: 'delete', blocked: null }]
        })
      ]
    });
    const node = host();
    mountBranches(node, { source, navigate: () => undefined });
    const lines = () =>
      [...document.querySelectorAll('[data-testid="branch-delete-confirm"] [data-testid="branch-delete-line"]')].map(
        line => line.textContent
      );
    action(node, 'a', 'delete').click();
    expect(lines()).toEqual(['删除分支「A」', '将丢失 3 项未推送的修改', '删除后不能撤销']);
    document.querySelector<HTMLButtonElement>('[data-testid="branch-delete-confirm"] [data-action="cancel"]')!.click();
    await settle();
    expect(calls).toEqual([]);
    expect(document.querySelector('[data-testid="branch-delete-confirm"]')).toBeNull();
    action(node, 'b', 'delete').click();
    expect(lines()).toEqual(['删除分支「B」', '将丢失 2 项未推送的修改', '云端已有的版本会保留', '删除后不能撤销']);
    document.querySelector<HTMLButtonElement>('[data-testid="branch-delete-confirm"] [data-action="delete"]')!.click();
    await settle();
    expect(calls).toEqual(['remove:b']);
  });

  it('团队分支的查看改动打开只读面板（ADMIN-US-254 AC#1），不经站内导航；我的分支仍去历史页', async () => {
    const changes = { action: 'changes' as const, blocked: null };
    const { source } = stub({
      mine: [row({ id: 'mine', registered: true, state: 'pushed', actions: [changes] })],
      archived: [],
      team: [row({ id: 'peer', name: '甲的调价', partition: 'team', ownerId: 'jia', actions: [changes] })]
    });
    const visited: string[] = [];
    const node = host();
    document.body.append(node);
    mountBranches(node, { source, navigate: path => void visited.push(path) });
    action(node, 'peer', 'changes').click();
    const panel = await vi.waitFor(() => document.querySelector<HTMLElement>('[data-testid="branch-changes-panel"]')!);
    expect(panel.dataset['branchId']).toBe('peer');
    expect(source.changes).toHaveBeenCalledWith(expect.objectContaining({ id: 'peer' }));
    action(node, 'mine', 'changes').click();
    expect(visited).toEqual(['/history?branch=mine']);
    panel.remove();
  });

  it('查看改动与变更请求经站内导航打开；挂载时读一次概览；卸载后不再跟随', () => {
    const { source, listeners } = stub({
      mine: [
        row({
          id: 'b',
          registered: true,
          state: 'pushed',
          request: { id: 'pr-b', title: 'B', status: 'merged' },
          actions: [{ action: 'changes', blocked: null }]
        })
      ],
      archived: []
    });
    const visited: string[] = [];
    const node = host();
    const dispose = mountBranches(node, { source, navigate: path => void visited.push(path) });
    expect(source.refreshOverview).toHaveBeenCalledTimes(1);
    action(node, 'b', 'changes').click();
    node.querySelector<HTMLButtonElement>('[data-testid="branch-row-request"]')!.click();
    expect(visited).toEqual(['/history?branch=b', '/changes/pr-b']);
    dispose();
    expect(listeners.size).toBe(0);
    expect(node.childElementCount).toBe(0);
  });
});
