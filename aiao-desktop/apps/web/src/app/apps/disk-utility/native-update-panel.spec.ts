// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { expect, it, vi } from 'vitest';

import { NATIVE_EXIT_HOST } from '../../services/native-exit';
import { NATIVE_UPDATE_HOST, type NativeUpdateHost } from '../../services/native-update';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { configureServices } from '../../testing/angular';
import { NativeUpdatePanel } from './native-update-panel';

const source = 'https://download.example.test/desktop/latest.json';
const installer = 'https://download.example.test/desktop/Aiao-Desktop-0.2.0.dmg';

function render(check: NativeUpdateHost['check'], save: NativeUpdateHost['save']) {
  const quit = vi.fn(async () => undefined);
  const close = vi.fn();
  configureServices([
    { provide: DOCUMENT, useValue: document },
    { provide: WindowManager, useValue: { focusFront: vi.fn() } },
    { provide: NATIVE_UPDATE_HOST, useValue: { check, save } satisfies NativeUpdateHost },
    { provide: NATIVE_EXIT_HOST, useValue: { request: quit } },
    { provide: PopoverService, useValue: { close } },
    { provide: Toast, useValue: { show: vi.fn() } }
  ]);
  const fixture = TestBed.createComponent(NativeUpdatePanel);
  fixture.detectChanges();
  return { fixture, root: fixture.nativeElement as HTMLElement, quit, close };
}

function press(root: HTMLElement, label: string) {
  const button = Array.from(root.querySelectorAll('button')).find(item => item.textContent?.trim() === label);
  expect(button, label).toBeDefined();
  button?.click();
}

it('显示当前和目标版本，只有签名校验并保存后才能请求普通退出', async () => {
  const save = vi
    .fn<NativeUpdateHost['save']>()
    .mockResolvedValueOnce(null)
    .mockResolvedValueOnce({
      path: '/Downloads/Aiao-Desktop-0.2.0.DMG',
      sha256: 'e'.repeat(64)
    });
  const { fixture, root, quit, close } = render(
    async () => ({
      currentVersion: '0.1.0',
      source,
      status: { state: 'available', id: 4, version: '0.2.0', installer }
    }),
    save
  );
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.textContent).toContain('0.1.0');
  expect(root.textContent).toContain('0.2.0');
  expect(root.textContent).toContain(source);
  expect(root.textContent).toContain(installer);
  expect(root.textContent).not.toContain('Signature verified');
  press(root, 'Download and verify…');
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.textContent).not.toContain('Signature verified');
  expect(root.querySelector('[role=status]')?.textContent).not.toContain('do not replace the old app');
  expect(quit).not.toHaveBeenCalled();
  press(root, 'Download and verify…');
  await fixture.whenStable();
  fixture.detectChanges();
  expect(save).toHaveBeenNthCalledWith(2, 4);
  expect(root.textContent).toContain('Signature verified');
  expect(root.textContent).toContain('e'.repeat(64));
  const status = root.querySelector('[role=status]')?.textContent;
  expect(status).toContain('Back up your workspace before updating');
  expect(status).toContain('do not replace the old app');
  expect(status).toContain('Keep the old app until the new one can open your workspace');
  press(root, 'Save work and quit');
  await fixture.whenStable();
  fixture.detectChanges();
  expect(quit).toHaveBeenCalledWith('quit');
  expect(close).toHaveBeenCalledBefore(quit);
});

it('Windows 安装器不显示 Mac 的暂存复制说明，也不自动退出', async () => {
  const windowsInstaller = 'https://download.example.test/desktop/Aiao-Desktop-0.2.0.exe';
  const { fixture, root, quit } = render(
    async () => ({
      currentVersion: '0.1.0',
      source,
      status: { state: 'available', id: 6, version: '0.2.0', installer: windowsInstaller }
    }),
    async () => ({ path: 'C:\\Downloads\\Aiao-Desktop-0.2.0.exe', sha256: 'e'.repeat(64) })
  );
  await fixture.whenStable();
  fixture.detectChanges();
  press(root, 'Download and verify…');
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelector('[role=status]')?.textContent).toContain('Signature verified');
  expect(root.querySelector('[role=status]')?.textContent).not.toContain('do not replace the old app');
  expect(quit).not.toHaveBeenCalled();
});

it('签名校验失败时显示错误，可重试并且不会要求退出', async () => {
  const save = vi.fn<NativeUpdateHost['save']>().mockRejectedValue(new Error('signature mismatch'));
  const { fixture, root, quit } = render(
    async () => ({
      currentVersion: '0.1.0',
      source,
      status: { state: 'available', id: 5, version: '0.2.0', installer }
    }),
    save
  );
  await fixture.whenStable();
  fixture.detectChanges();
  press(root, 'Download and verify…');
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.querySelector('[role=alert]')?.textContent).toContain('signature mismatch');
  expect(root.querySelector('[role=status]')?.textContent).not.toContain('do not replace the old app');
  expect(root.textContent).not.toContain('Save work and quit');
  expect(quit).not.toHaveBeenCalled();
});

it('候选包未配置发布源时仍展示当前版本', async () => {
  const { fixture, root } = render(
    async () => ({ currentVersion: '0.1.0', source: null, status: { state: 'unconfigured' } }),
    vi.fn()
  );
  await fixture.whenStable();
  fixture.detectChanges();
  expect(root.textContent).toContain('0.1.0');
  expect(root.textContent).toContain('This build has no update source.');
  expect(root.textContent).not.toContain('Download and verify…');
});
