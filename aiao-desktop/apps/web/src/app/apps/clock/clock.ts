import { Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { Preferences } from '../../data/preferences';
import { AppNotifications } from '../../services/app-notifications';
import { Clock } from '../../services/clock';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { barIndex } from '../../services/focus-order';
import { PopoverService } from '../../services/popover';
import { WindowManager } from '../../services/window-manager';
import { AnalogClock } from '../../shared/analog-clock';
import { FocusTrap } from '../../shared/focus-trap';
import { Icon } from '../../shared/icon';
import { TrafficLights } from '../../shared/traffic-lights';
import {
  Alarm,
  StopwatchLap,
  WORLD_CLOCK_DIRECTORY,
  formatClockOffset,
  formatDuration,
  formatElapsed,
  isAlarmList,
  minuteKey,
  nextWorldClockPosition,
  parseAlarmTime,
  parseDurationSeconds,
  removeAlarm,
  shouldRing,
  stopwatchElapsed,
  stopwatchLap,
  timerRemaining,
  upsertAlarm,
  worldClockDetails
} from './clock-model';
import { playAlarmTone } from './clock-tone';
import { WorldClock } from './clock.entities';

const ALARMS_KEY = 'clock:alarms';
const TABS = [
  { id: 'world', label: 'apps.clock.worldClock', key: '⌘1' },
  { id: 'alarm', label: 'apps.clock.alarm', key: '⌘2' },
  { id: 'stopwatch', label: 'apps.clock.stopwatch', key: '⌘3' },
  { id: 'timer', label: 'apps.clock.timer', key: '⌘4' }
] as const;

type ClockTab = (typeof TABS)[number]['id'];
type Timer =
  | { readonly state: 'running'; readonly duration: number; readonly endsAt: number }
  | { readonly state: 'paused'; readonly duration: number; readonly remaining: number }
  | { readonly state: 'finished'; readonly duration: number };

/** 世界时钟与闹钟保存在本地，秒表和计时器跟随窗口实例。 */
@Component({
  selector: 'app-clock',
  imports: [AnalogClock, FocusTrap, TrafficLights, Icon],
  host: { style: 'display: contents' },
  templateUrl: './clock.html',
  styleUrls: ['./clock.scss', './clock-controls.scss']
})
export class ClockApp {
  private readonly clock = inject(Clock);
  private readonly data = inject(DesktopData);
  private readonly notifications = inject(AppNotifications);
  private readonly popover = inject(PopoverService);
  private readonly preferences = inject(Preferences);
  private readonly window = inject(DesktopWindow);
  private readonly worldClocks = liveQuery(
    () => WorldClock.findAll({ where: ALL_ROWS, orderBy: [{ field: 'position', sort: 'asc' }] }),
    [],
    WorldClock
  );
  private readonly lastRung = new Map<string, string>();
  private readonly stopwatchStarted = signal<number | null>(null);
  private readonly stopwatchAccumulated = signal(0);
  private readonly stopwatchTick = signal(0);
  private readonly timerTick = signal(0);

  protected readonly tabs = TABS;
  protected readonly windowId = this.window.id;
  protected readonly i18n = useI18n();
  protected readonly tab = signal<ClockTab>('world');
  protected readonly alarms = computed(() => this.preferences.get(ALARMS_KEY, isAlarmList) ?? []);
  protected readonly alarmEditor = signal<{ readonly alarm: Alarm | null; readonly time: string } | null>(null);
  protected readonly alarmInvalid = signal(false);
  protected readonly writing = signal(false);
  protected readonly writeError = signal('');
  protected readonly laps = signal<readonly StopwatchLap[]>([]);
  protected readonly formatElapsed = formatElapsed;
  protected readonly timer = signal<Timer | null>(null);
  protected readonly timerInvalid = signal(false);
  protected readonly timerInputValue = signal('5:00');
  protected readonly presets = [1, 5, 10, 15];

  protected readonly zones = computed(() => {
    const now = this.clock.now();
    const localDay = worldClockDetails(now, undefined, 0).dayNumber;
    return this.worldClocks().map(({ id, city, offsetHours }) => {
      const place = WORLD_CLOCK_DIRECTORY.find(entry => entry.city === city);
      const timeZone = place?.timeZone;
      const info = worldClockDetails(now, timeZone, offsetHours);
      return {
        id,
        city,
        offset: offsetHours,
        time: info.time,
        timeZone,
        label: this.i18n.formatDate(info.time, { timeZone, hour: 'numeric', minute: '2-digit' }),
        day: this.i18n.formatRelativeTime(info.dayNumber - localDay, 'day', { numeric: 'auto' }),
        difference: formatClockOffset(info.offsetMinutes),
        night: info.hour < 6 || info.hour >= 18,
        pin: place ? { x: (place.longitude + 180) / 3.6, y: (84 - place.latitude) / 1.5 } : null
      };
    });
  });
  protected readonly stopwatchText = computed(() =>
    formatElapsed(stopwatchElapsed(this.stopwatchStarted(), this.stopwatchAccumulated(), this.stopwatchTick()))
  );
  protected readonly stopwatchRunning = computed(() => this.stopwatchStarted() !== null);
  protected readonly remaining = computed(() => {
    const timer = this.timer();
    if (timer?.state === 'paused') return timer.remaining;
    return timer?.state === 'running' ? timerRemaining(timer.endsAt, this.timerTick()) : 0;
  });
  protected readonly timerText = computed(() => formatDuration(this.remaining()));
  protected readonly timerPercent = computed(() => (this.remaining() / (this.timer()?.duration ?? 1)) * 100);

  constructor() {
    const menus = inject(DesktopMenus);
    const wm = inject(WindowManager);
    this.window.setMenus(
      computed(() =>
        menus.standard('clock', {
          [this.i18n.t('shell.menu.sectionView')]: [
            ...TABS.map(entry => ({
              id: entry.id,
              label: this.i18n.t(entry.label),
              key: entry.key,
              checked: this.tab() === entry.id,
              run: () => this.selectTab(entry.id)
            })),
            '-',
            { id: 'f', label: this.i18n.t('shell.menu.enterFullScreen'), key: '⌃⌘F', run: () => wm.zoomFront() },
            { id: 't', label: this.i18n.t('shell.menu.showToolbar'), key: '⌥⌘T', checked: true }
          ]
        })
      )
    );
    effect(() => {
      const now = this.clock.now();
      for (const alarm of this.alarms()) {
        if (!shouldRing(alarm, now, this.lastRung.get(alarm.id))) continue;
        this.lastRung.set(alarm.id, minuteKey(now));
        untracked(() => this.ring(alarm.label || this.i18n.t('apps.clock.alarm'), this.alarmLabel(alarm)));
      }
    });
    effect(onCleanup => {
      if (!this.stopwatchRunning() || this.tab() !== 'stopwatch') return;
      const update = () => this.stopwatchTick.set(performance.now());
      update();
      const interval = setInterval(update, 20);
      onCleanup(() => clearInterval(interval));
    });
    effect(onCleanup => {
      const timer = this.timer();
      if (timer?.state !== 'running') return;
      const interval = setInterval(() => this.updateTimer(timer), 100);
      onCleanup(() => clearInterval(interval));
    });
  }

  protected selectTab(tab: ClockTab): void {
    if (this.alarmEditor() || this.tab() === tab) return;
    this.tab.set(tab);
    this.writeError.set('');
  }

  protected moveTab(event: KeyboardEvent, tabs: HTMLElement): void {
    if (event.altKey || event.ctrlKey || event.metaKey || this.alarmEditor()) return;
    const current = TABS.findIndex(entry => entry.id === this.tab());
    const index = barIndex(event.key, current, TABS.length);
    if (index === null) return;
    event.preventDefault();
    event.stopPropagation();
    this.selectTab(TABS[index].id);
    tabs.querySelectorAll('button')[index].focus();
  }

  protected openAddCity(event: Event): void {
    const anchor = event.currentTarget as HTMLElement;
    const present = new Set(this.worldClocks().map(clock => clock.city));
    const addable = WORLD_CLOCK_DIRECTORY.filter(city => !present.has(city.city));
    this.popover.menuUnder(
      anchor,
      addable.length ?
        addable.map(city => ({
          id: city.city,
          label: city.city,
          run: () => void this.addCity(city.city, city.offsetHours)
        }))
      : [{ id: 'none', label: this.i18n.t('apps.clock.allCitiesAdded'), disabled: true }],
      { label: this.i18n.t('apps.clock.addCity'), keyboard: true }
    );
  }

  protected removeCity(id: string): void {
    const city = this.worldClocks().find(clock => clock.id === id);
    if (!city) return;
    void this.write(() =>
      this.data.transaction(async executor => {
        await executor.getRepository(WorldClock).remove(city);
      })
    );
  }

  protected openAlarm(alarm: Alarm | null = null): void {
    const now = this.clock.now();
    const hour = alarm?.hour ?? now.getHours();
    const minute = alarm?.minute ?? now.getMinutes();
    const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
    this.writeError.set('');
    this.alarmInvalid.set(false);
    this.alarmEditor.set({ alarm, time });
  }

  protected closeAlarm(event?: Event): void {
    event?.stopPropagation();
    if (this.writing()) return;
    this.alarmEditor.set(null);
    this.writeError.set('');
  }

  protected alarmLabel(alarm: Alarm): string {
    const time = new Date(Date.UTC(2000, 0, 1, alarm.hour, alarm.minute));
    return this.i18n.formatDate(time, { timeZone: 'UTC', hour: 'numeric', minute: '2-digit' });
  }

  protected async saveAlarm(event: Event, value: string, label: string): Promise<void> {
    event.preventDefault();
    const editor = this.alarmEditor();
    if (!editor) return;
    const time = parseAlarmTime(value);
    this.alarmInvalid.set(time === null);
    if (!time) return;
    const id = editor.alarm?.id ?? crypto.randomUUID();
    const saved = await this.changeAlarms(alarms => {
      const current = alarms.find(alarm => alarm.id === id);
      return upsertAlarm(alarms, { id, ...time, enabled: current?.enabled ?? true, label: label.trim() });
    });
    if (saved) this.closeAlarm();
  }

  protected toggleAlarm(id: string): void {
    void this.changeAlarms(alarms =>
      alarms.map(alarm => (alarm.id === id ? { ...alarm, enabled: !alarm.enabled } : alarm))
    );
  }

  protected removeAlarm(id: string): void {
    void this.changeAlarms(alarms => removeAlarm(alarms, id));
  }

  protected stopwatchToggle(): void {
    const now = performance.now();
    const started = this.stopwatchStarted();
    if (started === null) {
      this.stopwatchTick.set(now);
      this.stopwatchStarted.set(now);
      return;
    }
    this.stopwatchAccumulated.update(accumulated => stopwatchElapsed(started, accumulated, now));
    this.stopwatchStarted.set(null);
  }

  protected recordLap(): void {
    const elapsed = stopwatchElapsed(this.stopwatchStarted(), this.stopwatchAccumulated(), performance.now());
    this.laps.update(laps => [stopwatchLap(laps, elapsed), ...laps]);
  }

  protected stopwatchReset(): void {
    this.stopwatchStarted.set(null);
    this.stopwatchAccumulated.set(0);
    this.laps.set([]);
  }

  protected setTimerInput(value: string): void {
    this.timerInputValue.set(value);
    this.timerInvalid.set(false);
  }

  protected timerStart(event: Event, value: string): void {
    event.preventDefault();
    const seconds = parseDurationSeconds(value);
    this.timerInvalid.set(seconds === null);
    if (seconds === null) return;
    this.startCountdown(seconds * 1000, seconds * 1000);
  }

  protected timerToggle(timer: Timer): void {
    if (timer.state === 'paused') {
      this.startCountdown(timer.duration, timer.remaining);
      return;
    }
    if (timer.state !== 'running') return;
    const remaining = timerRemaining(timer.endsAt, Date.now());
    if (remaining > 0) this.timer.set({ state: 'paused', duration: timer.duration, remaining });
    else this.updateTimer(timer);
  }

  private startCountdown(duration: number, remaining: number): void {
    const now = Date.now();
    this.timerTick.set(now);
    this.timer.set({ state: 'running', duration, endsAt: now + remaining });
  }

  private updateTimer(timer: Extract<Timer, { state: 'running' }>): void {
    if (this.timer() !== timer) return;
    const now = Date.now();
    this.timerTick.set(now);
    if (now < timer.endsAt) return;
    this.timer.set({ state: 'finished', duration: timer.duration });
    this.ring(this.i18n.t('apps.clock.timerFinished'), formatDuration(timer.duration));
  }

  private ring(title: string, body: string): void {
    this.notifications.post(this.window.app, { title, body });
    playAlarmTone();
  }

  private async addCity(city: string, offsetHours: number): Promise<void> {
    await this.write(async () => {
      await this.data.ensureSeeded(WorldClock);
      await this.data.transaction(async executor => {
        const repository = executor.getRepository(WorldClock);
        const clocks = await repository.find({ where: ALL_ROWS });
        if (clocks.some(clock => clock.city === city)) return;
        await repository.create(
          this.data.instantiate(WorldClock, {
            city,
            offsetHours,
            position: nextWorldClockPosition(clocks.map(clock => clock.position))
          })
        );
      });
    });
  }

  private changeAlarms(update: (alarms: readonly Alarm[]) => readonly Alarm[]): Promise<boolean> {
    return this.write(() => this.preferences.update(ALARMS_KEY, isAlarmList, current => update(current ?? [])));
  }

  private async write(operation: () => Promise<void>): Promise<boolean> {
    if (this.writing()) return false;
    this.writing.set(true);
    this.writeError.set('');
    try {
      await operation();
      return true;
    } catch (error) {
      this.writeError.set(localWriteFailureMessage(error, key => this.i18n.t(key)));
      return false;
    } finally {
      this.writing.set(false);
    }
  }
}
