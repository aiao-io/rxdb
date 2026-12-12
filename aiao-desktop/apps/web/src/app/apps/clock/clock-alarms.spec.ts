import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { DesktopData } from '../../data/desktop-data';
import { Preferences } from '../../data/preferences';
import { SystemPreference } from '../../data/system-preference.entity';
import { AppNotifications } from '../../services/app-notifications';
import { Clock } from '../../services/clock';
import { DESKTOP_APPS, DesktopAppRegistry } from '../../services/desktop-apps';
import { WindowManager } from '../../services/window-manager';
import { configureServices } from '../../testing/angular';
import { stubLocks } from '../../testing/browser';
import { FakeDesktopData } from '../../testing/fake-desktop-data';
import { fakeWindows } from '../../testing/fake-windows';
import { ClockAlarms } from './clock-alarms';
import { ALARMS_KEY, Alarm } from './clock-model';
import { playAlarmTone } from './clock-tone';

vi.mock('./clock-tone', () => ({ playAlarmTone: vi.fn() }));

const clockApp = { id: 'clock', name: 'Clock', icon: 'app-clock' };

/** 只有 ClockAlarms 和它的依赖，没有任何时钟窗口：响铃不应依赖窗口。 */
function setup(alarms: readonly Alarm[], data = new FakeDesktopData()) {
  stubLocks();
  data.table<{ key: string; value: unknown }>(SystemPreference).seed([{ key: ALARMS_KEY, value: alarms }]);
  const { windows } = fakeWindows();
  configureServices([
    ClockAlarms,
    Clock,
    Preferences,
    AppNotifications,
    { provide: DesktopData, useValue: data },
    { provide: WindowManager, useValue: windows },
    { provide: DESKTOP_APPS, useValue: { clock: clockApp } as unknown as DesktopAppRegistry }
  ]);
  TestBed.inject(ClockAlarms);
  return TestBed.inject(AppNotifications);
}

/** 时钟跳 `ms` 毫秒，再让 effect 跑一轮。 */
async function advance(ms: number): Promise<void> {
  await vi.advanceTimersByTimeAsync(ms);
  TestBed.tick();
}

const wake: Alarm = { id: 'a', hour: 7, minute: 30, enabled: true, label: 'Wake up' };

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 10, 24, 7, 29, 50));
  vi.mocked(playAlarmTone).mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('ClockAlarms：闹钟按桌面响铃，不依赖时钟窗口', () => {
  it('到点发一条时钟应用的通知并响铃，同一次到点只响一次', async () => {
    const notifications = setup([wake]);
    await advance(0);
    expect(notifications.entries()).toEqual([]);

    await advance(10_000);
    expect(notifications.entries()).toMatchObject([{ app: clockApp, title: 'Wake up' }]);
    expect(notifications.entries()[0]?.body).toContain('2000');
    expect(playAlarmTone).toHaveBeenCalledTimes(1);

    await advance(90_000);
    expect(notifications.entries()).toHaveLength(1);
    expect(playAlarmTone).toHaveBeenCalledTimes(1);
  });

  it('没有名字的闹钟用「闹钟」作标题；停用的闹钟不响', async () => {
    const notifications = setup([
      { id: 'a', hour: 7, minute: 30, enabled: true },
      { id: 'b', hour: 7, minute: 30, enabled: false, label: 'Off' }
    ]);
    await advance(10_000);
    expect(notifications.entries().map(entry => entry.title)).toEqual(['Alarm']);
  });

  it('系统休眠跨过了响铃那一分钟：醒来后的第一跳补响', async () => {
    const notifications = setup([wake]);
    await advance(0);
    vi.setSystemTime(new Date(2026, 10, 24, 8, 15, 0));
    await advance(1_000);
    expect(notifications.entries().map(entry => entry.title)).toEqual(['Wake up']);
    expect(playAlarmTone).toHaveBeenCalledTimes(1);
  });

  it('偏好表读完之前到点的闹钟，读完时补响', async () => {
    const data = new FakeDesktopData();
    let release: () => void = () => undefined;
    const gate = new Promise<void>(resolve => (release = resolve));
    const table = data.table(SystemPreference);
    data.repository.mockImplementationOnce(async () => {
      await gate;
      return table;
    });
    const notifications = setup([wake], data);
    await advance(20_000);
    expect(notifications.entries()).toEqual([]);

    release();
    await advance(1_000);
    expect(notifications.entries().map(entry => entry.title)).toEqual(['Wake up']);
  });
});
