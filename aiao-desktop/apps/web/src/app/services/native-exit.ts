import { InjectionToken } from '@angular/core';

export type NativeExitIntent = 'quit' | 'erase-workspace' | 'retain-workspace';

export interface NativeExitRequest {
  readonly id: number;
  readonly intent: NativeExitIntent;
}

/** 只有安装版注入宿主退出通道。 */
export interface NativeExitHost {
  listen(listener: (request: NativeExitRequest) => void): Promise<() => void>;
  pending(): Promise<NativeExitRequest | null>;
  resolve(request: number, approved: boolean): Promise<void>;
}

export type NativeDesktopExitHost = NativeExitHost & { request(intent?: NativeExitIntent): Promise<void> };

export const NATIVE_EXIT_HOST = new InjectionToken<NativeDesktopExitHost>('NATIVE_EXIT_HOST');

type QuitKeyEvent = Pick<
  KeyboardEvent,
  'key' | 'metaKey' | 'shiftKey' | 'ctrlKey' | 'altKey' | 'repeat' | 'preventDefault'
>;

/** 安装版的 ⌘Q 可能先到 WebView。交给宿主，保持与系统应用菜单相同的退出流程。 */
export function handleNativeQuitShortcut(
  event: QuitKeyEvent,
  host: Pick<NativeDesktopExitHost, 'request'> | null,
  report: (error: unknown) => void
): boolean {
  if (!host || !event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.key.toLowerCase() !== 'q')
    return false;
  event.preventDefault();
  if (!event.repeat) void host.request().catch(report);
  return true;
}

/** 先开始监听再读取待决请求，避免启动或重载期间丢掉宿主的退出通知。 */
export function connectNativeExit(
  host: NativeExitHost,
  approve: (exit: () => Promise<void>, intent: NativeExitIntent) => Promise<boolean>,
  report: (error: unknown) => void
): () => void {
  let detach: (() => void) | undefined;
  let stopped = false;
  let latest = 0;
  let retry = false;
  const receive = ({ id, intent }: NativeExitRequest): void => {
    if (stopped || id < latest || (id === latest && !retry)) return;
    latest = id;
    retry = false;
    const resolve = async (approved: boolean): Promise<void> => {
      if (!stopped) await host.resolve(id, approved);
    };
    void approve(() => resolve(true), intent)
      .then(approved => (approved ? undefined : resolve(false)))
      .catch((error: unknown) => {
        if (stopped) return;
        if (id === latest) retry = true;
        report(error);
      });
  };
  void host
    .listen(receive)
    .then(async unlisten => {
      if (stopped) return unlisten();
      detach = unlisten;
      const pending = await host.pending();
      if (pending !== null) receive(pending);
    })
    .catch((error: unknown) => {
      if (!stopped) report(error);
    });
  return () => {
    stopped = true;
    detach?.();
  };
}
