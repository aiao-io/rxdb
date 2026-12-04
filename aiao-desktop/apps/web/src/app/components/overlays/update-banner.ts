import { useI18n } from '@aiao/rxdb-i18n-angular';
import { Component, inject } from '@angular/core';

import { WebUpdate } from '../../services/web-update';

/**
 * 网页版更新横幅：ngsw 装好新版本后常驻显示，直到用户点「重新启动」。
 * 位置与通知横幅栈同角、z-index 更高——更新提醒罕见且常驻，出现时盖过会自动消失的应用横幅。
 * 样式内联，不依赖全局样式表；与通知横幅同一套玻璃卡片变量。
 */
@Component({
  selector: 'app-update-banner',
  host: {
    style: 'position: fixed; top: calc(var(--mb-h) + 10px); right: 10px; z-index: 981; pointer-events: none;'
  },
  template: `
    @if (update.updateReady()) {
      <div class="ub" data-update-banner role="status">
        <span class="ub-txt">
          <b data-update-title>{{ i18n.t('shell.update.readyTitle') }}</b>
          <span class="ub-body" data-update-body>{{ i18n.t('shell.update.readyBody') }}</span>
        </span>
        <button class="ub-restart" (click)="update.restart()" data-update-restart type="button">
          {{ i18n.t('shell.update.restart') }}
        </button>
      </div>
    }
  `,
  styles: `
    .ub {
      pointer-events: auto;
      width: 344px;
      display: flex;
      align-items: center;
      gap: 10px;
      padding: 10px 12px;
      border: 0.5px solid var(--glass-dock-edge);
      border-radius: 16px;
      background: color-mix(in srgb, var(--win-2) 92%, transparent);
      color: var(--txt);
      box-shadow: 0 12px 32px -8px rgba(0, 0, 0, 0.35);
      -webkit-backdrop-filter: blur(30px) saturate(1.6);
      backdrop-filter: blur(30px) saturate(1.6);
      animation: ub-in 0.24s cubic-bezier(0.22, 1, 0.36, 1);
    }
    @keyframes ub-in {
      from {
        opacity: 0;
        transform: translateX(28px);
      }
      to {
        opacity: 1;
        transform: none;
      }
    }
    .ub-txt {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: 13px;
    }
    .ub-body {
      color: var(--txt-2);
      font-size: 12px;
    }
    .ub-restart {
      flex: none;
      border: none;
      border-radius: 8px;
      padding: 5px 12px;
      background: var(--sel);
      color: var(--on-accent);
      font: inherit;
      font-size: 13px;
      font-weight: 500;
      cursor: pointer;
    }
    .ub-restart:focus-visible {
      outline: 2px solid var(--sel);
      outline-offset: 2px;
    }
  `
})
export class UpdateBanner {
  protected readonly update = inject(WebUpdate);
  protected readonly i18n = useI18n();
}
