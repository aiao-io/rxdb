import { useI18n } from '@aiao/rxdb-i18n-angular';
import {
  Component,
  DestroyRef,
  ElementRef,
  ViewEncapsulation,
  computed,
  effect,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';

import { DesktopWindow } from '../../services/desktop-window';
import { RuntimeActivity } from '../../services/runtime-activity';
import { WindowManager } from '../../services/window-manager';
import { TrafficLights } from '../../shared/traffic-lights';
import { SaltlineBridge, gameBridge } from './saltline-bridge';
import { SALTLINE_ENTRY } from './saltline-entry';

/**
 * 同源游戏保留会话，隐藏时由宿主桥接停止绘制和音频。
 * 游戏文档加载完却没有桥接（入口缺失、加载失败）时窗口里给出原因与重试，资源状态记为失败，不会一直停在「正在启动」。
 */
@Component({
  selector: 'app-saltline',
  imports: [TrafficLights],
  template: `
    <div class="tb dark" data-drag>
      <div class="title">{{ win.title() }}</div>
      <div class="tbz"><app-traffic-lights /></div>
      <div class="grow"></div>
      <div class="tbz"></div>
    </div>
    <div class="saltline">
      <iframe
        class="saltline-frame"
        #frame
        [src]="src"
        [title]="win.app.name"
        (load)="loaded()"
        allow="fullscreen; gamepad"
        data-saltline-frame
      ></iframe>
      @if (missing()) {
        <div class="saltline-status" data-saltline-failed role="alert">
          <h2>{{ i18n.t('shell.window.cannotOpen', { name: win.title() }) }}</h2>
          <p>{{ i18n.t('apps.saltline.notStarted') }}</p>
          <button class="btn pri" (click)="retry()" data-saltline-retry tabindex="0" type="button">
            {{ i18n.t('shell.window.tryAgain') }}
          </button>
        </div>
      }
      @if (shielded()) {
        <div class="saltline-shield" (pointerdown)="activate()" data-saltline-shield></div>
      }
    </div>
  `,
  styleUrl: './saltline.scss',
  encapsulation: ViewEncapsulation.None,
  host: { style: 'display: contents' }
})
export class SaltlineApp {
  private readonly wm = inject(WindowManager);
  private readonly activity = inject(RuntimeActivity);
  private readonly bridge = signal<SaltlineBridge | null>(null);
  private unsubscribe: (() => void) | undefined;
  private readonly frame = viewChild.required<ElementRef<HTMLIFrameElement>>('frame');
  protected readonly win = inject(DesktopWindow);
  protected readonly i18n = useI18n();
  /** 游戏文档加载完了却没有桥接：显示失败面板。 */
  protected readonly missing = signal(false);
  /** 入口是随桌面发布的固定文件，不来自用户输入。 */
  protected readonly src = inject(DomSanitizer).bypassSecurityTrustResourceUrl(SALTLINE_ENTRY);
  protected readonly shielded = computed(() => this.wm.focused() !== this.win);

  constructor() {
    this.win.resourceState.set('pending');
    effect(() => this.bridge()?.setVisible(this.activity.visible(this.win)));
    const close = this.win.beforeClose.subscribe(() => this.bridge()?.setVisible(false));
    inject(DestroyRef).onDestroy(() => {
      this.unsubscribe?.();
      close.unsubscribe();
      this.bridge()?.setVisible(false);
    });
  }

  /** 激活层：窗口框架在捕获阶段已把窗口提到前台；等鼠标按下的默认焦点动作做完，再把键盘焦点交给游戏。 */
  protected activate(): void {
    setTimeout(() => this.focusGame());
  }

  /** 游戏文档加载完时窗口还在前台，就把键盘焦点交给它，打开即可用键盘操作。 */
  protected loaded(): void {
    const bridge = gameBridge(this.frame().nativeElement.contentWindow);
    if (bridge === undefined) return;
    this.unsubscribe?.();
    this.unsubscribe = undefined;
    this.bridge.set(bridge);
    this.missing.set(!bridge);
    if (!bridge) return this.fail();
    this.unsubscribe = bridge.subscribe((state, error) => {
      this.win.resourceState.set(state);
      this.win.resourceFailure.set(error);
    });
    if (this.wm.focused() === this.win) this.focusGame();
  }

  /** 重新载入游戏文档；src 属性重设一遍就会重新导航，失败落到的跨源错误页也一样。 */
  protected retry(): void {
    this.missing.set(false);
    this.win.resourceState.set('pending');
    this.win.resourceFailure.set(null);
    const frame = this.frame().nativeElement;
    frame.setAttribute('src', frame.src);
  }

  private fail(): void {
    this.win.resourceState.set('failed');
    this.win.resourceFailure.set(this.i18n.t('apps.saltline.notStarted'));
  }

  private focusGame(): void {
    this.frame().nativeElement.contentWindow?.focus();
  }
}
