// @vitest-environment happy-dom

import '@angular/compiler';

import { RxDBBackupError } from '@aiao/rxdb';
import { I18n } from '@aiao/rxdb-i18n';
import { I18N } from '@aiao/rxdb-i18n-angular';
import { StorageBackendError } from '@aiao/rxdb-plugin-storage';
import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { DesktopBackupError, DesktopBackupManifest } from '../../data/desktop-backup-archive';
import { DESKTOP_MESSAGES_EN } from '../../i18n/messages-en';
import { DESKTOP_MESSAGES_ZH } from '../../i18n/messages-zh';
import { DesktopBackup } from '../../services/desktop-backup';
import { DesktopWindow } from '../../services/desktop-window';
import { WindowManager } from '../../services/window-manager';
import { configureServices } from '../../testing/angular';
import { BackupPanel } from './backup-panel';

const manifest: DesktopBackupManifest = {
  format: 'aiao-desktop-backup',
  formatVersion: 1,
  schema: 2026120101,
  createdAt: '2026-12-03T00:00:00.000Z',
  sourceOrigin: 'https://desktop.example.test',
  entries: []
};

function renderPanel(failure: { readonly inspect?: Error; readonly restore?: Error }, locale = 'en') {
  const inspect = vi.fn<DesktopBackup['inspect']>().mockResolvedValue({ manifest, database: new Blob(), files: [] });
  if (failure.inspect) inspect.mockRejectedValue(failure.inspect);
  const restore = vi.fn<DesktopBackup['restore']>().mockRejectedValue(failure.restore);
  const i18n = new I18n({
    defaultLocale: 'en',
    deviceLocale: locale,
    namespace: 'desktop',
    catalogs: [
      { locale: 'en', namespace: 'desktop', messages: DESKTOP_MESSAGES_EN },
      { locale: 'zh', namespace: 'desktop', messages: DESKTOP_MESSAGES_ZH }
    ]
  });
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: I18N, useValue: i18n },
    { provide: DesktopBackup, useValue: { storageKind: 'tauri', inspect, restore } },
    { provide: DesktopWindow, useValue: { id: 'disk-utility' } },
    { provide: WindowManager, useValue: { closeOthers: async () => true } }
  ]);
  const fixture = TestBed.createComponent(BackupPanel);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const input = root.querySelector<HTMLInputElement>('input[type=file]');
  expect(input).not.toBeNull();
  const confirm = () => root.querySelector<HTMLButtonElement>('[data-restore-confirm] button.pri');
  return { fixture, root, restore, confirm, input: input! };
}

async function chooseArchive(failure: Parameters<typeof renderPanel>[0], locale = 'en') {
  const panel = renderPanel(failure, locale);
  const { fixture, input } = panel;
  const transfer = new DataTransfer();
  transfer.items.add(new File(['workspace'], 'workspace.aiao-backup'));
  input.files = transfer.files;
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await fixture.whenStable();
  fixture.detectChanges();
  return panel;
}

async function attemptRestore(error: Error, locale = 'en') {
  const { fixture, root, restore, confirm } = await chooseArchive({ restore: error }, locale);
  expect(confirm()).not.toBeNull();
  confirm()?.click();
  await fixture.whenStable();
  fixture.detectChanges();
  return { root, restore, confirm };
}

it.each([
  ['en', 'Import Backup'],
  ['zh', '导入备份']
])('通过本地化的导入按钮打开文件选择器 %s', (locale, label) => {
  const { root, input } = renderPanel({}, locale);
  const button = [...root.querySelectorAll<HTMLButtonElement>('button.btn')].find(
    button => button.textContent?.trim() === label
  );
  const openPicker = vi.spyOn(input, 'click');
  expect(button?.getAttribute('tabindex')).toBe('0');
  expect(input.hidden).toBe(true);
  button?.click();
  expect(openPicker).toHaveBeenCalledOnce();
});

it.each([
  new RxDBBackupError('storage_full', 'SQLite rejected "COMMIT;"'),
  new StorageBackendError('disk_full', 'ENOSPC: filesystem write failed')
])('备份导入因磁盘写满失败时提示释放空间并允许重试：$name', async error => {
  const { root, restore, confirm } = await attemptRestore(error);
  expect(restore).toHaveBeenCalledOnce();
  expect(root.querySelector('[role=alert]')?.textContent).toBe('Storage is full. Free up space, then try again.');
  expect(confirm()?.disabled).toBe(false);
});

it.each([
  ['en', 'Cannot write to the installed workspace. Check the application data folder permissions, then try again.'],
  ['zh', '无法写入安装版工作区。请检查应用数据文件夹的权限，然后重试。'],
  ['zh-Hans', '无法写入安装版工作区。请检查应用数据文件夹的权限，然后重试。']
])('按界面语言提示安装版导入写权限恢复：%s', async (locale, message) => {
  const { root, restore, confirm } = await attemptRestore(
    new StorageBackendError('permission_denied', 'Permission denied on the staging directory'),
    locale
  );
  expect(restore).toHaveBeenCalledOnce();
  expect(root.querySelector('[role=alert]')?.textContent).toBe(message);
  expect(confirm()?.disabled).toBe(false);
});

it('保留其他导入失败的原因', async () => {
  const { root, restore, confirm } = await attemptRestore(new Error('Permission denied'));
  expect(restore).toHaveBeenCalledOnce();
  expect(root.querySelector('[role=alert]')?.textContent).toBe('Permission denied');
  expect(confirm()?.disabled).toBe(false);
});

it.each([
  ['en', 'invalid_archive', 'The backup is invalid or damaged. Export a new backup and try again.'],
  ['zh', 'invalid_archive', '备份无效或已损坏。请重新导出备份后再试。'],
  ['en', 'incompatible_version', 'This backup requires a matching version of Aiao Desktop.'],
  ['zh', 'incompatible_version', '请使用与该备份匹配的 Aiao Desktop 版本恢复。'],
  ['zh', 'too_large', '桌面备份限制为 256 MiB。请缩小备份后重试。']
] as const)('按界面语言显示归档校验错误 %s / %s', async (locale, code, message) => {
  const { root, restore, confirm, input } = await chooseArchive(
    { inspect: new DesktopBackupError(code, 'Raw backup validation detail') },
    locale
  );
  expect(root.querySelector('[role=alert]')?.textContent).toBe(message);
  expect(confirm()).toBeNull();
  expect(restore).not.toHaveBeenCalled();
  expect(input.disabled).toBe(false);
});
