import { describe, expect, it, vi } from 'vitest';

import { FinderClipboard, pasteEach } from './finder-clipboard';

describe('FinderClipboard', () => {
  it('保存复制或剪切的文件引用，并复制路径快照', () => {
    const clipboard = new FinderClipboard();
    const path = ['Users', 'stevejobs', 'Desktop', 'note.txt'];

    clipboard.set('copy', [{ name: 'note.txt', path }]);
    path.push('changed');

    expect(clipboard.snapshot()).toEqual({
      mode: 'copy',
      entries: [{ name: 'note.txt', path: ['Users', 'stevejobs', 'Desktop', 'note.txt'] }]
    });
  });

  it('空引用和 clear 都清空剪贴板', () => {
    const clipboard = new FinderClipboard();
    clipboard.set('cut', [{ name: 'note.txt', path: ['Users', 'stevejobs', 'Desktop', 'note.txt'] }]);
    clipboard.clear();
    expect(clipboard.snapshot()).toBeNull();
    clipboard.set('copy', []);
    expect(clipboard.snapshot()).toBeNull();
  });
});

describe('pasteEach 逐条粘贴', () => {
  const desktop = ['Users', 'stevejobs', 'Desktop'];
  const entry = (name: string) => ({ name, path: [...desktop, name] });

  it('一条失败不拦后面的条目，分开记成功落点与失败条目', async () => {
    const missing = new Error('ENOENT');
    const transfer = vi.fn(async (item: { name: string }) => {
      if (item.name === 'y.txt') throw missing;
      return ['Users', 'stevejobs', 'Downloads', item.name];
    });
    const outcome = await pasteEach([entry('x.txt'), entry('y.txt'), entry('z.txt')], transfer);
    expect(transfer).toHaveBeenCalledTimes(3);
    expect(outcome.pasted).toEqual([
      ['Users', 'stevejobs', 'Downloads', 'x.txt'],
      ['Users', 'stevejobs', 'Downloads', 'z.txt']
    ]);
    expect(outcome.failed).toEqual([{ entry: entry('y.txt'), error: missing }]);
  });

  it('按顺序一条一条做，上一条完成才开始下一条', async () => {
    const order: string[] = [];
    const gate = Promise.withResolvers<void>();
    const transfer = vi.fn(async (item: { name: string }) => {
      order.push(`start ${item.name}`);
      if (item.name === 'x.txt') await gate.promise;
      order.push(`end ${item.name}`);
      return [item.name];
    });
    const running = pasteEach([entry('x.txt'), entry('y.txt')], transfer);
    await Promise.resolve();
    expect(order).toEqual(['start x.txt']);
    gate.resolve();
    await running;
    expect(order).toEqual(['start x.txt', 'end x.txt', 'start y.txt', 'end y.txt']);
  });
});
