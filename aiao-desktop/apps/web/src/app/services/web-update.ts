import { DOCUMENT } from '@angular/common';
import { Service, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { SwUpdate } from '@angular/service-worker';

/**
 * 网页版的版本更新提醒：ngsw 检出并装好新版本（VERSION_READY）时置位 {@link updateReady}，
 * 由更新横幅提示用户重启；重启先请求接管新 SW，再刷新页面。
 * Tauri 安装版与开发环境里 SW 未启用（`isEnabled` 为 false），本服务不订阅、永不置位——原生版走自己的更新面板。
 */
@Service({ autoProvided: false })
export class WebUpdate {
  private readonly swUpdate = inject(SwUpdate);
  private readonly document = inject(DOCUMENT);
  private readonly updateReadyState = signal(false);

  /** 新版本已就绪：更新横幅据此显示。 */
  readonly updateReady = this.updateReadyState.asReadonly();

  constructor() {
    if (!this.swUpdate.isEnabled) return;
    this.swUpdate.versionUpdates.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event.type === 'VERSION_READY') this.updateReadyState.set(true);
    });
  }

  /**
   * 重启到新版本：请求接管新 SW 后刷新页面；接管失败也照常刷新——
   * 刷新后的导航由 ngsw 继续装新版本，不会停在半更新状态。
   */
  restart(): void {
    void this.swUpdate.activateUpdate().catch(() => undefined);
    this.document.defaultView?.location.reload();
  }
}
