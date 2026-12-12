import { Service, effect, inject, signal, untracked } from '@angular/core';

import { I18N } from '@aiao/rxdb-i18n-angular';

import { Preferences } from '../../data/preferences';
import { AppNotifications, NotificationSource } from '../../services/app-notifications';
import { Clock } from '../../services/clock';
import { DESKTOP_APPS } from '../../services/desktop-apps';
import { ALARMS_KEY, Alarm, dueAlarms, formatAlarmTime, isAlarmList } from './clock-model';
import { playAlarmTone } from './clock-tone';

/**
 * 闹钟响铃：按桌面共享（经 `DesktopAppServices` 取得），不跟随时钟窗口——窗口关掉后启用的闹钟照样到点提醒。
 *
 * 每次桌面时钟跳动都检查「上次检查到现在」这段时间里到点的闹钟（见 {@link dueAlarms}），
 * 所以后台标签页被节流成每分钟一跳、或系统休眠跨过了响铃那一分钟，醒来后的第一跳会补响，而不是静默漏掉。
 * 偏好表读完之前不推进检查窗口：读完时补上启动以来到点的闹钟。
 */
@Service({ autoProvided: false })
export class ClockAlarms {
  private readonly i18n = inject(I18N);
  private readonly notifications = inject(AppNotifications);
  private readonly source: NotificationSource;

  constructor() {
    const clock = inject(Clock);
    const preferences = inject(Preferences);
    const { id, name, icon } = inject(DESKTOP_APPS).clock;
    this.source = { id, name, icon };
    const loaded = signal(false);
    preferences.ready.then(
      () => loaded.set(true),
      () => undefined
    );
    let since = clock.now();
    effect(() => {
      const now = clock.now();
      if (!loaded()) return;
      const due = dueAlarms(preferences.get(ALARMS_KEY, isAlarmList) ?? [], since, now);
      since = now;
      untracked(() => due.forEach(alarm => this.ring(alarm)));
    });
  }

  private ring(alarm: Alarm): void {
    this.notifications.post(this.source, {
      title: alarm.label || this.i18n.t('apps.clock.alarm'),
      body: formatAlarmTime(alarm, (date, options) => this.i18n.formatDate(date, options))
    });
    playAlarmTone();
  }
}
