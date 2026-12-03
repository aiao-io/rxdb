import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { unitsOf } from '../commit.testing.js';
import type { CommitContent, CommitSummary } from '../model.js';
import { assetSchema } from '../schema.testing.js';
import { myChangesHistory, type MyChangesHistorySource } from './my-changes-history.js';

/** 分支上的一个版本：把分类 c 的名称改成 `名称 〈id〉`。 */
const content = (id: string, parent: string): CommitContent => ({
  id,
  parentIds: [parent],
  kind: 'normal',
  authorId: 'u1',
  message: `版本 ${id}`,
  createdAt: '2026-11-18T00:00:00.000Z',
  changes: unitsOf(
    [
      {
        namespace: 'assets',
        entity: 'AssetCategory',
        entityId: 'c',
        operation: 'update',
        patch: { name: `名称 ${id}` },
        inversePatch: { name: '之前' }
      }
    ],
    id
  ),
  records: { c: { entity: 'AssetCategory', fields: { name: `名称 ${id}` } } }
});
const summary = ({ id, parentIds, kind, authorId, message, createdAt }: CommitContent): CommitSummary => ({
  id,
  parentIds,
  kind,
  authorId,
  message,
  createdAt
});

let window: Window;
beforeEach(() => {
  window = new Window({ url: 'https://admin.example.test/my-changes?tab=history' });
  vi.stubGlobal('window', window);
  vi.stubGlobal('HTMLElement', window.HTMLElement);
  vi.stubGlobal('document', window.document);
  vi.stubGlobal('Event', window.Event);
});
afterEach(() => {
  vi.unstubAllGlobals();
});

/** 当前分支「调价」此设备上有 b2、b1 两个版本，主干上有 m1。 */
function setup() {
  const commits: Record<string, CommitContent> = {
    b2: content('b2', 'b1'),
    b1: content('b1', 'm1'),
    m1: content('m1', 'root')
  };
  const source = {
    task: {
      context: { taskId: 'task-1' },
      remoteHead: 'b2',
      name: '调价',
      nameSource: 'user',
      registered: true
    },
    snapshot: { members: [{ id: 'u1', email: 'u1@example.test' }] },
    user: { id: 'u1', email: 'u1@example.test', verified: true },
    online: true,
    commitHistory: (branch: { taskId: string } | { branch: 'shared' }) => ({
      commits: 'taskId' in branch ? [summary(commits['b2']!), summary(commits['b1']!)] : [summary(commits['m1']!)],
      hasEarlier: false
    }),
    versionFacts: (list: readonly CommitSummary[]) =>
      new Map(list.map(commit => [commit.id, { records: 1, origin: undefined }])),
    localMainHead: () => 'm1',
    commitContent: (id: string) => commits[id],
    loadedCommitContent: (id: string) => commits[id],
    schema: () => assetSchema
  } as unknown as MyChangesHistorySource;
  const host = document.createElement('div');
  const navigate = vi.fn();
  const draw = (): void => void host.replaceChildren(myChangesHistory(source, { navigate, redraw: draw }));
  draw();
  const details = (id: string) =>
    host.querySelector<HTMLDetailsElement>(`[data-testid="history-row"][data-version-id="${id}"] > details`)!;
  return { host, draw, details, navigate };
}

describe('「我的修改」页历史页签的本分支与主干两组（ADMIN-US-258 AC#12）', () => {
  it('首次展开一行：浏览器在两个 toggle 监听之间就跑微任务里的重绘，重绘出的那一行仍展开、列出逐字段改动与「在历史页查看」', () => {
    const { details, navigate } = setup();
    const first = details('b2');
    expect(first.open).toBe(false);
    // 浏览器派发的 toggle 在每个监听返回后都做一次微任务检查点：首次展开要的重绘在行自己的监听里排进微任务，先于后面的监听就跑完。
    // 这里让微任务就地执行来复现这个次序（happy-dom 改 open 时同步派发 toggle）
    vi.stubGlobal('queueMicrotask', (callback: () => void) => callback());
    first.open = true;
    const again = details('b2');
    expect(again).not.toBe(first);
    expect(again.open).toBe(true);
    expect(again.querySelector('[data-testid="diff-table"]')).not.toBeNull();
    expect(again.querySelectorAll('input, textarea, select')).toHaveLength(0);
    again.querySelector<HTMLButtonElement>('[data-testid="my-changes-history-open"]')!.click();
    expect(navigate).toHaveBeenLastCalledWith('/history?branch=task-1&version=b2');
    // 别的行不受影响
    expect(details('b1').open).toBe(false);
  });

  it('收起之后重绘仍是收起的', () => {
    const { details, draw } = setup();
    vi.stubGlobal('queueMicrotask', (callback: () => void) => callback());
    details('b2').open = true;
    const opened = details('b2');
    expect(opened.open).toBe(true);
    opened.open = false;
    draw();
    expect(details('b2').open).toBe(false);
  });
});
