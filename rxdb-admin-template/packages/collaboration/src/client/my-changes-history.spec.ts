import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitsOf } from '../commit.testing.js';
import { CollaborationError, type ChangeSet, type CommitContent, type CommitSummary, type Records } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { spaceFeatureState, type SpaceFeatureKey } from '../space-features.js';
import type { IncomingVersions } from './my-changes-data.js';
import {
  firstVersion,
  historyDetail,
  historyList,
  historyTabState,
  type HistoryTab,
  type MyChangesHistorySource
} from './my-changes-history.js';
import type { SyncWorkbenchState } from './sync-workbench.js';
import { disposeUiSdkDom, installUiSdkDom } from './ui-sdk-dom.testing.js';

const records = (name: string): Records => ({ c: { entity: 'AssetCategory', fields: { name } } });
const rename = (id: string): ChangeSet => ({
  namespace: 'assets',
  entity: 'AssetCategory',
  entityId: 'c',
  operation: 'update',
  patch: { name: `Name ${id}` },
  inversePatch: { name: 'Before' }
});
/** 主干上的压缩合并版本（ADMIN-US-275）：单父 normal，带合并预览。 */
const merged = (id: string, parent: string): CommitContent => ({
  id,
  parentIds: [parent],
  kind: 'normal',
  authorId: 'u1',
  message: `Merge 标题 ${id}`,
  createdAt: '2026-11-18T00:00:00.000Z',
  candidateId: `k-${id}`,
  changes: unitsOf([rename(id)], id),
  records: records(`Name ${id}`)
});
/** 分支上的版本：不带合并预览，写说明原文与作者。 */
const plain = (id: string, parent: string, message = `分支上的 ${id}`): CommitContent => ({
  ...merged(id, parent),
  message,
  candidateId: undefined
});
const summary = (content: CommitContent): CommitSummary => {
  const { id, parentIds, kind, authorId, message, createdAt, candidateId } = content;
  return { id, parentIds, kind, authorId, message, createdAt, candidateId };
};

let window: Window;
beforeEach(async () => {
  window = new Window({ url: 'https://admin.example.test/my-changes/history' });
  await installUiSdkDom(window);
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLElement', window.HTMLElement);
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('Event', window.Event);
  vi.stubGlobal('KeyboardEvent', window.KeyboardEvent);
});
afterEach(async () => {
  await disposeUiSdkDom();
  vi.unstubAllGlobals();
});
const flush = () => new Promise<void>(resolve => setTimeout(resolve, 0));

interface Options {
  /** 当前分支：缺省停在「主干」位置 */
  branch?: { name: string; remoteHead: string; base: string; registered?: boolean };
  permissions?: string[];
  selected?: string | null;
  incoming?: IncomingVersions | null;
}

/** 一页历史页签：主干三个版本 v3（云端头）、v2（本机主干头）、v1；分支 x 两个版本 x2、x1，起点是 v1。 */
function setup(options: Options = {}) {
  const calls: string[] = [];
  const failures: unknown[] = [];
  const opened: string[] = [];
  const contents: Record<string, CommitContent> = {
    v3: merged('v3', 'v2'),
    v2: merged('v2', 'v1'),
    v1: merged('v1', 'root'),
    x2: plain('x2', 'x1'),
    x1: plain('x1', 'v1')
  };
  const histories: Record<string, { commits: CommitSummary[]; hasEarlier: boolean } | undefined> = {
    shared: { commits: ['v3', 'v2', 'v1'].map(id => summary(contents[id])), hasEarlier: false },
    'task:x': { commits: ['x2', 'x1'].map(id => summary(contents[id])), hasEarlier: false }
  };
  const local = { head: 'v2' as string | null, online: true, failure: undefined as unknown };
  const branch = options.branch;
  const source = {
    task:
      branch ?
        {
          context: { taskId: 'x' },
          name: branch.name,
          nameSource: 'user',
          registered: branch.registered ?? true,
          remoteHead: branch.remoteHead,
          base: branch.base
        }
      : {
          context: { taskId: 'trunk' },
          name: '',
          nameSource: 'unnamed',
          registered: false,
          remoteHead: 'v2',
          base: 'v2'
        },
    snapshot: { head: 'v3', root: 'root', members: [{ id: 'u1', email: 'u1@example.test' }] },
    user: { id: 'u1', email: 'u1@example.test' },
    get online() {
      return local.online;
    },
    commitHistory: (position: { branch: 'shared' } | { taskId: string }) =>
      histories['taskId' in position ? `task:${position.taskId}` : 'shared'],
    versionFacts: (commits: CommitSummary[]) =>
      new Map(commits.map(item => [item.id, { records: 1, origin: { branch: '调价', taskId: 'x', title: '调价' } }])),
    localMainHead: () => local.head,
    commitContent: (id: string) => contents[id],
    loadedCommitContent: (id: string) => contents[id],
    schema: () => assetSchema,
    feature: (key: SpaceFeatureKey) =>
      spaceFeatureState(key, { status: 'known', permissions: options.permissions ?? ['read', 'edit'] }),
    compareVersions: vi.fn(async (position: unknown, older: string, newer: string) => {
      calls.push(`compare:${JSON.stringify(position)}:${older}:${newer}`);
      if (local.failure) throw local.failure;
      return {
        before: { c: { entity: 'AssetCategory', fields: { name: 'Before' } } },
        after: { c: { entity: 'AssetCategory', fields: { name: 'After' } } },
        changed: 1
      };
    }),
    loadEarlierCommits: vi.fn(async (position: unknown) => {
      calls.push(`earlier:${JSON.stringify(position)}`);
    }),
    changeRequestOf: vi.fn(async (candidateId: string) => {
      calls.push(`trace:${candidateId}`);
      if (local.failure) throw local.failure;
      return `pr-of-${candidateId}`;
    }),
    restoreVersion: vi.fn(async (id: string, title: string, unpushed: number) => {
      calls.push(`restore:${id}:${title}:${unpushed}`);
      if (local.failure) throw local.failure;
    })
  };
  const sync = {
    online: true,
    pullable: 1,
    checkedAt: Date.UTC(2026, 11, 2, 8, 0),
    pullDisabledReason: null,
    pull: vi.fn(async () => {
      calls.push('pull');
    })
  };
  const state = historyTabState(options.selected ?? null);
  const host = document.createElement('div');
  document.body.append(host);
  const tab = (): HistoryTab => ({
    source: source as unknown as MyChangesHistorySource,
    state,
    sync: { ...sync, online: local.online } as unknown as SyncWorkbenchState,
    incoming: options.incoming ?? null,
    incomingRead: true,
    id: 'h',
    perform: async work => {
      try {
        await work();
      } catch (error) {
        failures.push(error);
      }
    },
    redraw: () => draw(),
    focus: focusKey => host.querySelector<HTMLElement>(`[data-focus-key="${focusKey}"]`)?.focus(),
    select: id => {
      state.selected = id;
      state.compared = null;
      draw();
    },
    moreIncoming: () => calls.push('more'),
    openChangeRequest: prId => opened.push(prId),
    unpushed: () => 2,
    tail: []
  });
  /** 页面每次重绘里的做法：右栏里的改动清单放进文档之后才量位置、渲染窗口（`my-changes.ts` 的 `renderHistory`）。 */
  let list: { dispose: () => void } | null = null;
  const draw = () => {
    const current = tab();
    list?.dispose();
    const detail = historyDetail(current);
    host.replaceChildren(historyList(current), detail.element);
    list = detail.list;
    detail.list?.connect(state.list.reveal);
    state.list.reveal = null;
    return host;
  };
  const q = (testid: string, root: ParentNode = host) =>
    root.querySelector<HTMLElement>(`[data-testid="${testid}"]`) ?? undefined;
  const all = (testid: string, root: ParentNode = host) => [
    ...root.querySelectorAll<HTMLElement>(`[data-testid="${testid}"]`)
  ];
  const row = (id: string) =>
    all('history-row').find(node => node.dataset['versionId'] === id) ??
    all('my-changes-incoming-row').find(node => node.dataset['versionId'] === id);
  const box = (id: string) =>
    host.querySelector<HTMLInputElement>(`[data-testid="history-select"][data-version-id="${id}"]`)!;
  const pick = (id: string) => {
    const input = box(id);
    input.checked = !input.checked;
    input.dispatchEvent(new window.Event('change') as unknown as Event);
  };
  return {
    source,
    sync,
    state,
    local,
    histories,
    contents,
    calls,
    failures,
    opened,
    draw,
    q,
    all,
    row,
    box,
    pick,
    tab
  };
}

describe('历史页签的列表（照 GitHub Desktop，git log 口径）', () => {
  it('在「主干」位置只有主干一组，从本机主干头往下；每行写「合并：〈标题〉」与合并人，没有英文前缀，标识与种类写在行上', () => {
    const { draw, all, row } = setup();
    draw();
    expect(all('my-changes-history-group').map(group => group.dataset['group'])).toEqual(['main']);
    expect(all('history-row').map(node => node.dataset['versionId'])).toEqual(['v2', 'v1']);
    const text = row('v2')?.textContent ?? '';
    expect(text).toContain('合并：标题 v2');
    expect(text).toContain('合并人：u1@example.test');
    expect(text).not.toContain('Merge');
    expect(row('v2')?.dataset['kind']).toBe('merge');
    expect(row('v2')?.dataset['pulled']).toBe('true');
  });

  it('停在分支上：本分支一组从本机记下的云端头往下，作者标作者；主干一组照样从本机主干头往下', () => {
    const { draw, all } = setup({ branch: { name: '调价', remoteHead: 'x2', base: 'v1' } });
    draw();
    const groups = all('my-changes-history-group');
    expect(groups.map(group => group.dataset['group'])).toEqual(['branch', 'main']);
    const ids = (group: HTMLElement) =>
      [...group.querySelectorAll<HTMLElement>('[data-testid="history-row"]')].map(node => node.dataset['versionId']);
    expect(ids(groups[0])).toEqual(['x2', 'x1']);
    expect(ids(groups[1])).toEqual(['v2', 'v1']);
    expect(groups[0].textContent).toContain('本分支「调价」的版本');
    expect(groups[0].querySelector('[data-testid="history-row"]')?.textContent).toContain('作者：u1@example.test');
  });

  it('分支仅在此设备：本分支一组写明推送后才有云端版本；第一页还没读到时是占位，离线时写明历史需要联网读取', () => {
    const local = setup({ branch: { name: '草', remoteHead: 'v1', base: 'v1', registered: false } });
    local.draw();
    expect(local.q('my-changes-history-local')?.textContent).toBe('这条分支仅在此设备：推送后才有云端版本');
    const pending = setup();
    pending.histories['shared'] = undefined;
    pending.draw();
    expect(pending.q('my-changes-history-group')?.querySelector('[data-loading]')).not.toBeNull();
    pending.local.online = false;
    pending.draw();
    expect(pending.q('history-unread')?.textContent).toBe('历史需要联网读取：恢复联网后即可查看');
  });

  it('有更早的版本时组末尾是「加载更早的版本」，按这一组的位置读下一页；离线时保留、可聚焦并写明需要联网', async () => {
    const value = setup();
    value.histories['shared']!.hasEarlier = true;
    value.draw();
    value.q('history-earlier')!.click();
    await flush();
    expect(value.calls).toEqual(['earlier:{"branch":"shared"}']);
    value.local.online = false;
    value.draw();
    expect(value.q('history-earlier')?.dataset['disabledReason']).toBe('offline');
    expect(value.q('history-offline')?.textContent).toContain('当前离线');
  });

  it('待拉取一组：主干与当前分支分开，行标明尚未拉取；组上写上次检查与数量；读到的少于 ↓N 时写明另有几个更早的版本并可继续载入；拉取入口执行内核的拉取', async () => {
    const value = setup({
      incoming: {
        groups: [
          {
            kind: 'main',
            versions: [
              {
                id: 'v3',
                label: {
                  merged: true,
                  title: '标题 v3',
                  text: '合并：标题 v3',
                  role: '合并人',
                  person: 'u1@example.test'
                },
                authorId: 'u1',
                createdAt: 1
              }
            ],
            range: { head: 'v3', until: 'v2' },
            before: 'v3'
          }
        ]
      }
    });
    value.sync.pullable = 3;
    value.draw();
    const incoming = value.all('my-changes-incoming-row');
    expect(incoming.map(node => [node.dataset['group'], node.dataset['versionId']])).toEqual([['main', 'v3']]);
    expect(value.q('my-changes-incoming-pending')?.textContent).toBe('尚未拉取');
    expect(value.q('my-changes-incoming-count')?.textContent).toBe('3');
    expect(value.q('my-changes-incoming-checked-at')?.textContent).toMatch(/^上次检查：/);
    expect(value.q('my-changes-incoming')?.textContent).toContain('另有 2 个更早的版本');
    value.q('my-changes-load-more')!.click();
    value.q('my-changes-incoming-pull')!.click();
    await flush();
    expect(value.calls).toEqual(['more', 'pull']);
  });

  it('没有待拉取的版本：写「已是最新」', () => {
    const value = setup({ incoming: { groups: [] } });
    value.sync.pullable = 0;
    value.draw();
    expect(value.q('my-changes-up-to-date')?.textContent).toBe('已是最新');
  });

  it('没有选中时第一个版本是默认的；方向键在行之间移动并选中，只有选中的那一行在 Tab 序列里', () => {
    const value = setup();
    expect(firstVersion(value.tab())).toBe('v2');
    value.state.selected = 'v2';
    value.draw();
    const pickOf = (id: string) => value.row(id)!.querySelector<HTMLElement>('button[data-row-key]')!;
    expect(pickOf('v2').tabIndex).toBe(0);
    expect(pickOf('v1').tabIndex).toBe(-1);
    pickOf('v2').dispatchEvent(
      new window.KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }) as unknown as Event
    );
    expect(value.state.selected).toBe('v1');
    expect(value.row('v1')?.dataset['selected']).toBe('true');
  });
});

describe('版本详情', () => {
  it('点一行：右栏是版本头（说明、人物、版本标识、来自哪条分支、改了几条记录）与改动的记录；选中记录的字段改前与改后，未改的字段作上下文', () => {
    const value = setup();
    // 分类多一个没改的字段：详情里作上下文，淡色、两边相同
    value.contents['v1'].records = { c: { entity: 'AssetCategory', fields: { name: 'Name v1', description: '电脑' } } };
    value.draw();
    value.row('v1')!.click();
    const detail = value.q('history-detail')!;
    expect(detail.dataset['versionId']).toBe('v1');
    expect(detail.textContent).toContain('合并：标题 v1');
    expect(detail.querySelector('code')?.title).toBe('v1');
    expect(value.q('history-origin', detail)?.textContent).toBe('来自分支「调价」');
    expect(value.q('history-records', detail)?.textContent).toBe('改了 1 条记录');
    // 改动的记录与字段差异是修改页签同一份组件：清单行、详情里的字段行用同一组标识
    const recordsList = value.all('my-changes-row', detail);
    expect(recordsList.map(node => node.dataset['recordId'])).toEqual(['c']);
    const fields = value.all('my-changes-field', detail);
    const changed = fields.find(node => node.dataset['changed'] === 'true')!;
    expect([...changed.querySelectorAll('td')].map(cell => cell.textContent)).toEqual(['分类名', 'Before', 'Name v1']);
    const context = fields.filter(node => node.dataset['changed'] === 'false');
    expect(context.map(node => node.dataset['field'])).toEqual(['description']);
    expect([...context[0].querySelectorAll('td')].map(cell => cell.textContent)).toEqual(['说明', '电脑', '电脑']);
  });

  /** 一个版本改了两个实体的三条记录：分类 c 改名，资产 a1、a2 新增。 */
  const multiple = (id: string, parent: string): CommitContent => {
    const insert = (entityId: string, name: string): ChangeSet => ({
      namespace: 'assets',
      entity: 'Asset',
      entityId,
      operation: 'insert',
      patch: { name },
      inversePatch: null
    });
    return {
      ...merged(id, parent),
      changes: unitsOf([rename(id), insert('a1', '笔记本'), insert('a2', '显示器')], id),
      records: {
        ...records(`Name ${id}`),
        a1: { entity: 'Asset', fields: { name: '笔记本' } },
        a2: { entity: 'Asset', fields: { name: '显示器' } }
      }
    };
  };

  it('改动的记录按实体分类（树形的文件夹带条数），与修改页签是同一份清单与详情：点文件夹收起、点记录换详情、切到列表平铺并记在本机；换版本从头来', () => {
    window.localStorage.removeItem('rxdb-admin.my-changes.view');
    const value = setup({ selected: 'v1' });
    value.contents['v1'] = multiple('v1', 'root');
    value.draw();
    // 每次重绘换一份新的元素：每步都重新取右栏
    const detail = () => value.q('history-detail')!;
    const rows = () => value.all('my-changes-row', detail());
    const folders = () => value.all('my-changes-folder', detail());
    expect(folders().map(folder => folder.textContent)).toEqual(['AssetCategory（1）', 'Asset（2）']);
    expect(rows().map(row => row.dataset['recordId'])).toEqual(['c', 'a1', 'a2']);
    expect(value.q('my-changes-list', detail())?.getAttribute('role')).toBe('tree');
    // 默认选中第一条，详情是它的字段改前与改后
    expect(rows()[0].getAttribute('aria-selected')).toBe('true');
    expect(value.q('my-changes-record', detail())?.textContent).toContain('Name v1');
    // 点另一条记录：详情换成它，清单里它是选中的
    rows()[2].click();
    expect(rows()[2].getAttribute('aria-selected')).toBe('true');
    expect(value.q('my-changes-record', detail())?.textContent).toContain('显示器');
    // 点文件夹收起它下面的记录，再点展开
    folders()[1].click();
    expect(rows().map(row => row.dataset['recordId'])).toEqual(['c']);
    folders()[1].click();
    expect(rows()).toHaveLength(3);
    // 切到列表：不再有文件夹、每行写实体名，选择记在本机
    value.q('my-changes-view-mode', detail())!.click();
    expect(folders()).toHaveLength(0);
    expect(value.q('my-changes-list', detail())?.getAttribute('role')).toBe('listbox');
    expect(rows().map(row => row.textContent)).toEqual([
      'Name v1AssetCategory修改',
      '笔记本Asset新增',
      '显示器Asset新增'
    ]);
    expect(window.localStorage.getItem('rxdb-admin.my-changes.view')).toBe('list');
    // 换一个版本：选择从头来（第一条），视图仍是列表
    value.contents['v2'] = multiple('v2', 'v1');
    value.tab().select('v2', false);
    expect(rows()[0].getAttribute('aria-selected')).toBe('true');
    expect(value.q('my-changes-view-mode', detail())?.dataset['mode']).toBe('list');
    window.localStorage.removeItem('rxdb-admin.my-changes.view');
  });

  it('改动清单的键盘与修改页签一样：方向键在节点之间走（走到记录就选中它、走到文件夹只移光标），→ ← 展开折叠，重绘后焦点还在那个节点上', () => {
    window.localStorage.removeItem('rxdb-admin.my-changes.view');
    const value = setup({ selected: 'v1' });
    value.contents['v1'] = multiple('v1', 'root');
    value.draw();
    const press = (target: Element, key: string) =>
      target.dispatchEvent(new window.KeyboardEvent('keydown', { key, bubbles: true }) as unknown as Event);
    const detail = () => value.q('history-detail')!;
    const focused = () => document.activeElement?.getAttribute('data-focus-key');
    value.all('my-changes-row', detail())[0].focus();
    press(document.activeElement!, 'ArrowDown');
    expect(focused()).toBe('folder:Asset');
    // 走到文件夹只移光标：选中的仍是第一条
    expect(value.all('my-changes-row', detail())[0].getAttribute('aria-selected')).toBe('true');
    press(document.activeElement!, 'ArrowLeft');
    expect(value.all('my-changes-folder', detail())[1].getAttribute('aria-expanded')).toBe('false');
    press(document.activeElement!, 'ArrowRight');
    press(document.activeElement!, 'ArrowRight');
    expect(focused()).toBe('row:a1');
    expect(
      value
        .all('my-changes-row', detail())
        .find(row => row.dataset['recordId'] === 'a1')
        ?.getAttribute('aria-selected')
    ).toBe('true');
    expect(value.q('my-changes-record', detail())?.textContent).toContain('笔记本');
  });

  it('「查看这个版本的完整数据」换成只读的完整数据，再点回到改动的记录', () => {
    const value = setup({ selected: 'v1' });
    value.draw();
    // 开关与完整数据是修改页签同一份组件（`my-changes-full-data`、`my-changes-full`）
    value.q('my-changes-full-data')!.click();
    expect(value.q('my-changes-full')?.textContent).toContain('Name v1');
    expect(value.q('my-changes-full')?.querySelector('input, textarea')).toBeNull();
    expect(value.q('my-changes-full-data')?.getAttribute('aria-pressed')).toBe('true');
    expect(value.q('my-changes-full-data')?.textContent).toBe('查看改动的记录');
    value.q('my-changes-full-data')!.click();
    expect(value.q('my-changes-full')).toBeUndefined();
    expect(value.q('my-changes-list')).not.toBeUndefined();
  });

  it('合并版本有「查看变更请求」：经合并预览找回变更请求并打开；找不到时把原因交给统一的报错路径，不打开任何页面', async () => {
    const value = setup({ selected: 'v1' });
    value.draw();
    value.q('history-open-request')!.click();
    await flush();
    expect(value.calls).toEqual(['trace:k-v1']);
    expect(value.opened).toEqual(['pr-of-k-v1']);
    const missing = setup({ selected: 'v1' });
    missing.local.failure = new CollaborationError('not-found', '变更请求不存在');
    missing.draw();
    missing.q('history-open-request')!.click();
    await flush();
    expect(missing.opened).toEqual([]);
    expect(missing.failures).toHaveLength(1);
  });

  it('地址指向的版本：选中并标记那一行，滚动过去一次；不在当前分支历史里的版本照样按标识显示详情，写明不在当前分支的历史里', async () => {
    const scrolled = vi.fn();
    window.HTMLElement.prototype.scrollIntoView = scrolled;
    const located = setup({ selected: 'v1' });
    located.draw();
    await flush();
    expect(located.row('v1')?.dataset['located']).toBe('true');
    expect(scrolled).toHaveBeenCalledOnce();
    expect(located.q('history-outside')).toBeUndefined();
    // 之后的重绘（读到数据、同步状态变化）换掉了行元素：标记仍在，不再滚动
    located.draw();
    located.draw();
    await flush();
    expect(located.row('v1')?.dataset['located']).toBe('true');
    expect(scrolled).toHaveBeenCalledOnce();
    // 点别的行只是选中，不是地址指向的版本：标记留在原来那一行
    located.tab().select('v2');
    expect(located.row('v2')?.dataset['selected']).toBe('true');
    expect(located.row('v2')?.dataset['located']).toBeUndefined();
    expect(located.row('v1')?.dataset['located']).toBe('true');
    const outside = setup({ branch: { name: '调价', remoteHead: 'x2', base: 'v1' }, selected: 'v0' });
    outside.contents['v0'] = merged('v0', 'root');
    outside.draw();
    expect(outside.q('history-detail')?.dataset['versionId']).toBe('v0');
    expect(outside.q('history-outside')?.textContent).toBe('这个版本不在当前分支的历史里');
  });

  it('离线且没读过这个版本：写明需要联网才能读取这个版本的改动', () => {
    const value = setup({ selected: 'v1' });
    delete value.contents['v1'];
    value.histories['shared']!.commits.push(summary(merged('v0', 'root')));
    value.local.online = false;
    value.state.selected = 'v0';
    value.draw();
    expect(value.q('history-needs-online')?.textContent).toBe('需要联网才能读取这个版本的改动');
  });
});

describe('对比（ADMIN-US-258 AC#3）', () => {
  it('同一组里勾两个：按在列表里的先后定较早与较晚、勾选顺序不影响方向；勾满两个后其余停用；结果在右栏，写明较早与较晚、用「较早 / 较晚」表头', async () => {
    const value = setup({ branch: { name: '调价', remoteHead: 'x2', base: 'v1' } });
    value.histories['task:x']!.commits.unshift(summary(plain('x3', 'x2')));
    value.contents['x3'] = plain('x3', 'x2');
    value.draw();
    const compare = value.q('history-compare')!;
    expect(compare.getAttribute('aria-disabled')).toBe('true');
    expect(value.q('history-compare-reason')?.textContent).toBe('先选两个版本');
    expect(value.q('history-compare-count')?.getAttribute('aria-live')).toBe('polite');
    value.pick('x1');
    expect(value.q('history-compare-count')?.textContent).toBe('已选 1 个版本：选两个版本对比');
    value.pick('x2');
    expect(value.q('history-compare-count')?.textContent).toBe('已选 2 个版本：取消一个才能另选');
    expect(value.box('x3')).toBeNull();
    value.q('history-compare')!.click();
    await flush();
    expect(value.calls).toEqual(['compare:{"taskId":"x"}:x1:x2']);
    const result = value.q('history-compare-result')!;
    expect(value.q('history-compare-older', result)?.dataset['versionId']).toBe('x1');
    expect(value.q('history-compare-newer', result)?.dataset['versionId']).toBe('x2');
    expect(result.querySelector('thead')?.textContent).toBe('字段较早较晚');
    expect(value.box('x1').checked).toBe(true);
  });

  it('勾另一组的版本换掉之前勾的；第三个停用（保留焦点，读屏读出已选几个）', () => {
    const value = setup({ branch: { name: '调价', remoteHead: 'x2', base: 'v1' } });
    value.draw();
    value.pick('x2');
    value.pick('v1');
    expect(value.state.checked).toEqual(['v1']);
    expect(value.state.checkedGroup).toBe('main');
    const trunk = setup();
    trunk.histories['shared']!.commits.push(summary(merged('v0', 'root')));
    trunk.draw();
    trunk.pick('v2');
    trunk.pick('v1');
    expect(trunk.box('v0').getAttribute('aria-disabled')).toBe('true');
  });

  it('净差异超过上限：写明差异超过上限、请选更近的两个版本，不显示部分结果；离线时对比停用并写明需要联网', async () => {
    const value = setup();
    value.local.failure = new CollaborationError('limit', '两个版本之间的差异超过上限：请选更近的两个版本', {
      limit: 1,
      changed: 2
    });
    value.draw();
    value.pick('v2');
    value.pick('v1');
    value.q('history-compare')!.click();
    await flush();
    const result = value.q('history-compare-result')!;
    expect(value.q('history-compare-error', result)?.textContent).toBe(
      '两个版本之间的差异超过上限：请选更近的两个版本'
    );
    expect(result.querySelector('table')).toBeNull();
    value.local.online = false;
    value.draw();
    expect(value.q('history-compare')?.dataset['disabledReason']).toBe('offline');
  });
});

describe('恢复（ADMIN-US-258 AC#4～AC#6）', () => {
  it('恢复入口：本机主干头停用（这就是最新版本）；尚未拉取的停用并给出拉取入口；分支上的版本停用；更早的已拉取版本可以恢复', async () => {
    const head = setup({ selected: 'v2' });
    head.draw();
    expect(head.q('history-restore')?.dataset['disabledReason']).toBe('latest');
    expect(head.q('history-restore-reason')?.textContent).toBe('这就是此设备主干的最新版本，没有需要恢复的改动');
    const incoming = setup({
      selected: 'v3',
      incoming: {
        groups: [
          {
            kind: 'main',
            versions: [
              {
                id: 'v3',
                label: {
                  merged: true,
                  title: '标题 v3',
                  text: '合并：标题 v3',
                  role: '合并人',
                  person: 'u1@example.test'
                },
                authorId: 'u1',
                createdAt: 1
              }
            ],
            range: { head: 'v3', until: 'v2' },
            before: null
          }
        ]
      }
    });
    incoming.draw();
    expect(incoming.q('history-restore')?.dataset['disabledReason']).toBe('not-pulled');
    expect(incoming.q('history-not-pulled')?.textContent).toBe('尚未拉取到此设备');
    incoming.q('history-pull')!.click();
    await flush();
    expect(incoming.calls).toEqual(['pull']);
    const branch = setup({ branch: { name: '调价', remoteHead: 'x2', base: 'v1' }, selected: 'x1' });
    branch.draw();
    expect(branch.q('history-restore')?.dataset['disabledReason']).toBe('branch-version');
    const older = setup({ selected: 'v1' });
    older.draw();
    expect(older.q('history-restore')?.getAttribute('aria-disabled')).toBeNull();
  });

  it('没有编辑权的成员看不到恢复入口，浏览与对比照常（ADMIN-US-242、AC#8）', () => {
    const viewer = setup({ permissions: ['read'], selected: 'v1' });
    viewer.draw();
    expect(viewer.q('history-restore')).toBeUndefined();
    expect(viewer.all('history-select')).toHaveLength(2);
    expect(viewer.q('history-compare')).not.toBeUndefined();
  });

  it('确认框写明新分支名、会撤销其后几个版本、不改动主干与当前分支、不自动推送；主干落后时另写落后的版本数并给出先拉取；取消零变化，确认后按这个版本的说明恢复', async () => {
    const value = setup({ selected: 'v1' });
    value.draw();
    value.q('history-restore')!.click();
    await flush();
    let dialog = document.querySelector<HTMLElement>('[data-testid="history-restore-confirm"]')!;
    expect(value.q('history-restore-name', dialog)?.textContent).toBe(
      '会新建一条分支「恢复到 合并：标题 v1」，数据恢复成这个版本时的样子'
    );
    expect(value.q('history-restore-undo', dialog)?.textContent).toBe('会撤销这个版本之后 1 个版本带来的改动');
    expect(value.q('history-restore-keep', dialog)?.textContent).toBe('不改动主干与当前分支，历史一行不少');
    expect(value.q('history-restore-push', dialog)?.textContent).toContain('不会自动推送');
    expect(value.q('history-restore-behind', dialog)?.textContent).toContain('此设备的主干落后云端 1 个版本');
    value.q('history-restore-cancel', dialog)!.click();
    await flush();
    expect(document.querySelector('[data-testid="history-restore-confirm"]')).toBeNull();
    expect(value.calls).toEqual([]);
    value.q('history-restore')!.click();
    dialog = document.querySelector<HTMLElement>('[data-testid="history-restore-confirm"]')!;
    value.q('history-restore-accept', dialog)!.click();
    await flush();
    expect(value.calls).toEqual(['restore:v1:合并：标题 v1:2']);
    expect(value.failures).toEqual([]);
  });

  it('恢复被拒时把原因交给统一的报错路径', async () => {
    const value = setup({ selected: 'v1' });
    value.local.failure = new CollaborationError(
      'restore',
      '这个版本含有本应用不认识的数据：请改选其他版本，或在应用更新后再试'
    );
    value.draw();
    value.q('history-restore')!.click();
    document.querySelector<HTMLElement>('[data-testid="history-restore-accept"]')!.click();
    await flush();
    expect(value.failures).toHaveLength(1);
  });
});
