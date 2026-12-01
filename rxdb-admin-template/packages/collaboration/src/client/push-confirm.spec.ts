import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { assetSchema } from '../schema.testing.js';
import { foldPending, type PendingUnit } from './pending-rows.js';
import { confirmPush, pushConfirmPageSize, pushSummary } from './push-confirm.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
  vi.stubGlobal('window', window);
  window.HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
});
afterEach(() => vi.unstubAllGlobals());

const unit = (
  entity: string,
  entityId: string,
  operation: PendingUnit['operation'],
  patch: object | null,
  inverse: object | null
): PendingUnit => ({
  namespace: 'public',
  entity,
  entityId,
  operation,
  patch: patch as Record<string, unknown> | null,
  inversePatch: inverse as Record<string, unknown> | null
});
const rows = foldPending([
  unit('Asset', 'a1', 'insert', { name: '笔记本' }, null),
  unit('Asset', 'a2', 'update', { purchasePrice: 2 }, { purchasePrice: 1 }),
  unit('AssetCategory', 'c1', 'delete', null, { name: '旧分类' })
]);
const q = (testid: string) => document.querySelector<HTMLElement>(`[data-testid="${testid}"]`);

describe('推送确认条（ADMIN-US-229 AC#1、AC#10）', () => {
  it('按实体分组列出每条记录，写明操作；展开是字段的改前 → 改后；说明预填自动摘要', async () => {
    const result = confirmPush({ rows, branchName: '调整报价', schema: undefined });
    const dialog = q('push-confirm')!;
    expect(dialog.textContent).toContain('推送到分支「调整报价」');
    expect(dialog.textContent).toContain('有查看权的成员都能看到');
    const items = [...document.querySelectorAll<HTMLElement>('[data-testid="push-confirm-row"]')];
    expect(items.map(item => [item.dataset['entity'], item.dataset['recordId'], item.dataset['operation']])).toEqual([
      ['Asset', 'a1', 'insert'],
      ['Asset', 'a2', 'update'],
      ['AssetCategory', 'c1', 'delete']
    ]);
    expect(items[1].textContent).toContain('purchasePrice：1 → 2');
    expect((q('push-confirm-message') as HTMLTextAreaElement).value).toBe(pushSummary(rows));
    expect(pushSummary(rows)).toBe('Asset：新增 1、修改 1；AssetCategory：删除 1');
    q('push-confirm-cancel')!.click();
    await expect(result).resolves.toBeNull();
    expect(q('push-confirm')).toBeNull();
  });

  it('确认时交回说明；清空说明落回自动摘要', async () => {
    const edited = confirmPush({ rows, branchName: 'b', schema: undefined });
    (q('push-confirm-message') as HTMLTextAreaElement).value = '调整报价';
    q('push-confirm-submit')!.click();
    await expect(edited).resolves.toEqual({ message: '调整报价' });
    const emptied = confirmPush({ rows, branchName: 'b', schema: undefined });
    (q('push-confirm-message') as HTMLTextAreaElement).value = '  ';
    q('push-confirm-submit')!.click();
    await expect(emptied).resolves.toEqual({ message: pushSummary(rows) });
  });

  it('打开后焦点在标题上；Esc 等同取消；关闭后焦点回到打开它的按钮', async () => {
    const opener = document.createElement('button');
    document.body.append(opener);
    opener.focus();
    const result = confirmPush({ rows, branchName: 'b', schema: undefined });
    expect(document.activeElement?.tagName).toBe('H2');
    q('push-confirm')!.dispatchEvent(new window.Event('cancel') as unknown as Event);
    await expect(result).resolves.toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('单组超过 100 行先渲染 100 行，「显示更多」再追加', async () => {
    const many = foldPending(
      Array.from({ length: pushConfirmPageSize + 5 }, (_, index) =>
        unit('Asset', `a${String(index).padStart(3, '0')}`, 'insert', { name: `n${index}` }, null)
      )
    );
    const result = confirmPush({ rows: many, branchName: 'b', schema: undefined });
    const count = () => document.querySelectorAll('[data-testid="push-confirm-row"]').length;
    expect(count()).toBe(pushConfirmPageSize);
    [...document.querySelectorAll('button')].find(node => node.textContent === '显示更多')!.click();
    expect(count()).toBe(pushConfirmPageSize + 5);
    q('push-confirm-cancel')!.click();
    await result;
  });

  it('只剩上次没传完的版本时说明只读；过期的上传写一行确认，确认即按原请求推送', async () => {
    const result = confirmPush({ rows, branchName: '调整报价', schema: undefined, messageLocked: true, expired: true });
    const message = q('push-confirm-message') as HTMLTextAreaElement;
    expect(message.readOnly).toBe(true);
    expect(q('push-confirm-expired')?.textContent).toContain('超过自动重试期限');
    q('push-confirm-submit')!.click();
    await expect(result).resolves.toEqual({ message: pushSummary(rows) });
  });

  it('字段差异不列系统字段（更新时间等）；只有系统字段变了的记录写明没有字段差异', async () => {
    const touched = foldPending([
      unit(
        'AssetCategory',
        'c2',
        'update',
        { name: '新', updatedAt: '2026-12-02' },
        { name: '旧', updatedAt: '2026-12-01' }
      ),
      unit('AssetCategory', 'c3', 'update', { updatedAt: '2026-12-02' }, { updatedAt: '2026-12-01' })
    ]);
    const result = confirmPush({ rows: touched, branchName: '调整报价', schema: assetSchema });
    const [named, onlySystem] = [...document.querySelectorAll<HTMLElement>('[data-testid="push-confirm-row"]')];
    expect(named.textContent).toContain('：旧 → 新');
    expect(named.textContent).not.toContain('更新时间');
    expect(onlySystem.textContent).toContain('没有字段差异');
    q('push-confirm-cancel')!.click();
    await expect(result).resolves.toBeNull();
  });
});
