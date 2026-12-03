import { computed, Service, signal } from '@angular/core';

/** 换发宿主票据的输入：由编码窗口在 overlay 同步成功后提供。 */
export interface OverlayBindingInput {
  /** 与远程工作树配对的本地 GitHub 工作台项目。 */
  readonly projectId: string;
  /** 已配对网关的精确来源；宿主页地址由它派生。 */
  readonly gatewayOrigin: string;
  /** 工作台的来源：票据只接受来自这个来源的宿主页父窗口。 */
  readonly workbenchOrigin: string;
  /** 向当前配对网关换发一次性宿主票据。 */
  issue(): Promise<{ token: string; expiresAt: number }>;
}

/** 推给 Aiao Code 的 overlay 回显绑定（对应 Orbit 的 DesktopOverlayBinding）。 */
export interface OverlayBinding {
  readonly projectId: string;
  readonly hostPageUrl: string;
  readonly ticket: string;
  readonly ticketOrigin: string;
  readonly expiresAt: number;
}

/** 票据剩余时间低于这个值就提前换发，避免工作台在握手途中遇到过期票据。 */
const RENEW_BEFORE_MS = 30_000;
const RENEW_INTERVAL_MS = 10_000;

interface OverlayHandle {
  readonly input: OverlayBindingInput;
  readonly timer: ReturnType<typeof setInterval>;
  pending: boolean;
}

/**
 * 桌面侧 overlay 绑定登记：编码窗口每次 overlay 同步成功后报告配对的项目，
 * 这里向网关换发一次性宿主票据并推进绑定；Aiao Code 窗口的会话按项目订阅它。
 */
@Service({ autoProvided: false })
export class OverlayBindings {
  private readonly entries = signal<readonly OverlayBinding[]>([]);
  private readonly handles = new Map<string, OverlayHandle>();

  readonly bindings = this.entries.asReadonly();

  /** 项目当前生效的绑定；没有配对时是 undefined。 */
  forProject(projectId: string) {
    return computed(() => this.entries().find(binding => binding.projectId === projectId));
  }

  /** 登记（替换）一个项目的绑定；返回注销函数。票据过期前自动换发。 */
  bind(input: OverlayBindingInput): () => void {
    this.unbind(input.projectId);
    const handle: OverlayHandle = {
      input,
      timer: setInterval(() => this.renew(handle), RENEW_INTERVAL_MS),
      pending: false
    };
    this.handles.set(input.projectId, handle);
    this.renew(handle);
    return () => this.unbind(input.projectId);
  }

  /** 取消绑定并从 Aiao Code 侧撤下。 */
  unbind(projectId: string): void {
    const handle = this.handles.get(projectId);
    if (!handle) return;
    clearInterval(handle.timer);
    this.handles.delete(projectId);
    this.entries.update(rows => rows.filter(binding => binding.projectId !== projectId));
  }

  private renew(handle: OverlayHandle): void {
    if (handle.pending || !this.handles.get(handle.input.projectId)) return;
    const current = this.entries().find(binding => binding.projectId === handle.input.projectId);
    if (current && current.expiresAt - Date.now() > RENEW_BEFORE_MS) return;
    handle.pending = true;
    void handle.input
      .issue()
      .then(({ token, expiresAt }) => {
        handle.pending = false;
        /* 换发期间被注销的绑定不再推进。 */
        if (this.handles.get(handle.input.projectId) !== handle) return;
        this.entries.update(rows => [
          ...rows.filter(binding => binding.projectId !== handle.input.projectId),
          {
            projectId: handle.input.projectId,
            hostPageUrl: `${handle.input.gatewayOrigin}/overlay-host.html`,
            ticket: token,
            ticketOrigin: handle.input.workbenchOrigin,
            expiresAt
          }
        ]);
      })
      .catch(error => {
        handle.pending = false;
        /* 换发失败会随下次定时重试，但失败原因值得留下：静默循环让宿主页接入问题无从排查。 */
        console.warn('Overlay binding ticket issue failed', error);
      });
  }
}
