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
  timer?: ReturnType<typeof setInterval>;
  pending: boolean;
}

/**
 * 桌面侧 overlay 绑定登记：编码窗口每次 overlay 同步成功后报告配对的项目，
 * 这里向网关换发一次性宿主票据并推进绑定；Aiao Code 窗口的会话按项目订阅它。
 *
 * 多个编码窗口可能同时登记同一个项目（会话是环境级单例，配对算出来的项目相同）：按登记先后排队，
 * 最后登记的那份在换发票据；每个窗口的注销函数只撤下自己那份，撤下的正好在换发时，交给前一份接着换发，
 * 最后一份撤下才把绑定从 Aiao Code 侧撤下。
 */
@Service({ autoProvided: false })
export class OverlayBindings {
  private readonly entries = signal<readonly OverlayBinding[]>([]);
  /** 每个项目的登记，按先后排列；最后一份在换发票据。 */
  private readonly handles = new Map<string, readonly OverlayHandle[]>();

  readonly bindings = this.entries.asReadonly();

  /** 项目当前生效的绑定；没有配对时是 undefined。 */
  forProject(projectId: string) {
    return computed(() => this.entries().find(binding => binding.projectId === projectId));
  }

  /** 登记一个项目的绑定并由它换发票据（替换同项目当前在用的那份）；返回只撤下这份登记的注销函数。票据过期前自动换发。 */
  bind(input: OverlayBindingInput): () => void {
    const handle: OverlayHandle = { input, pending: false };
    this.handles.set(input.projectId, [...(this.handles.get(input.projectId) ?? []), handle]);
    this.activate(input.projectId);
    return () => this.release(handle);
  }

  /** 撤下一个项目的全部登记，并从 Aiao Code 侧撤下绑定。 */
  unbind(projectId: string): void {
    for (const item of this.handles.get(projectId) ?? []) clearInterval(item.timer);
    this.handles.delete(projectId);
    this.entries.update(rows => rows.filter(binding => binding.projectId !== projectId));
  }

  /** 撤下一份登记：已经撤下过的不再动；它正在换发时交给前一份，没有前一份就整体撤下。 */
  private release(handle: OverlayHandle): void {
    const { projectId } = handle.input;
    const handles = this.handles.get(projectId) ?? [];
    if (!handles.includes(handle)) return;
    const rest = handles.filter(item => item !== handle);
    if (rest.length === 0) return this.unbind(projectId);
    clearInterval(handle.timer);
    this.handles.set(projectId, rest);
    if (handles.at(-1) === handle) this.activate(projectId);
  }

  /** 由项目最后一份登记换发票据：旧票据来自别的登记，撤下重换。 */
  private activate(projectId: string): void {
    const handles = this.handles.get(projectId) ?? [];
    for (const item of handles) clearInterval(item.timer);
    const handle = handles.at(-1);
    if (!handle) return;
    this.entries.update(rows => rows.filter(binding => binding.projectId !== projectId));
    handle.timer = setInterval(() => this.renew(handle), RENEW_INTERVAL_MS);
    this.renew(handle);
  }

  private current(projectId: string): OverlayHandle | undefined {
    return this.handles.get(projectId)?.at(-1);
  }

  private renew(handle: OverlayHandle): void {
    if (handle.pending || this.current(handle.input.projectId) !== handle) return;
    const current = this.entries().find(binding => binding.projectId === handle.input.projectId);
    if (current && current.expiresAt - Date.now() > RENEW_BEFORE_MS) return;
    handle.pending = true;
    void handle.input
      .issue()
      .then(({ token, expiresAt }) => {
        handle.pending = false;
        /* 换发期间被注销或被后来的登记接替的那份不再推进。 */
        if (this.current(handle.input.projectId) !== handle) return;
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
