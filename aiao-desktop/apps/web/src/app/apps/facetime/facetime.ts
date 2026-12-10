import { Component, computed, effect, inject, signal, untracked } from '@angular/core';

import { useI18n } from '@aiao/rxdb-i18n-angular';

import { DesktopData } from '../../data/desktop-data';
import { ALL_ROWS, liveQuery } from '../../data/live-query';
import { localWriteFailureMessage } from '../../data/local-write-error';
import { Clock } from '../../services/clock';
import { DesktopMenus } from '../../services/desktop-menus';
import { DesktopWindow } from '../../services/desktop-window';
import { PopoverService } from '../../services/popover';
import { Toast } from '../../services/toast';
import { mmss } from '../../shared/format';
import { Icon } from '../../shared/icon';
import { ResizableSidebar } from '../../shared/resizable-sidebar';
import { TrafficLights } from '../../shared/traffic-lights';
import { callKindKey, lengthLabel, whenLabel } from './facetime-log';
import { FaceTimeCall } from './facetime.entities';
import { NewFaceTime } from './new-facetime';

/** 通话列表里的一行：库里的记录，加上界面用的时长与时间文字。 */
interface Call {
  readonly id: string;
  readonly name: string;
  readonly kind: string;
  readonly kindLabel: string;
  readonly length: string;
  readonly when: string;
}

const initialsOf = (name: string): string =>
  name
    .split(' ')
    .map(part => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/**
 * FaceTime：通话记录、通话中的计时与静音/摄像头开关，「New FaceTime」弹出面板里选人拨号。
 * 通话记录存在本地库里，所有 FaceTime 窗口共用，刷新后仍在。
 */
@Component({
  selector: 'app-facetime',
  imports: [Icon, ResizableSidebar, TrafficLights],
  host: { style: 'display: contents' },
  templateUrl: './facetime.html'
})
export class FaceTimeApp {
  private readonly popover = inject(PopoverService);
  private readonly toast = inject(Toast);
  private readonly clock = inject(Clock);
  private readonly data = inject(DesktopData);
  /** 每次拨出加一，让通话中再拨号也能重置计时器。 */
  private readonly session = signal(0);
  private readonly rows = liveQuery(
    () => FaceTimeCall.findAll({ where: ALL_ROWS, orderBy: [{ field: 'startedAt', sort: 'desc' }] }),
    [],
    FaceTimeCall
  );
  /** 点选的那条记录的 id；还没点过时显示列表里的第一条。 */
  private readonly pickedId = signal<string | null>(null);
  /** 刚拨出、已经落库但还没出现在通话记录里的那条的 id：出现之后才选中它并开始通话，界面不会空一下。 */
  private readonly dialing = signal<string | null>(null);
  private readonly pendingRecord = signal<{ call: FaceTimeCall; duration: number; startedAt: Date } | null>(null);
  /** 方向键移到的那条记录的 id：只移动焦点，不选中（选中会悄悄结束进行中的通话）。 */
  private readonly focusedId = signal<string | null>(null);
  protected readonly saving = signal(false);
  protected readonly saveError = signal('');
  protected readonly recordPending = computed(() => this.pendingRecord() !== null);
  protected readonly i18n = useI18n();

  /** 新的在前；时间文字随桌面时钟更新（`Just now` 过一分钟就变成钟点）。 */
  protected readonly calls = computed((): readonly Call[] => {
    const now = this.clock.now();
    return this.rows().map(row => ({
      id: row.id,
      name: row.name,
      kind: row.kind,
      kindLabel: this.i18n.t(callKindKey(row.kind)),
      length: lengthLabel(row.kind, row.duration),
      when: whenLabel(row.startedAt, now, (key, params) => this.i18n.t(key, params), this.i18n.formatDate)
    }));
  });
  protected readonly selected = computed(() => {
    const id = this.pickedId();
    return id === null ? 0 : this.calls().findIndex(call => call.id === id);
  });
  /** 通话列表的 roving tabindex 停靠行：方向键移到的那条，否则选中的那条，否则第一条。 */
  protected readonly stopRow = computed(() => {
    const focused = this.calls().findIndex(call => call.id === this.focusedId());
    return focused >= 0 ? focused : Math.max(this.selected(), 0);
  });
  protected readonly live = signal(false);
  protected readonly seconds = signal(0);
  protected readonly muted = signal(false);
  protected readonly camera = signal(false);
  /** 选中的那条；列表还没读到，或刚拨出的通话还没出现在列表里时为 `undefined`。 */
  protected readonly current = computed((): Call | undefined => {
    const index = this.selected();
    return index < 0 ? undefined : this.calls()[index];
  });
  protected readonly initials = computed(() => initialsOf(this.current()?.name ?? ''));
  protected readonly elapsed = computed(() => mmss(this.seconds()));

  constructor() {
    const menus = inject(DesktopMenus);
    inject(DesktopWindow).setMenus(computed(() => menus.standard('facetime')));
    /* 计时器只在通话中存在；挂在 effect 上，窗口关闭后再拨号也不会漏掉清理。 */
    effect(onCleanup => {
      this.session();
      if (!this.live()) return;
      const timer = setInterval(() => this.seconds.update(seconds => seconds + 1), 1000);
      onCleanup(() => clearInterval(timer));
    });
    effect(() => {
      const id = this.dialing();
      if (id === null || !this.rows().some(row => row.id === id)) return;
      untracked(() => {
        this.dialing.set(null);
        this.pickedId.set(id);
        this.start();
      });
    });
  }

  /** 点另一条记录会悄悄结束当前通话，不记入通话记录。 */
  protected select(index: number): void {
    this.pickedId.set(this.calls()[index].id);
    this.focusedId.set(null);
    this.live.set(false);
  }

  /** 通话列表里的上下方向键：焦点移到相邻一条（Enter / 空格才选中它）。 */
  protected rowKey(event: KeyboardEvent, index: number): void {
    const step =
      event.key === 'ArrowDown' ? 1
      : event.key === 'ArrowUp' ? -1
      : 0;
    const next = step ? this.calls()[index + step] : undefined;
    if (!next) return;
    event.preventDefault();
    this.focusedId.set(next.id);
    const list = (event.currentTarget as HTMLElement).parentElement;
    list?.querySelector<HTMLElement>(`[data-fti="${index + step}"]`)?.focus();
  }

  protected start(): void {
    this.muted.set(false);
    this.camera.set(false);
    this.live.set(true);
    this.seconds.set(0);
    this.session.update(session => session + 1);
  }

  protected end(): void {
    const call = this.rows().find(row => row.id === this.current()?.id);
    if (!call || !this.live()) return;
    this.live.set(false);
    const duration = this.seconds();
    this.pendingRecord.set({ call, duration, startedAt: new Date(Date.now() - duration * 1000) });
    void this.saveRecord();
  }

  protected async saveRecord(): Promise<void> {
    const pending = this.pendingRecord();
    if (!pending || this.saving()) return;
    this.saving.set(true);
    try {
      const repo = await this.data.repository(FaceTimeCall);
      await repo.update(pending.call, { kind: 'Outgoing', duration: pending.duration, startedAt: pending.startedAt });
      this.discardRecord();
      this.toast.show('apps.facetime.callEnded', { time: mmss(pending.duration) });
    } catch (error) {
      this.saveError.set(localWriteFailureMessage(error, key => this.i18n.t(key)));
    } finally {
      this.saving.set(false);
    }
  }

  protected discardRecord(): void {
    this.pendingRecord.set(null);
    this.saveError.set('');
  }

  protected toggleMute(): void {
    this.muted.update(muted => !muted);
    this.toast.show(this.muted() ? 'apps.facetime.microphoneOff' : 'apps.facetime.microphoneOn');
  }

  protected toggleCamera(): void {
    this.camera.update(camera => !camera);
  }

  protected openNew(anchor: HTMLElement): void {
    const rect = anchor.getBoundingClientRect();
    this.popover.openComponent(
      NewFaceTime,
      { x: rect.left, y: rect.bottom + 6, origin: 'top left', focus: true },
      { dial: (name: string) => this.dial(name) }
    );
  }

  private async dial(name: string): Promise<void> {
    const call = this.data.instantiate(FaceTimeCall, { name, kind: 'Outgoing', duration: 0, startedAt: new Date() });
    const saved = await (await this.data.repository(FaceTimeCall)).create(call);
    this.dialing.set(saved.id);
  }
}
