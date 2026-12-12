// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, Input, ViewChild, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { Preferences } from '../../data/preferences';
import { AppInstallationFlow } from '../../services/app-installation-flow';
import { AppLauncher } from '../../services/app-launcher';
import { ApplicationRegistry } from '../../services/application-registry';
import type { DesktopAppId } from '../../services/desktop-apps';
import { DockDragController } from '../../services/dock-drag';
import { DockLayoutStore } from '../../services/dock-layout';
import { Overlays } from '../../services/overlays';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { configureServices } from '../../testing/angular';
import { Launchpad } from './launchpad';

/*
 * 这里的 vitest 是纯 JIT，没有 Angular CLI 给信号输入与信号查询补 `isSignal` 装饰器的编译期转换；
 * 照那个转换的做法补上，模板才能绑定焦点陷阱与图标的输入，启动台的 `viewChild` 才查得到元素。
 */
for (const name of ['appFocusTrap', 'trapInitialFocus']) {
  Input({ isSignal: true } as unknown as Input)(FocusTrap.prototype, name);
}
Input({ isSignal: true, required: true } as unknown as Input)(Icon.prototype, 'appIcon');
for (const [field, ref] of [
  ['queryInput', 'query'],
  ['gridBox', 'grid'],
  ['deleteCancelBtn', 'delCancel'],
  ['deleteOkBtn', 'delOk']
] as const) {
  ViewChild(ref, { isSignal: true } as unknown as { static: boolean })(Launchpad.prototype, field);
}

/** 与 `OverlayLayer` 同样的挂法：启动台是模态浮层，焦点陷阱自己不管初始焦点。 */
@Component({
  imports: [Launchpad, FocusTrap],
  template: `
    <button id="dock" type="button">Launchpad</button>
    @if (overlays.launchpad() !== 'closed') {
      <app-launchpad [appFocusTrap]="overlays.launchpad() === 'open'" [trapInitialFocus]="false" />
    }
  `
})
class OverlayHost {
  readonly overlays = inject(Overlays);
}

const id = (value: string) => value as DesktopAppId;
const APPS = {
  notes: { name: 'Notes', icon: 'app-notes' },
  mail: { name: 'Mail', icon: 'app-mail' },
  maps: { name: 'Maps', icon: 'app-maps' },
  music: { name: 'Music', icon: 'app-music' }
};
const ORDER_KEY = 'launchpad:order';
const FOLDERS_KEY = 'launchpad:folders';

interface Options {
  /** 偏好里存的顺序与文件夹。 */
  readonly stored?: Readonly<Record<string, unknown>>;
  /** 写哪几行偏好会失败。 */
  readonly failing?: readonly string[];
}

const keydown = (target: Element, key: string) =>
  target.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));

/** 冒泡到文档的 Esc（桌面的 Esc 分发在 `document:keydown` 上）。 */
const documentEscapes = vi.fn();
const documentKeys = (event: KeyboardEvent) => {
  if (event.key === 'Escape') documentEscapes();
};
afterEach(() => {
  document.removeEventListener('keydown', documentKeys);
  documentEscapes.mockClear();
});

async function setup({ stored = {}, failing = [] }: Options = {}) {
  const rows: Record<string, unknown> = {
    [ORDER_KEY]: ['folder:Work', 'maps', 'music'],
    [FOLDERS_KEY]: { Work: ['notes', 'mail'] },
    ...stored
  };
  const preferences = {
    ready: Promise.resolve(),
    external$: new Subject<readonly string[]>(),
    get: (key: string, guard: (value: unknown) => boolean) => (guard(rows[key]) ? rows[key] : undefined),
    set: vi.fn((key: string) => (failing.includes(key) ? Promise.reject(new Error('quota')) : Promise.resolve()))
  };
  const flow = { request: vi.fn(), confirm: vi.fn(async () => undefined), error: signal('') };
  const toast = { show: vi.fn() };
  configureServices([
    Overlays,
    { provide: DOCUMENT, useValue: document },
    { provide: WindowManager, useValue: { focusFront: vi.fn() } },
    { provide: PopoverService, useValue: { close: vi.fn(), contextMenu: vi.fn(), openMenu: vi.fn() } },
    { provide: AppLauncher, useValue: { activate: vi.fn() } },
    { provide: DockLayoutStore, useValue: { menuEntry: vi.fn() } },
    { provide: DockDragController, useValue: { state: signal(null), beginFromLaunchpad: vi.fn() } },
    { provide: Preferences, useValue: preferences },
    { provide: Toast, useValue: toast },
    { provide: AppInstallationFlow, useValue: flow },
    {
      provide: ApplicationRegistry,
      useValue: { apps: signal(APPS), launchOrder: signal(Object.keys(APPS)) }
    }
  ]);
  /* 卸载流程是组件级提供者：撤掉它，改由测试模块提供替身。 */
  TestBed.overrideComponent(Launchpad, { set: { imports: [Icon], providers: [] } });
  const fixture = TestBed.createComponent(OverlayHost);
  const overlays = TestBed.inject(Overlays);
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    await fixture.whenStable();
    await Promise.resolve();
  };
  root.querySelector<HTMLElement>('#dock')!.focus();
  overlays.openLaunchpad();
  await settle();
  /* 打开动画走完（120ms）焦点才进搜索框：等它落定，免得中途抢走用例里的焦点。 */
  await new Promise(resolve => setTimeout(resolve, 150));
  document.addEventListener('keydown', documentKeys);
  const find = (selector: string) => root.querySelector<HTMLElement>(selector);
  const tile = (entry: string) => find(`[data-app="${entry}"]`);
  const launchpad = fixture.debugElement.query(By.directive(Launchpad)).componentInstance as Launchpad;
  return { fixture, overlays, root, settle, find, tile, launchpad, preferences, toast, flow };
}

describe('Launchpad 文件夹与焦点（ADESK-US-108）', () => {
  it('打开动画走完焦点进搜索框', async () => {
    const { find } = await setup();
    expect(document.activeElement).toBe(find('[data-lq]'));
  });

  it('键盘进出文件夹：瓦片随视图切换消失，进去落在第一个应用，返回落在这个文件夹的瓦片', async () => {
    const { tile, find, settle } = await setup();
    tile('folder:Work')!.focus();
    keydown(tile('folder:Work')!, 'Enter');
    await settle();
    expect(find('[data-lfolder]')).not.toBeNull();
    expect(document.activeElement).toBe(tile('notes'));

    find('[data-lback]')!.focus();
    keydown(find('[data-lback]')!, 'Enter');
    await settle();
    expect(find('[data-lfolder]')).toBeNull();
    expect(document.activeElement).toBe(tile('folder:Work'));
  });

  it('文件夹视图里 Esc 只返回主网格，焦点在哪都一样；同一次按键不冒泡到桌面，启动台保持打开', async () => {
    const { overlays, tile, find, settle } = await setup();
    tile('folder:Work')!.focus();
    keydown(tile('folder:Work')!, 'Enter');
    await settle();
    expect(document.activeElement).toBe(tile('notes'));
    expect(keydown(tile('notes')!, 'Escape')).toBe(true);
    await settle();
    expect(find('[data-lfolder]')).toBeNull();
    expect(documentEscapes).not.toHaveBeenCalled();
    expect(overlays.launchpad()).toBe('open');
    expect(document.activeElement).toBe(tile('folder:Work'));

    keydown(tile('folder:Work')!, 'Enter');
    await settle();
    find('[data-lq]')!.focus();
    keydown(find('[data-lq]')!, 'Escape');
    await settle();
    expect(find('[data-lfolder]')).toBeNull();
    expect(documentEscapes).not.toHaveBeenCalled();
    expect(overlays.launchpad()).toBe('open');
    expect(document.activeElement).toBe(find('[data-lq]'));

    keydown(find('[data-lq]')!, 'Escape');
    expect(documentEscapes).toHaveBeenCalledOnce();
    expect(overlays.launchpad()).toBe('closing');
  });

  it('卸载确认：取消后焦点回到那个应用的瓦片，确认后落到搜索框，都不掉回 body', async () => {
    const { launchpad, tile, find, settle, flow } = await setup();
    launchpad['askDelete'](id('maps'));
    await settle();
    const cancel = find('.lpad-del .mac-dialog-button')!;
    expect(document.activeElement).toBe(cancel);
    keydown(cancel, 'Escape');
    await settle();
    expect(find('.lpad-del')).toBeNull();
    expect(documentEscapes).not.toHaveBeenCalled();
    expect(document.activeElement).toBe(tile('maps'));

    launchpad['askDelete'](id('maps'));
    await settle();
    find('.mac-dialog-button--destructive')!.focus();
    find('.mac-dialog-button--destructive')!.click();
    await settle();
    expect(flow.request).toHaveBeenCalledWith('maps', null);
    expect(document.activeElement).toBe(find('[data-lq]'));
  });
});

describe('Launchpad 布局保存', () => {
  it('修复过的布局写回时，文件夹那一行写失败也提示，不会静默丢掉文件夹', async () => {
    const stored = { [ORDER_KEY]: ['folder:Work', 'maps', 'ghost'] };
    const { preferences, toast } = await setup({ stored, failing: [FOLDERS_KEY] });
    expect(preferences.set.mock.calls.map(([key]) => key)).toEqual([ORDER_KEY, FOLDERS_KEY]);
    expect(toast.show).toHaveBeenCalledExactlyOnceWith('shell.toast.launchpadLayoutFailed');
  });

  it('两行都写失败只提示一次；都写成功不提示', async () => {
    const stored = { [ORDER_KEY]: ['folder:Work', 'maps', 'ghost'] };
    const both = await setup({ stored, failing: [ORDER_KEY, FOLDERS_KEY] });
    expect(both.toast.show).toHaveBeenCalledOnce();
    const fine = await setup({ stored });
    expect(fine.preferences.set).toHaveBeenCalledTimes(2);
    expect(fine.toast.show).not.toHaveBeenCalled();
  });
});
