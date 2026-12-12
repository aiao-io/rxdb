// @vitest-environment happy-dom

import '@angular/compiler';

import { DOCUMENT } from '@angular/common';
import { Component, Input, ViewChild, inject, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';

import { AppLauncher } from '../../services/app-launcher';
import { type AppNotification, AppNotifications, type NotificationSource } from '../../services/app-notifications';
import { Overlays } from '../../services/overlays';
import { PopoverService } from '../../services/popover';
import { SystemState } from '../../services/system-state';
import { WindowManager } from '../../services/window-manager';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { configureServices } from '../../testing/angular';
import { BatterySquareWidget, WidgetOpener } from '../widgets/notification-widgets';
import { NotificationCentre } from './notification-centre';

/*
 * 这里的 vitest 是纯 JIT，没有 Angular CLI 给信号输入补 `@Input({ isSignal: true })` 的编译期转换；
 * 照那个转换的做法补上，模板才能绑定焦点陷阱、图标与小组件按钮的输入，通知中心的 `viewChild` 才查得到面板。
 */
for (const name of ['appFocusTrap', 'trapInitialFocus']) {
  Input({ isSignal: true } as unknown as Input)(FocusTrap.prototype, name);
}
Input({ isSignal: true, required: true } as unknown as Input)(Icon.prototype, 'appIcon');
Input({ isSignal: true, required: true } as unknown as Input)(WidgetOpener.prototype, 'appWidgetOpener');
ViewChild('panel', { isSignal: true } as unknown as { static: boolean })(NotificationCentre.prototype, 'panel');

/* 面板滑入滑出的 WAAPI 动画换成不会结束的替身：happy-dom 取消动画时会留下未处理的拒绝（浏览器把它标成已处理）。 */
vi.spyOn(HTMLElement.prototype, 'animate').mockImplementation(
  () => ({ cancel: () => undefined, onfinish: null }) as unknown as Animation
);

/** 小组件替身：方形小组件自己就是按钮，其余四个的按钮语义来自通知中心模板里加的 {@link WidgetOpener}。 */
@Component({ selector: 'app-clock-square-widget', host: { role: 'button', tabindex: '0' }, template: '' })
class ClockStub {}
@Component({ selector: 'app-battery-square-widget', host: { role: 'button', tabindex: '0' }, template: '' })
class BatteryStub {}
@Component({ selector: 'app-weather-widget', template: '' })
class WeatherStub {}
@Component({ selector: 'app-calendar-widget', template: '' })
class CalendarStub {}
@Component({ selector: 'app-stocks-widget', template: '' })
class StocksStub {}
@Component({ selector: 'app-reminders-widget', template: '' })
class RemindersStub {}

/** 与 `OverlayLayer` 同样的挂法：关闭动画期间节点还在，陷阱随「是否打开」生效或交还焦点。 */
@Component({
  imports: [NotificationCentre, FocusTrap],
  template: `
    <button id="clock" type="button">Clock</button>
    <button id="elsewhere" type="button">Elsewhere</button>
    @if (overlays.notifications() !== 'closed') {
      <app-notification-centre [appFocusTrap]="overlays.notifications() === 'open'" />
    }
  `
})
class OverlayHost {
  readonly overlays = inject(Overlays);
}

const mail: NotificationSource = { id: 'mail', name: 'Mail', icon: 'app-mail' };
const code: NotificationSource = { id: 'vscode', name: 'Aiao Code', icon: 'app-aiao-code' };

const note = (id: string, app: NotificationSource): AppNotification => ({
  id,
  app,
  title: id,
  body: '',
  symbol: null,
  image: null,
  dedupeKey: null,
  postedAt: new Date(0)
});

async function setup() {
  /* 组按最新一条出现的先后排：Mail 组（n1、n2）在上，Aiao Code 组（n3）在下。 */
  const entries = signal<readonly AppNotification[]>([note('n3', code), note('n1', mail), note('n2', mail)]);
  const notes = {
    entries,
    focusMode: signal(false),
    clear: (id: string) => entries.update(list => list.filter(item => item.id !== id)),
    clearAll: () => entries.set([])
  };
  const windows = { focusFront: vi.fn(), open: vi.fn() };
  configureServices([
    Overlays,
    { provide: DOCUMENT, useValue: document },
    { provide: PopoverService, useValue: { close: vi.fn() } },
    { provide: AppNotifications, useValue: notes },
    { provide: AppLauncher, useValue: { activate: vi.fn() } },
    { provide: WindowManager, useValue: windows }
  ]);
  TestBed.overrideComponent(NotificationCentre, {
    set: {
      imports: [Icon, WidgetOpener, ClockStub, BatteryStub, WeatherStub, CalendarStub, StocksStub, RemindersStub],
      styleUrl: undefined
    }
  });
  const fixture = TestBed.createComponent(OverlayHost);
  const overlays = TestBed.inject(Overlays);
  const root = fixture.nativeElement as HTMLElement;
  const settle = async () => {
    await fixture.whenStable();
    await Promise.resolve();
  };
  await settle();
  const find = (selector: string) => root.querySelector<HTMLElement>(selector)!;
  const focused = () => document.activeElement;
  const openFrom = async (opener: string) => {
    find(opener).focus();
    overlays.openNotifications();
    await settle();
  };
  return { fixture, overlays, root, windows, settle, find, focused, openFrom };
}

describe('NotificationCentre 键盘与焦点（ADESK-US-108）', () => {
  it('打开时焦点进入面板的第一个小组件；Tab 在面板两端绕回，不漏到下面的桌面', async () => {
    const { find, focused, openFrom } = await setup();
    await openFrom('#clock');
    expect(focused()).toBe(find('app-clock-square-widget'));
    const last = find('[data-note-id="n3"] .note-main');
    last.focus();
    const tab = new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true });
    expect(last.dispatchEvent(tab)).toBe(false);
    expect(focused()).toBe(find('app-clock-square-widget'));
  });

  it('键盘清除一条后焦点落到下一条的清除按钮，清除全部后落回最近的小组件，都不掉回 body', async () => {
    const { find, focused, openFrom, settle } = await setup();
    await openFrom('#clock');
    const first = find('[data-note-id="n1"] [data-nc-clear]');
    first.focus();
    first.click();
    await settle();
    expect(focused()).toBe(find('[data-note-id="n2"] [data-nc-clear]'));

    const clearAll = find('[data-nc-clear-all]');
    clearAll.focus();
    clearAll.click();
    await settle();
    expect(find('[data-nc-note]')).toBeNull();
    expect(focused()).toBe(find('app-reminders-widget'));
  });

  it('关闭动画中重新打开：焦点重新进入面板，再次关闭还给重新打开它的元素', async () => {
    const { overlays, find, focused, openFrom, settle } = await setup();
    await openFrom('#clock');
    overlays.closeNotifications();
    await settle();
    expect(overlays.notifications()).toBe('closing');
    expect(focused()).toBe(find('#clock'));

    await openFrom('#elsewhere');
    expect(overlays.notifications()).toBe('open');
    expect(focused()).toBe(find('app-clock-square-widget'));
    overlays.closeNotifications();
    await settle();
    expect(focused()).toBe(find('#elsewhere'));
  });

  it('双击打开应用的小组件在通知中心里是按钮：有名称、Tab 可达，Enter 与空格打开对应应用', async () => {
    const { find, windows, openFrom } = await setup();
    await openFrom('#clock');
    const weather = find('app-weather-widget');
    expect(weather.getAttribute('role')).toBe('button');
    expect(weather.getAttribute('tabindex')).toBe('0');
    expect(weather.getAttribute('aria-label')).toBe('Open Weather');
    expect(find('app-reminders-widget').getAttribute('aria-label')).toBe('Open Reminders');
    weather.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    find('app-calendar-widget').dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    find('app-stocks-widget').dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
    expect(windows.open.mock.calls).toEqual([['weather'], ['calendar']]);
  });
});

describe('BatterySquareWidget 电池小组件', () => {
  it('名称是「打开电池设置」，点击或按键都打开设置的电池分区', () => {
    const windows = { open: vi.fn() };
    configureServices([
      { provide: DOCUMENT, useValue: document },
      { provide: WindowManager, useValue: windows },
      { provide: SystemState, useValue: { battery: signal(64), charging: signal(false) } }
    ]);
    const fixture = TestBed.createComponent(BatterySquareWidget);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;
    expect(host.getAttribute('aria-label')).toBe('Open Battery settings');
    host.click();
    host.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    expect(windows.open.mock.calls).toEqual([
      ['settings', { section: 'battery' }],
      ['settings', { section: 'battery' }]
    ]);
  });
});
