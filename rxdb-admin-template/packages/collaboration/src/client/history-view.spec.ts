import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitsOf } from '../commit.testing.js';
import {
  CollaborationError,
  type Audit,
  type ChangeSet,
  type CommitContent,
  type CommitSummary,
  type Records
} from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { spaceFeatureState, type SpaceFeatureKey } from '../space-features.js';
import type { CollaborationController } from './controller.js';
import type { Disclosures } from './disclosure.js';
import type { Perform } from './elements.js';
import { FormDrafts } from './form-drafts.js';
import { historyLocationOf, historyPath, historyView } from './history-view.js';
import { icon } from './icons.js';
import type { VersionFact } from './version-facts.js';

const records = (name: string): Records => ({ c: { entity: 'AssetCategory', fields: { name } } });
const rename = (id: string): ChangeSet => ({
  namespace: 'assets',
  entity: 'AssetCategory',
  entityId: 'c',
  operation: 'update',
  patch: { name: `Name ${id}` },
  inversePatch: { name: 'Before' }
});
/** 共享分支上升级前形状的合并提交：第一父是上一个共享头（第一次合并是根），第二父是被合并的任务头，带合并预览。 */
const commit = (id: string, parent: string): CommitContent => ({
  id,
  parentIds: [parent, `task-${id}`],
  kind: 'merge',
  authorId: 'u1',
  message: `Merge 标题 ${id}`,
  createdAt: '2026-11-18T00:00:00.000Z',
  candidateId: `k-${id}`,
  changes: unitsOf([rename(id)], id),
  records: records(`Name ${id}`)
});
const metadata = ({
  id,
  parentIds,
  kind,
  authorId,
  message,
  createdAt,
  candidateId
}: CommitContent): CommitSummary => ({
  id,
  parentIds,
  kind,
  authorId,
  message,
  createdAt,
  candidateId
});
/** 压缩合并写下的主干版本（ADMIN-US-275）：单父的 normal，带合并预览。 */
const squash = (id: string, parent: string): CommitSummary => ({
  ...metadata(commit(id, parent)),
  parentIds: [parent],
  kind: 'normal'
});
const event = (id: number): Audit => ({
  id: `e${id}`,
  actorId: 'u1',
  action: 'task',
  operationId: `op${id}`,
  at: 1000 * id,
  details: { id: `task-${id}` }
});
let window: Window;
beforeEach(() => {
  window = new Window({ url: 'https://admin.example.test/history' });
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLElement', window.HTMLElement);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('Event', window.Event);
  vi.stubGlobal('sessionStorage', window.sessionStorage);
});
afterEach(() => {
  vi.unstubAllGlobals();
});
const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

function setup(
  options: { permissions?: string[]; earlier?: boolean; commitsEarlier?: boolean; online?: boolean } = {}
) {
  const calls: string[] = [];
  const failures: unknown[] = [];
  const requested: string[] = [];
  const branches: unknown[] = [];
  const store = {
    commits: {} as Record<string, CommitContent>,
    failure: undefined as unknown,
    // 分页接口按从新到旧返回：b 的父提交是 a
    history: { commits: [metadata(commit('b', 'a')), metadata(commit('a', 'root'))], hasEarlier: false } as
      { commits: CommitSummary[]; hasEarlier: boolean } | undefined
  };
  /** 经「查看变更请求」打开的变更请求。 */
  const opened: string[] = [];
  /** 经位置选择器与「查看分支」写进地址的导航。 */
  const navigated: string[] = [];
  /** 历史行的两项、本机主干头与位置选择器的分支（ADMIN-US-258）。 */
  const facts = new Map<string, VersionFact>();
  const local = { head: 'b' as string | null, online: options.online ?? true };
  const listed = [
    { id: 'x', name: '调价', ownerId: 'u1', base: 'a', head: 'x2', originTaskId: null },
    { id: 'p', name: '同事的分支', ownerId: 'u2', base: 'a', head: 'p1', originTaskId: null }
  ];
  if (options.commitsEarlier) store.history!.hasEarlier = true;
  const open = new Set<string>();
  const reveal = vi.fn();
  const controller = {
    user: { id: 'u1', email: 'u1@example.test', verified: true },
    snapshot: {
      auditCount: 6,
      root: 'root',
      members: [
        { id: 'u1', email: 'u1@example.test', permissions: options.permissions ?? ['read', 'edit'] },
        { id: 'u2', email: 'u2@example.test', permissions: ['read', 'edit'] }
      ]
    },
    get online() {
      return local.online;
    },
    localMainHead: () => local.head,
    versionFacts: (commits: CommitSummary[]) =>
      new Map(commits.map(item => [item.id, facts.get(item.id) ?? { records: undefined, origin: undefined }])),
    historyBranches: () => ({ tasks: listed, earlier: false }),
    compareVersions: vi.fn(async (branch: unknown, older: string, newer: string) => {
      calls.push(`compare:${JSON.stringify(branch)}:${older}:${newer}`);
      if (store.failure) throw store.failure;
      return {
        before: { c: { entity: 'AssetCategory', fields: { name: 'Before' } } },
        after: { c: { entity: 'AssetCategory', fields: { name: 'After' } } },
        changed: 1
      };
    }),
    changed: vi.fn(),
    loadedCommitContent: (id: string) => store.commits[id],
    // 入口经功能权限表判定（ADMIN-US-242），读的是授权快照而不是成员列表
    feature: (key: SpaceFeatureKey) =>
      spaceFeatureState(key, { status: 'known', permissions: options.permissions ?? ['read', 'edit'] }),
    commitHistory: (branch: unknown) => {
      branches.push(branch);
      return store.history;
    },
    loadEarlierCommits: vi.fn(async (branch: unknown) => {
      calls.push(`earlier-commits:${JSON.stringify(branch)}`);
    }),
    auditEvents: () => [event(4), event(5), event(6)],
    hasEarlierAudit: () => options.earlier ?? true,
    loadEarlierAudit: vi.fn(async () => {
      calls.push('earlier');
    }),
    commitContent: (id: string) => {
      requested.push(id);
      return store.commits[id];
    },
    schema: () => assetSchema,
    loadCommit: vi.fn(async (id: string) => {
      calls.push(`load:${id}`);
      if (store.failure) throw store.failure;
      return store.commits[id] ?? commit(id, 'root');
    }),
    restoreVersion: vi.fn(async (id: string, title: string, unpushed: number) => {
      calls.push(`restore:${id}:${title}:${unpushed}`);
      if (store.failure) throw store.failure;
      return { name: `恢复到 ${title}`, restored: 1 };
    }),
    changeRequestOf: vi.fn(async (candidateId: string) => {
      calls.push(`trace:${candidateId}`);
      if (store.failure) throw store.failure;
      return `pr-of-${candidateId}`;
    })
  } as unknown as CollaborationController;
  const perform: Perform = async work => {
    try {
      await work();
    } catch (error) {
      failures.push(error);
    }
  };
  const draw = (disclosures: Disclosures = { isOpen: key => open.has(key), reveal }) =>
    historyView(controller, perform, disclosures, {
      openChangeRequest: prId => opened.push(prId),
      navigate: path => navigated.push(path),
      pull: async () => {
        calls.push('pull');
      },
      unpushed: () => 2
    });
  const details = (root: Element, key: string) =>
    [...root.querySelectorAll('details')].find(node => node.dataset['disclosureKey'] === key)!;
  const button = (root: Element, name: string) =>
    [...root.querySelectorAll('button')].find(node => node.textContent === name);
  return {
    controller,
    perform,
    draw,
    details,
    button,
    open,
    reveal,
    requested,
    branches,
    store,
    calls,
    failures,
    opened,
    navigated,
    facts,
    local,
    listed
  };
}

describe('历史与审计视图', () => {
  it('折叠时只显示审计总数与提交摘要：不渲染事件，也不请求或渲染任何提交内容', () => {
    const { draw, details, requested, reveal } = setup();
    const root = draw();
    expect(root.querySelector('h2')?.textContent).toBe('主干历史');
    const audit = details(root, 'audit');
    expect(audit.querySelector('summary')?.textContent).toContain('6 条审计事件');
    expect(audit.querySelector('table')).toBeNull();
    expect(audit.querySelectorAll('button')).toHaveLength(0);
    for (const id of ['a', 'b']) {
      const item = details(root, `shared-commit:${id}`);
      expect(item.dataset['commitId']).toBe(id);
      // 摘要：主干版本写「合并：〈标题〉」、人物标合并人（不显示服务端的英文前缀，ADMIN-US-228 AC#6）、短 ID；父提交是根时显示「空」
      const summary = item.querySelector('summary')?.textContent ?? '';
      expect(summary).toContain(`合并：标题 ${id}`);
      expect(summary).not.toContain('Merge');
      expect(summary).toContain('合并人：u1@example.test');
      expect(item.querySelector('summary [data-user-content]')?.textContent).toBe(`标题 ${id}`);
      expect(item.querySelector('summary code')?.textContent).toBe(id);
      expect(item.querySelector('table')).toBeNull();
      expect(item.querySelector('[data-loading]')).toBeNull();
    }
    expect(requested).toEqual([]);
    expect(root.querySelectorAll('table')).toHaveLength(0);
    expect(reveal).not.toHaveBeenCalled();
  });
  it('展开审计时间线后按时间正序列成表：操作者显示邮箱、动作显示中文名、详情原文可展开；有更早事件时提供「加载更早的审计事件」', async () => {
    const { draw, details, button, open, calls } = setup();
    open.add('audit');
    const audit = details(draw(), 'audit');
    const rows = [...audit.querySelectorAll<HTMLTableRowElement>('tbody tr')];
    expect(rows.map(row => row.dataset['auditId'])).toEqual(['e4', 'e5', 'e6']);
    expect(rows[0].children[1].textContent).toBe('u1@example.test');
    expect(rows[0].children[2].textContent).toBe('新建分支');
    expect(rows[0].querySelector('pre')?.textContent).toContain('"id": "task-4"');
    expect(rows[2].querySelector('pre')?.textContent).toContain('"id": "task-6"');
    const load = button(audit, '加载更早的审计事件')!;
    expect(audit.querySelector('summary')?.nextElementSibling?.firstElementChild).toBe(load);
    load.click();
    await flush();
    expect(calls).toEqual(['earlier']);
  });
  it('没有更早事件时不显示加载按钮', () => {
    const { draw, details, button, open } = setup({ earlier: false });
    open.add('audit');
    expect(button(details(draw(), 'audit'), '加载更早的审计事件')).toBeUndefined();
  });
  it('用户首次展开提交时通知重绘；恢复为展开的提交先显示占位，加载后渲染记录表', () => {
    const { draw, details, open, reveal, requested, store } = setup();
    const item = details(draw(), 'shared-commit:a');
    item.open = true;
    item.dispatchEvent(new Event('toggle'));
    expect(reveal).toHaveBeenCalledTimes(1);
    open.add('shared-commit:a');
    let root = draw();
    expect(details(root, 'shared-commit:a').querySelector('[data-loading]')).not.toBeNull();
    expect(details(root, 'shared-commit:b').querySelector('[data-loading]')).toBeNull();
    expect(requested).toEqual(['a']);
    store.commits['a'] = commit('a', 'root');
    root = draw();
    expect(details(root, 'shared-commit:a').querySelector('[data-loading]')).toBeNull();
    expect(details(root, 'shared-commit:a').querySelector('table')?.textContent).toContain('Name a');
    expect(details(root, 'shared-commit:b').querySelector('table')).toBeNull();
  });
  it('共享历史按共享分支分页读取，新的在上', () => {
    const { draw, branches } = setup();
    const keys = [...draw().querySelectorAll('details')]
      .map(node => node.dataset['disclosureKey'])
      .filter(key => key?.startsWith('shared-commit:'));
    expect(keys).toEqual(['shared-commit:b', 'shared-commit:a']);
    expect(branches).toEqual([{ branch: 'shared' }]);
  });
  it('第一页还没读到时显示占位，不列出任何提交', () => {
    const { draw, store } = setup();
    store.history = undefined;
    const root = draw();
    expect(root.querySelector('[data-loading]')).not.toBeNull();
    expect([...root.querySelectorAll('details')].map(node => node.dataset['disclosureKey'])).toEqual(['audit']);
  });
  it('有更早的提交时在提交列表末尾提供「加载更早的提交」，点击读取下一页；没有时不显示', async () => {
    const { draw, details, button, calls } = setup({ commitsEarlier: true });
    const root = draw();
    const load = button(root, '加载更早的版本')!;
    expect(load).toBeDefined();
    expect(load.parentElement?.previousElementSibling?.lastElementChild?.querySelector('details')).toBe(
      details(root, 'shared-commit:a')
    );
    load.click();
    await flush();
    expect(calls).toEqual(['earlier-commits:{"branch":"shared"}']);
    expect(button(setup().draw(), '加载更早的版本')).toBeUndefined();
  });
  it('展开后列出这个版本的改动（ADMIN-US-255 的差异表）：按实体分组、记录标题与变更类型、字段标签、改前与改后；再展开「查看这个版本的完整数据」才只读列出完整数据（ADMIN-US-258 AC#1）', () => {
    const { draw, details, open, store } = setup();
    open.add('shared-commit:b');
    store.commits['b'] = commit('b', 'a');
    const folded = details(draw(), 'shared-commit:b');
    expect(folded.querySelectorAll('table')).toHaveLength(1);
    expect(folded.querySelector('[data-testid="history-full-data"]')?.textContent).toBe('查看这个版本的完整数据');
    open.add('shared-commit:b:full');
    const expanded = details(draw(), 'shared-commit:b');
    // 完整数据只读：没有输入框与按钮
    expect(expanded.querySelector('details details input, details details textarea')).toBeNull();
    const tables = [...expanded.querySelectorAll('table')];
    expect(tables).toHaveLength(2);
    // 先是这个提交自身的变更（记录显示名称、字段显示清单里的标签），再是这个版本的完整数据
    const rows = [...tables[0].querySelectorAll('tr')].map(tr =>
      [...tr.querySelectorAll('th, td')].map(cell => cell.textContent)
    );
    expect(rows).toEqual([['字段', '改前', '改后'], ['修改Name b技术详情'], ['分类名', 'Before', 'Name b']]);
    expect(tables[1].textContent).toContain('Name b');
  });
  it('没有编辑权限的成员看不到恢复入口，浏览、展开与对比照常（ADMIN-US-242、ADMIN-US-258 AC#8）；有编辑权时恢复入口带功能权限表登记的标识', () => {
    const viewer = setup({ permissions: ['read'] });
    viewer.open.add('shared-commit:a');
    const root = viewer.draw();
    expect(viewer.button(viewer.details(root, 'shared-commit:a'), '恢复到此版本')).toBeUndefined();
    expect(root.querySelector('[data-testid="history-restore"]')).toBeNull();
    expect(root.querySelectorAll('[data-testid="history-select"]')).toHaveLength(2);
    expect(root.querySelector('[data-testid="history-compare"]')).not.toBeNull();
    const editor = setup();
    editor.open.add('shared-commit:a');
    const restore = editor.button(editor.details(editor.draw(), 'shared-commit:a'), '恢复到此版本');
    expect(restore?.dataset['testid']).toBe('history-restore');
  });
  it('压缩合并版本（单父 normal、带合并预览）与升级前的双父合并版本一样写「合并：〈标题〉」、标合并人、用合并图标；不带合并预览的 normal 写说明原文与作者（ADMIN-US-275）', () => {
    const { draw, details, store } = setup();
    const plain: CommitSummary = {
      id: 'x',
      parentIds: ['b'],
      kind: 'normal',
      authorId: 'u1',
      message: '分支上的修改',
      createdAt: '2026-11-18T00:00:00.000Z'
    };
    store.history = { commits: [squash('c', 'b'), metadata(commit('b', 'a')), plain], hasEarlier: false };
    const root = draw();
    const kindIcon = (id: string) => details(root, `shared-commit:${id}`).querySelectorAll('summary svg')[1].innerHTML;
    for (const id of ['c', 'b']) {
      const summary = details(root, `shared-commit:${id}`).querySelector('summary')?.textContent ?? '';
      expect(summary).toContain(`合并：标题 ${id}`);
      expect(summary).not.toContain('Merge');
      expect(summary).toContain('合并人：u1@example.test');
      expect(kindIcon(id)).toBe(icon('git-merge').innerHTML);
    }
    const summary = details(root, 'shared-commit:x').querySelector('summary')?.textContent ?? '';
    expect(summary).toContain('分支上的修改');
    expect(summary).toContain('作者：u1@example.test');
    expect(kindIcon('x')).toBe(icon('git-commit-horizontal').innerHTML);
  });
  it('带合并预览的版本有「查看变更请求」：经合并预览找回变更请求并打开，分支上的版本与作者在那里列出（ADMIN-US-275 AC#2）', async () => {
    const { draw, details, button, calls, opened, failures, store, open } = setup();
    store.history = { commits: [squash('c', 'b'), metadata(commit('b', 'a'))], hasEarlier: false };
    for (const id of ['c', 'b']) {
      open.add(`shared-commit:${id}`);
      button(details(draw(), `shared-commit:${id}`), '查看变更请求')!.click();
      await flush();
    }
    expect(failures).toEqual([]);
    expect(calls).toEqual(['trace:k-c', 'trace:k-b']);
    expect(opened).toEqual(['pr-of-k-c', 'pr-of-k-b']);
    // 没有合并预览的版本（不会出现在主干历史里）没有这个入口
    const { id, parentIds, kind, authorId, message, createdAt } = squash('x', 'c');
    store.history = { commits: [{ id, parentIds, kind, authorId, message, createdAt }], hasEarlier: false };
    open.add('shared-commit:x');
    expect(button(details(draw(), 'shared-commit:x'), '查看变更请求')).toBeUndefined();
  });
  it('找不到变更请求时把原因交给统一的报错路径，不打开任何页面', async () => {
    const failed = setup();
    failed.store.failure = new CollaborationError('not_found', '合并预览不存在');
    failed.open.add('shared-commit:a');
    failed.button(failed.details(failed.draw(), 'shared-commit:a'), '查看变更请求')!.click();
    await flush();
    expect(failed.failures).toEqual([expect.objectContaining({ code: 'not_found', message: '合并预览不存在' })]);
    expect(failed.opened).toEqual([]);
  });
});

describe('与重绘循环的配合', () => {
  /** 与 mountCollaboration 相同的重绘顺序：先记住展开状态与焦点，重建内容，再恢复。 */
  function mounted() {
    const setupValue = setup();
    const host = document.createElement('div');
    document.body.append(host);
    const drafts = new FormDrafts(host);
    host.addEventListener('input', drafts.remember);
    host.addEventListener('change', drafts.remember);
    let renders = 0;
    const render = (): void => {
      renders++;
      drafts.rememberDisclosures();
      const focused = drafts.focusedDisclosure();
      host.replaceChildren(setupValue.draw({ isOpen: key => drafts.isOpen(key), reveal: render }));
      drafts.restore('context');
      if (focused) drafts.focusDisclosure(focused);
    };
    render();
    return { ...setupValue, host, render, renders: () => renders };
  }
  const item = (host: Element, key: string) =>
    [...host.querySelectorAll('details')].find(node => node.dataset['disclosureKey'] === key)!;
  it('展开折叠的提交只重绘一次，保持展开与焦点，并且重绘自己引起的 toggle 事件不会再触发重绘', () => {
    const { host, renders, store, render } = mounted();
    const first = item(host, 'shared-commit:a');
    const summary = first.querySelector('summary')!;
    summary.tabIndex = 0;
    summary.focus();
    first.open = true;
    first.dispatchEvent(new Event('toggle'));
    expect(renders()).toBe(2);
    const second = item(host, 'shared-commit:a');
    expect(second).not.toBe(first);
    expect(second.open).toBe(true);
    expect(second.querySelector('[data-loading]')).not.toBeNull();
    second.dispatchEvent(new Event('toggle'));
    second.dispatchEvent(new Event('toggle'));
    expect(renders()).toBe(2);
    store.commits['a'] = commit('a', 'root');
    render();
    const third = item(host, 'shared-commit:a');
    expect(third.open).toBe(true);
    expect(third.querySelector('table')?.textContent).toContain('Name a');
    third.dispatchEvent(new Event('toggle'));
    expect(renders()).toBe(3);
    expect(item(host, 'shared-commit:b').open).toBe(false);
    expect(item(host, 'shared-commit:b').querySelector('table')).toBeNull();
    host.remove();
  });
  it('按地址定位的那一行在挂载的重绘顺序里也展开：恢复展开状态把它收起之后再打开，之后的重绘按记下的展开状态保持展开（ADMIN-US-258 AC#12）', async () => {
    window.history.replaceState(null, '', '/history?version=a');
    const { host, render, store } = mounted();
    const row = () => item(host, 'shared-commit:a').closest<HTMLElement>('[data-testid="history-row"]')!;
    expect(row().dataset['located']).toBe('true');
    await flush();
    expect(item(host, 'shared-commit:a').open).toBe(true);
    expect(item(host, 'shared-commit:b').open).toBe(false);
    store.commits['a'] = commit('a', 'root');
    render();
    expect(row().dataset['located']).toBe('true');
    expect(item(host, 'shared-commit:a').open).toBe(true);
    expect(item(host, 'shared-commit:a').querySelector('table')?.textContent).toContain('Name a');
    host.remove();
  });
  it('重绘后键盘焦点留在刚展开的 summary 上', () => {
    const { host } = mounted();
    const first = item(host, 'shared-commit:b');
    const summary = first.querySelector('summary')!;
    summary.tabIndex = 0;
    summary.focus();
    expect(document.activeElement).toBe(summary);
    first.open = true;
    first.dispatchEvent(new Event('toggle'));
    const redrawn = item(host, 'shared-commit:b').querySelector('summary');
    expect(redrawn).not.toBe(summary);
    expect(document.activeElement).toBe(redrawn);
    host.remove();
  });
  it('位置选择器的取值只来自地址（ADMIN-US-258 AC#2）：选过一个位置之后点到另一条分支或回到主干，重绘后选择器跟着地址，不按上次选的恢复', () => {
    // 表单草稿按控件类型认输入框、多行文本框与下拉选择
    vi.stubGlobal('HTMLInputElement', window.HTMLInputElement);
    vi.stubGlobal('HTMLTextAreaElement', window.HTMLTextAreaElement);
    vi.stubGlobal('HTMLSelectElement', window.HTMLSelectElement);
    const { host, render, navigated } = mounted();
    const picker = () => host.querySelector<HTMLSelectElement>('[data-testid="history-position"]')!;
    picker().value = 'p';
    picker().dispatchEvent(new Event('change', { bubbles: true }));
    expect(navigated).toEqual(['/history?branch=p']);
    window.history.replaceState(null, '', '/history?branch=p');
    render();
    expect(picker().value).toBe('p');
    // 「查看分支」点到另一条分支：地址换成 x
    window.history.replaceState(null, '', '/history?branch=x');
    render();
    expect(picker().value).toBe('x');
    // 回到主干
    window.history.replaceState(null, '', '/history');
    render();
    expect(picker().value).toBe('');
    host.remove();
  });
});

describe('版本历史、对比与恢复（ADMIN-US-258）', () => {
  const rows = (root: Element) => [...root.querySelectorAll<HTMLElement>('[data-testid="history-row"]')];
  const testid = (root: Element, id: string) => root.querySelector<HTMLElement>(`[data-testid="${id}"]`);
  const pick = (root: Element, id: string) => {
    const box = root.querySelector<HTMLInputElement>(`[data-testid="history-select"][data-version-id="${id}"]`)!;
    box.checked = !box.checked;
    box.dispatchEvent(new Event('change'));
    return box;
  };
  /** 主干 V3、V2、V1（新的在上）：本机主干头是 `local`。 */
  const trunk = (value: ReturnType<typeof setup>, local: string | null) => {
    value.store.history = {
      commits: [squash('v3', 'v2'), squash('v2', 'v1'), squash('v1', 'root')],
      hasEarlier: false
    };
    value.local.head = local;
  };

  it('地址：站点根下的 /history，位置与要定位的版本写在查询参数里', () => {
    expect(historyPath()).toBe('/history');
    expect(historyPath({ branch: 'x' })).toBe('/history?branch=x');
    expect(historyPath({ branch: 'x', version: 'v1' })).toBe('/history?branch=x&version=v1');
    expect(historyLocationOf('?version=v1')).toEqual({ branch: null, version: 'v1' });
    expect(historyLocationOf('')).toEqual({ branch: null, version: null });
  });

  it('每行写明说明、合并人、来自哪条分支、时间与改了几条记录；尚未拉取的行带标记，标识与种类写在行上（AC#1）', () => {
    const value = setup();
    trunk(value, 'v2');
    value.facts.set('v3', {
      records: 2,
      origin: { candidateId: 'k-v3', prId: 'pr-3', title: '调价', taskId: 'x', branch: '乙的调价' }
    });
    value.facts.set('v2', {
      records: 1,
      origin: { candidateId: 'k-v2', prId: 'pr-2', title: '下架', taskId: 'gone', branch: null }
    });
    const root = value.draw();
    expect(root.dataset['testid']).toBe('history-page');
    const [v3, v2, v1] = rows(root);
    expect(rows(root).map(row => [row.dataset['versionId'], row.dataset['pulled'], row.dataset['kind']])).toEqual([
      ['v3', 'false', 'merge'],
      ['v2', 'true', 'merge'],
      ['v1', 'true', 'merge']
    ]);
    const summary = v3.querySelector('summary')!.textContent ?? '';
    expect(summary).toContain('合并：标题 v3');
    expect(summary).toContain('合并人：u1@example.test');
    expect(summary).not.toContain('Merge');
    expect(testid(v3, 'history-origin')?.textContent).toBe('来自分支「乙的调价」');
    expect(testid(v3, 'history-records')?.textContent).toBe('改了 2 条记录');
    expect(testid(v3, 'history-not-pulled')?.textContent).toBe('尚未拉取到此设备');
    // 来源分支读不到时写变更请求的标题；两项还没读到时不写
    expect(testid(v2, 'history-origin')?.textContent).toBe('来自变更请求「下架」');
    expect(testid(v2, 'history-not-pulled')).toBeNull();
    expect(testid(v1, 'history-origin')).toBeNull();
    expect(testid(v1, 'history-records')).toBeNull();
  });

  it('展开后可以点到来源分支的版本列表与变更请求', () => {
    const value = setup();
    trunk(value, 'v3');
    value.facts.set('v3', {
      records: 2,
      origin: { candidateId: 'k-v3', prId: 'pr-3', title: '调价', taskId: 'x', branch: '乙的调价' }
    });
    value.open.add('shared-commit:v3');
    const root = value.draw();
    const origin = testid(root, 'history-origin-branch')!;
    expect(origin.textContent).toBe('查看分支「乙的调价」的版本');
    origin.click();
    expect(value.navigated).toEqual(['/history?branch=x']);
  });

  it('位置选择器列出主干与工作台里全部已登记的分支（我的与同事的），换位置写进地址；分支位置只列它自己的版本，作者标作者，恢复入口停用并写明原因（AC#2）', async () => {
    const value = setup();
    const picker = testid(value.draw(), 'history-position') as HTMLSelectElement;
    expect([...picker.options].map(option => [option.value, option.textContent])).toEqual([
      ['', '主干'],
      ['p', '同事的分支 · u2@example.test'],
      ['x', '调价 · u1@example.test']
    ]);
    picker.value = 'p';
    picker.dispatchEvent(new Event('change'));
    expect(value.navigated).toEqual(['/history?branch=p']);
    window.history.replaceState(null, '', '/history?branch=x');
    const plain = (id: string): CommitSummary => ({
      id,
      parentIds: ['a'],
      kind: 'normal',
      authorId: 'u2',
      message: `分支版本 ${id}`,
      createdAt: '2026-11-18T00:00:00.000Z'
    });
    value.store.history = { commits: [plain('x2'), plain('x1')], hasEarlier: false };
    value.open.add('branch-commit:x:x2');
    const root = value.draw();
    expect(value.branches.at(-1)).toEqual({ taskId: 'x' });
    expect((testid(root, 'history-position') as HTMLSelectElement).value).toBe('x');
    expect(rows(root).map(row => [row.dataset['versionId'], row.dataset['kind']])).toEqual([
      ['x2', 'branch'],
      ['x1', 'branch']
    ]);
    expect(rows(root)[0].querySelector('summary')?.textContent).toContain('作者：u2@example.test');
    const restore = testid(root, 'history-restore')!;
    expect(restore.getAttribute('aria-disabled')).toBe('true');
    expect(restore.dataset['disabledReason']).toBe('branch-version');
    expect(root.querySelector(`#${restore.getAttribute('aria-describedby')!}`)?.textContent).toBe(
      '分支上的版本不能恢复：只能恢复到主干上的版本'
    );
    restore.click();
    await flush();
    expect(value.calls.filter(call => call.startsWith('restore'))).toEqual([]);
  });

  it('对比：同一列表里勾两个，按在列表里的先后定较早与较晚、勾选顺序不影响方向；勾满两个后其余停用，读屏读出已选几个；结果写明较早与较晚的版本，用「较早 / 较晚」表头（AC#3）', async () => {
    const value = setup();
    trunk(value, 'v3');
    let root = value.draw();
    const compare = testid(root, 'history-compare')!;
    expect(compare.getAttribute('aria-disabled')).toBe('true');
    expect(testid(root, 'history-compare-reason')?.textContent).toBe('先选两个版本');
    expect(testid(root, 'history-compare-count')?.getAttribute('aria-live')).toBe('polite');
    // 先勾较晚的 V3，再勾较早的 V1
    pick(root, 'v3');
    expect(testid(root, 'history-compare-count')?.textContent).toBe('已选 1 个版本：选两个版本对比');
    pick(root, 'v1');
    expect(testid(root, 'history-compare-count')?.textContent).toBe('已选 2 个版本：取消一个才能另选');
    const third = root.querySelector('[data-testid="history-select"][data-version-id="v2"]')!;
    expect(third.getAttribute('aria-disabled')).toBe('true');
    expect(testid(root, 'history-compare')?.getAttribute('aria-disabled')).toBeNull();
    testid(root, 'history-compare')!.click();
    await flush();
    expect(value.calls).toEqual(['compare:{"branch":"shared"}:v1:v3']);
    root = value.draw();
    const result = testid(root, 'history-compare-result')!;
    expect(testid(result, 'history-compare-older')?.dataset['versionId']).toBe('v1');
    expect(testid(result, 'history-compare-newer')?.dataset['versionId']).toBe('v3');
    expect(result.querySelector('thead')?.textContent).toBe('字段较早较晚');
    expect(result.textContent).toContain('Before');
    expect(result.textContent).toContain('After');
    // 勾选状态在重绘之后保留
    expect(root.querySelector<HTMLInputElement>('[data-version-id="v1"][data-testid="history-select"]')?.checked).toBe(
      true
    );
  });

  it('对比的净差异超过上限：写明差异超过上限、请选更近的两个版本，不显示部分结果（AC#3）', async () => {
    const value = setup();
    trunk(value, 'v3');
    value.store.failure = new CollaborationError('limit', '两个版本之间的差异超过上限：请选更近的两个版本', {
      limit: 1,
      changed: 2
    });
    const root = value.draw();
    pick(root, 'v1');
    pick(root, 'v2');
    testid(root, 'history-compare')!.click();
    await flush();
    const result = testid(value.draw(), 'history-compare-result')!;
    expect(testid(result, 'history-compare-error')?.textContent).toBe('两个版本之间的差异超过上限：请选更近的两个版本');
    expect(result.querySelector('table')).toBeNull();
  });

  it('恢复入口：本机主干头那一行停用（这就是最新版本）；尚未拉取的行停用并给出拉取入口；更早的已拉取版本可以恢复（AC#5）', async () => {
    const value = setup();
    trunk(value, 'v2');
    for (const id of ['v3', 'v2', 'v1']) value.open.add(`shared-commit:${id}`);
    const root = value.draw();
    const entry = (id: string) =>
      root.querySelector<HTMLElement>(`[data-version-id="${id}"] [data-testid="history-restore"]`)!;
    expect(entry('v3').dataset['disabledReason']).toBe('not-pulled');
    expect(entry('v2').dataset['disabledReason']).toBe('latest');
    expect(root.querySelector(`[data-version-id="v2"] [data-testid="history-restore-reason"]`)?.textContent).toBe(
      '这就是此设备主干的最新版本，没有需要恢复的改动'
    );
    expect(entry('v1').getAttribute('aria-disabled')).toBeNull();
    root.querySelector<HTMLElement>('[data-version-id="v3"] [data-testid="history-pull"]')!.click();
    await flush();
    expect(value.calls).toEqual(['pull']);
  });

  it('确认框写明新分支名、会撤销其后几个版本、不改动主干与当前分支、不自动推送；主干落后时另写落后的版本数并给出先拉取；取消零变化，确认后按这一行的标题恢复（AC#4）', async () => {
    const value = setup();
    value.store.history = {
      commits: [squash('v4', 'v3'), squash('v3', 'v2'), squash('v2', 'v1'), squash('v1', 'root')],
      hasEarlier: false
    };
    value.local.head = 'v3';
    value.open.add('shared-commit:v1');
    const root = value.draw();
    document.body.append(root);
    root.querySelector<HTMLElement>('[data-version-id="v1"] [data-testid="history-restore"]')!.click();
    await flush();
    let dialog = document.querySelector<HTMLDialogElement>('[data-testid="history-restore-confirm"]')!;
    expect(testid(dialog, 'history-restore-name')?.textContent).toBe(
      '会新建一条分支「恢复到 合并：标题 v1」，数据恢复成这个版本时的样子'
    );
    expect(testid(dialog, 'history-restore-undo')?.textContent).toBe('会撤销这个版本之后 2 个版本带来的改动');
    expect(testid(dialog, 'history-restore-keep')?.textContent).toBe('不改动主干与当前分支，历史一行不少');
    expect(testid(dialog, 'history-restore-push')?.textContent).toContain('不会自动推送');
    expect(testid(dialog, 'history-restore-behind')?.textContent).toContain('此设备的主干落后云端 1 个版本');
    testid(dialog, 'history-restore-cancel')!.click();
    await flush();
    expect(document.querySelector('[data-testid="history-restore-confirm"]')).toBeNull();
    expect(value.calls).toEqual([]);
    root.querySelector<HTMLElement>('[data-version-id="v1"] [data-testid="history-restore"]')!.click();
    dialog = document.querySelector<HTMLDialogElement>('[data-testid="history-restore-confirm"]')!;
    testid(dialog, 'history-restore-accept')!.click();
    await flush();
    expect(value.calls).toEqual(['restore:v1:合并：标题 v1:2']);
    expect(value.failures).toEqual([]);
    root.remove();
  });

  it('恢复被拒时把原因交给统一的报错路径（AC#5、AC#6）', async () => {
    const value = setup();
    trunk(value, 'v3');
    value.store.failure = new CollaborationError(
      'restore',
      '这个版本含有本应用不认识的数据：请改选其他版本，或在应用更新后再试'
    );
    value.open.add('shared-commit:v1');
    value.draw().querySelector<HTMLElement>('[data-version-id="v1"] [data-testid="history-restore"]')!.click();
    document.querySelector<HTMLElement>('[data-testid="history-restore-accept"]')!.click();
    await flush();
    expect(value.failures).toEqual([
      expect.objectContaining({ message: '这个版本含有本应用不认识的数据：请改选其他版本，或在应用更新后再试' })
    ]);
  });

  it('离线：已加载的行照常可读并写明离线与读取时间；没读过的改动写明需要联网，加载更早与对比保留、可聚焦并写明需要联网；恢复照常可用（AC#7）', async () => {
    const value = setup({ commitsEarlier: true });
    trunk(value, 'v3');
    value.store.history!.hasEarlier = true;
    value.draw();
    value.local.online = false;
    value.store.commits['v2'] = { ...commit('v2', 'v1'), ...squash('v2', 'v1') };
    for (const id of ['v2', 'v1']) value.open.add(`shared-commit:${id}`);
    const root = value.draw();
    expect(testid(root, 'history-offline')?.textContent).toMatch(/^当前离线：显示的是 .+ 读到的内容/);
    expect(root.querySelector('[data-version-id="v2"] table')).not.toBeNull();
    expect(root.querySelector('[data-version-id="v1"] [data-testid="history-needs-online"]')?.textContent).toBe(
      '需要联网才能读取这个版本的改动'
    );
    expect(value.requested).toEqual([]);
    for (const id of ['history-earlier', 'history-compare']) {
      const node = testid(root, id)!;
      expect(node.getAttribute('aria-disabled'), id).toBe('true');
      expect(node.hasAttribute('disabled'), id).toBe(false);
    }
    pick(root, 'v1');
    pick(root, 'v2');
    expect(testid(root, 'history-compare-reason')?.textContent).toBe('需要联网');
    testid(root, 'history-earlier')!.click();
    await flush();
    expect(value.calls).toEqual([]);
    expect(
      root.querySelector('[data-version-id="v1"] [data-testid="history-restore"]')?.getAttribute('aria-disabled')
    ).toBeNull();
  });

  it('离线且第一页还没读到：写明历史需要联网读取，不用空列表表示没有历史（AC#7）', () => {
    const value = setup({ online: false });
    value.store.history = undefined;
    const root = value.draw();
    expect(testid(root, 'history-unread')?.textContent).toBe('历史需要联网读取：恢复联网后即可查看');
    expect(root.querySelector('[data-loading]')).toBeNull();
  });

  it('按地址里的版本定位：那一行展开并标记，标记在重绘之间保留，强制展开只做一次（「我的修改」页的「在历史页查看」，AC#12）', () => {
    const value = setup();
    trunk(value, 'v3');
    window.history.replaceState(null, '', '/history?version=v2');
    const root = value.draw();
    const row = root.querySelector<HTMLElement>('[data-testid="history-row"][data-version-id="v2"]')!;
    expect(row.dataset['located']).toBe('true');
    expect(row.querySelector('details')?.open).toBe(true);
    const again = value.draw().querySelector<HTMLElement>('[data-located]');
    expect(again?.dataset['versionId']).toBe('v2');
    // 之后的重绘按展开状态生成（这里的替身没有记下展开），不再强制展开
    expect(again?.querySelector('details')?.open).toBe(false);
  });
});
