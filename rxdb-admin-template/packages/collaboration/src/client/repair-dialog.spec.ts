import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { mirrorMoveConfirm, mirrorMoveName } from './repair-dialog.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

const host = (nodes: readonly HTMLElement[]) => {
  const root = document.createElement('div');
  root.append(...nodes);
  return root;
};

describe('轻修复「搬到新分支」的确认（ADMIN-US-236 AC#2）', () => {
  it('新分支的名称是「找回」加按界面语言写的日期与时间', () => {
    document.documentElement.lang = 'zh-CN';
    const at = new Date(2026, 11, 3, 10, 5).getTime();
    const name = mirrorMoveName(at);
    expect(name.startsWith('找回 ')).toBe(true);
    expect(name).toContain('2026');
    expect(name).toContain('10:05');
  });

  it('写明搬几条、搬到哪条新分支、搬完回到原来的位置、全程在此设备上完成；返回与确认搬走各调各的', async () => {
    const cancel = vi.fn(async () => undefined);
    const accept = vi.fn(async () => undefined);
    const root = host(
      mirrorMoveConfirm({ count: 2, name: '找回 2026年12月3日 10:05', unsaved: false, cancel, accept })
    );
    const text = root.querySelector('[data-testid="mirror-move-confirm"]')!.textContent;
    expect(text).toContain('2 条修改');
    expect(text).toContain('「找回 2026年12月3日 10:05」');
    expect(text).toContain('搬完回到原来的位置');
    expect(text).toContain('不需要联网');
    expect(root.querySelector('[data-testid="mirror-move-unsaved"]')).toBeNull();
    root.querySelector<HTMLElement>('[data-testid="mirror-move-cancel"]')!.click();
    await vi.waitFor(() => expect(cancel).toHaveBeenCalledOnce());
    expect(accept).not.toHaveBeenCalled();
    root.querySelector<HTMLElement>('[data-testid="mirror-move-accept"]')!.click();
    await vi.waitFor(() => expect(accept).toHaveBeenCalledOnce());
  });

  it('本页有未保存的输入：确认里写明这些输入将被放弃、不能恢复', () => {
    const noop = async () => undefined;
    const root = host(mirrorMoveConfirm({ count: 1, name: '找回', unsaved: true, cancel: noop, accept: noop }));
    expect(root.querySelector('[data-testid="mirror-move-unsaved"]')!.textContent).toBe(
      '表单里未保存的输入将被放弃，不能恢复'
    );
  });
});
