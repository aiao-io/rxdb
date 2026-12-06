import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  Component,
  ElementRef,
  InjectionToken,
  Signal,
  afterNextRender,
  inject,
  signal,
  viewChild
} from '@angular/core';
import { STARTUP_WALLPAPER } from './app/shared/startup-wallpaper';
import { USER_PROFILE } from './app/shared/user-profile';

export const STARTUP_LOGIN = new InjectionToken<() => void>('Startup login');
export const STARTUP_ERROR = new InjectionToken<Signal<boolean>>('Startup error');

@Component({
  selector: 'app-startup-shell',
  imports: [NgOptimizedImage],
  template: `
    <!-- 启动时聚焦对话框，按 Tab 可聚焦登录按钮。 -->
    <div
      id="lock"
      #dialog
      [attr.aria-label]="labels.login"
      [attr.lang]="locale"
      (click)="logIn()"
      (keydown.enter)="logInFromDialog($event)"
      (keydown.escape)="logIn()"
      (keydown.space)="logInFromDialog($event)"
      aria-modal="true"
      data-on="1"
      role="dialog"
      tabindex="-1"
    >
      <div class="lk-wall startup-wall" aria-hidden="true">
        @if (showWallpaper()) {
          <img [src]="wallpaperThumbnail()" alt="" decoding="async" fetchpriority="low" />
        }
      </div>
      <div class="lk-top">
        <div class="lk-date">{{ date }}</div>
        <div class="lk-time">{{ time }}</div>
      </div>
      <div class="lk-user">
        <img class="lk-av" [ngSrc]="profile.avatar" alt="" data-av height="74" loading="eager" width="74" />
        <div class="lk-name">{{ profile.name }}</div>
        @if (submitted() && failed()) {
          <div class="lk-hint" role="alert">{{ labels.error }}</div>
          <button (click)="retry()" tabindex="0" type="button">{{ labels.retry }}</button>
        } @else {
          <button class="lk-pw" [attr.aria-label]="labels.login" tabindex="0" type="button">
            <span>{{ labels.password }}</span>
            <i aria-hidden="true"></i>
          </button>
          <div class="lk-hint" role="status">{{ submitted() ? labels.preparing : labels.hint }}</div>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      position: fixed;
      inset: 0;
      z-index: 9998;
      font:
        14px system-ui,
        sans-serif;
      --e-out: ease-out;
      --cur-arrow: default;
      --cur-hand: pointer;
    }
    .startup-wall {
      background: radial-gradient(ellipse at 62% 20%, #65465f, #262c50 54%, #101b32 85%);
    }
    .startup-wall img {
      display: block;
      width: 100%;
      height: 100%;
      object-fit: cover;
      pointer-events: none;
    }
    #lock:focus-visible {
      outline: none;
    }
    .lk-pw {
      appearance: none;
      border: 0;
      padding: 0;
      font-family: inherit;
      cursor: inherit;
    }
    .lk-pw:focus-visible {
      outline: 2px solid #9dceff;
      outline-offset: 4px;
    }
  `
})
export class StartupShell {
  private readonly document = inject(DOCUMENT);
  private readonly requestLogin = inject(STARTUP_LOGIN);
  private readonly dialog = viewChild.required<ElementRef<HTMLElement>>('dialog');
  protected readonly failed = inject(STARTUP_ERROR);
  protected readonly submitted = signal(false);
  protected readonly showWallpaper = signal(false);
  protected readonly wallpaperThumbnail = inject(STARTUP_WALLPAPER).thumbnail;
  protected readonly profile = USER_PROFILE;
  protected readonly locale = /^zh(?:-|$)/iu.test(navigator.language) ? 'zh-Hans' : 'en';
  protected readonly labels =
    this.locale === 'zh-Hans' ?
      {
        login: `以 ${USER_PROFILE.name} 身份登录`,
        password: '输入密码',
        hint: '点按以登录',
        preparing: '正在准备桌面…',
        error: '无法启动桌面',
        retry: '重试启动'
      }
    : {
        login: `Log in as ${USER_PROFILE.name}`,
        password: 'Enter Password',
        hint: 'Click to log in',
        preparing: 'Preparing your desktop…',
        error: 'Aiao Desktop could not start',
        retry: 'Retry startup'
      };
  protected readonly date = new Intl.DateTimeFormat(this.locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric'
  }).format();
  protected readonly time = new Intl.DateTimeFormat(this.locale, { hour: 'numeric', minute: '2-digit' }).format();

  constructor() {
    afterNextRender(() => {
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          this.document.getElementById('boot-splash')?.remove();
          this.dialog().nativeElement.focus();
          this.showWallpaper.set(true);
        })
      );
    });
  }

  protected logInFromDialog(event: Event): void {
    if (event.target !== event.currentTarget) return;
    event.preventDefault();
    this.logIn();
  }

  protected logIn(): void {
    if (this.submitted()) return;
    this.submitted.set(true);
    this.requestLogin();
  }

  protected retry(): void {
    this.document.location.reload();
  }
}
