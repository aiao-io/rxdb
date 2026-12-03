import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { registerUnpushedExporter, unpushedExportButton } from './unpushed-exporter.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

const exportButton = (node: HTMLElement) =>
  node.dataset['testid'] === 'unpushed-export' ?
    node
  : node.querySelector<HTMLElement>('[data-testid="unpushed-export"]')!;

describe('导出修改清单的轻量入口（ADMIN-US-234 AC#1、AC#4）', () => {
  it('内核登记了导出函数：按钮可用，点它调用导出；失败交回可读原因', async () => {
    const exporter = vi.fn(async () => 2);
    const unregister = registerUnpushedExporter(exporter);
    const failed = vi.fn();
    const node = unpushedExportButton(failed);
    expect(exportButton(node).getAttribute('aria-disabled')).toBeNull();
    exportButton(node).click();
    await vi.waitFor(() => expect(exporter).toHaveBeenCalledOnce());
    await vi.waitFor(() => expect((exportButton(node) as HTMLButtonElement).disabled).toBe(false));
    exporter.mockRejectedValueOnce(new Error('读不出分支'));
    exportButton(node).click();
    await vi.waitFor(() => expect(failed).toHaveBeenCalledWith('读不出分支'));
    unregister();
  });

  it('本页没有开着工作台（没有登记）：按钮保留、可聚焦但停用，读出原因；撤销登记只撤自己的', () => {
    const first = registerUnpushedExporter(async () => 1);
    const second = registerUnpushedExporter(async () => 1);
    first();
    expect(exportButton(unpushedExportButton(vi.fn())).getAttribute('aria-disabled')).toBeNull();
    second();
    const node = unpushedExportButton(vi.fn());
    const button = exportButton(node);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(node.querySelector(`[id="${button.getAttribute('aria-describedby')}"]`)?.textContent).toBe(
      '进入工作台后才能导出修改清单'
    );
  });
});
