import type { Page } from '@playwright/test';

/** 实时通道里改变空间状态的事件：静音期间不转给页面（心跳与回执照转，连接不断、不触发重连后的重算）。 */
const signalEvents = new Set(['broadcast', 'postgres_changes']);

/** 一帧实时消息的事件名：协议 2.0 是 `[join_ref, ref, topic, event, payload]`，1.0 是带 `event` 的对象；二进制帧读不出。 */
function eventOf(message: string | Buffer): string | null {
  if (typeof message !== 'string') return null;
  const frame = JSON.parse(message) as unknown;
  if (Array.isArray(frame)) return typeof frame[3] === 'string' ? frame[3] : null;
  const event = (frame as { event?: unknown } | null)?.event;
  return typeof event === 'string' ? event : null;
}

/**
 * 让页面「还没检查到」云端的变化（ADMIN-US-232 AC#1 的现场）：在页面连上 Supabase Realtime 之前接管它的 WebSocket，照常转发，
 * `mute()` 之后丢掉服务端发来的状态事件（广播与表变更）与读不出事件名的二进制帧，心跳与回执照转，连接不断。页面自己发起的读取
 * （命令之后的重读、检查更新）不受影响。要在登录之前调用。
 * @returns `mute` 开始丢、`unmute` 恢复转发
 */
export async function holdRealtime(page: Page) {
  let muted = false;
  await page.routeWebSocket(/\/realtime\/v1\/websocket/, socket => {
    const server = socket.connectToServer();
    server.onMessage(message => {
      const event = eventOf(message);
      if (muted && (event === null || signalEvents.has(event))) return;
      socket.send(message);
    });
  });
  return {
    mute: () => void (muted = true),
    unmute: () => void (muted = false)
  };
}
