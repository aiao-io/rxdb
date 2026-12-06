import { Window } from 'happy-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { registerUnpushedExporter } from './unpushed-exporter.js';
import { workbenchBackupPage } from './workbench-backup.js';

let window: Window;
beforeEach(() => {
  window = new Window();
  for (const name of ['document', 'HTMLElement', 'Node'] as const) vi.stubGlobal(name, window[name]);
});
afterEach(() => vi.unstubAllGlobals());

const byTestid = (root: HTMLElement, testid: string) => root.querySelector<HTMLElement>(`[data-testid="${testid}"]`);

describe('工作台的备份页（ADMIN-US-268）', () => {
  it('写明三件事：云端只保存已推送的版本、清单给人看不能再导入、文件没有加密（AC#1）', () => {
    const page = workbenchBackupPage({ openDeviceData: undefined, failed: vi.fn() });
    expect(page.dataset['testid']).toBe('workbench-backup');
    const note = byTestid(page, 'backup-cloud-note')!.textContent;
    expect(note).toContain('云端只保存已推送的版本，不能替代未推送的修改');
    expect(note).toContain('不能再导入');
    expect(note).toContain('只能凭它人工补回');
    expect(note).toContain('清单没有加密');
  });

  it('导出入口是 ADMIN-US-234 的那一个：内核登记了导出函数时点它导出，失败交回原因（AC#1）', async () => {
    const exporter = vi.fn(async () => 2);
    const undo = registerUnpushedExporter(exporter);
    const failed = vi.fn();
    const page = workbenchBackupPage({ openDeviceData: undefined, failed });
    byTestid(page, 'unpushed-export')!.click();
    await vi.waitFor(() => expect(exporter).toHaveBeenCalledOnce());
    // 这一次导出结束（按钮恢复可用）之后才能再导出
    await vi.waitFor(() => expect((byTestid(page, 'unpushed-export') as HTMLButtonElement).disabled).toBe(false));
    undo();
    const failing = registerUnpushedExporter(async () => {
      throw new Error('导出失败');
    });
    byTestid(workbenchBackupPage({ openDeviceData: undefined, failed }), 'unpushed-export')!.click();
    await vi.waitFor(() => expect(failed).toHaveBeenCalledWith('导出失败'));
    failing();
  });

  it('怎样从云端重建：四步，写明只取回已推送的内容；指向「此设备上的数据」，页面本身没有移除按钮（AC#1、AC#3）', () => {
    const open = vi.fn();
    const page = workbenchBackupPage({ openDeviceData: open, failed: vi.fn() });
    const guide = byTestid(page, 'backup-rebuild-guide')!;
    expect(guide.querySelectorAll('li')).toHaveLength(4);
    expect(guide.textContent).toContain('只取回已推送的内容');
    expect(guide.textContent).toContain('只能凭导出的清单人工补回');
    byTestid(page, 'backup-open-device-data')!.click();
    expect(open).toHaveBeenCalledOnce();
    expect(byTestid(page, 'device-data-remove')).toBeNull();
    expect(
      byTestid(workbenchBackupPage({ openDeviceData: undefined, failed: vi.fn() }), 'backup-open-device-data')
    ).toBeNull();
  });

  it('没有从备份文件恢复的入口：没有恢复按钮、文件选择、恢复结果与清理区，也没有「从备份恢复」的文案（AC#2）', () => {
    const page = workbenchBackupPage({ openDeviceData: vi.fn(), failed: vi.fn() });
    for (const testid of ['device-data-restore', 'restore-input', 'restore-result', 'restore-cleanup', 'backup-start'])
      expect(byTestid(page, testid), testid).toBeNull();
    expect(page.querySelector('input[type="file"]')).toBeNull();
    expect(page.textContent).not.toContain('从备份恢复');
  });
});
