import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  afterRenderEffect,
  effect,
  inject,
  signal,
  untracked,
  viewChild
} from '@angular/core';

import { BootRun, Session } from '../services/session';
import { Icon } from '../shared/icon';

/** 进度条分段推进：匀速的条像加载动画，Apple 的会停顿、跳跃再走完。 */
const STEPS = [
  [80, 18],
  [360, 30],
  [640, 48],
  [900, 70],
  [1120, 86],
  [1340, 100]
] as const;

/**
 * 桌面会话内的重启进度与关机后的启动入口。
 */
@Component({
  selector: 'app-boot-screen',
  imports: [Icon],
  templateUrl: './boot-screen.html',
  styleUrl: './boot-screen.scss',
  encapsulation: ViewEncapsulation.None,
  host: {
    '[style.display]': '"contents"'
  }
})
export class BootScreen {
  private timers: ReturnType<typeof setTimeout>[] = [];
  private readonly off = viewChild<ElementRef<HTMLElement>>('off');
  protected readonly session = inject(Session);
  protected readonly i18n = useI18n();
  protected readonly progress = signal<number | null>(null);
  protected readonly leaving = signal(false);

  constructor() {
    /* 关机后的「点击启动」是一个按钮：出现时把焦点交给它。 */
    afterRenderEffect(() => this.off()?.nativeElement.focus());
    effect(() => {
      const run = this.session.boot();
      untracked(() => this.start(run));
    });
    inject(DestroyRef).onDestroy(() => this.clear());
  }

  protected restartByKey(event: Event): void {
    event.preventDefault();
    this.session.restart();
  }

  private start(run: BootRun | null): void {
    this.clear();
    this.progress.set(null);
    this.leaving.set(false);
    if (!run || run.mode === 'off') return;
    this.timers = STEPS.map(([at, pct]) => setTimeout(() => this.progress.set(pct), at));
    this.timers.push(setTimeout(() => this.finish(run), 1700));
  }

  private finish(run: BootRun): void {
    if (this.session.boot() !== run || this.leaving()) return;
    this.leaving.set(true);
    this.session.bootFinished(run);
    this.timers.push(setTimeout(() => this.session.bootDismissed(run), 480));
  }

  private clear(): void {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  }
}
