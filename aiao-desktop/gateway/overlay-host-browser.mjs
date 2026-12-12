import { serveOverlayHostPort } from './overlay-host-port.mjs';

export const OVERLAY_HOST_READY = 'aiao-overlay-host:ready';
export const OVERLAY_HOST_CONNECT = 'aiao-overlay-host:connect';

/** 宿主页与工作台父文档的握手消息形状；跨窗口消息来自任意页面，先判断再使用。 */
export const isOverlayHostMessage = (data, type) => typeof data === 'object' && data !== null && data.type === type;

function gatewaySocket(ticket) {
  const protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
  const socket = new WebSocket(`${protocol}//${location.host}/chat`);
  let pending;
  let closed;
  let settled;
  const closeListeners = new Set();
  const ready = new Promise((resolve, reject) => {
    socket.onopen = () => socket.send(JSON.stringify({ kind: 'auth_host', token: ticket }));
    socket.onerror = () => reject(new Error('Gateway unreachable'));
    socket.onclose = () => {
      /* 网关在 ready 之前关掉连接时，把悬空的等待转成明确失败，避免宿主页永远挂起。 */
      if (!settled) reject(new Error('Gateway closed before ready'));
      settled = true;
      closed = true;
      pending?.(null);
      pending = undefined;
      for (const listener of closeListeners) listener();
    };
    socket.onmessage = ({ data }) => {
      let frame;
      try {
        frame = JSON.parse(data);
      } catch {
        settled = true;
        return reject(new Error('Invalid gateway frame'));
      }
      if (pending) {
        pending(frame);
        pending = undefined;
        return;
      }
      if (frame.kind === 'ready' && frame.overlayHost === true) {
        settled = true;
        resolve({ workbenchOrigin: frame.workbenchOrigin, repository: frame.repository });
      } else {
        settled = true;
        reject(new Error('Ticket rejected'));
      }
    };
  });
  return {
    ready,
    request(frame) {
      if (closed || socket.readyState !== WebSocket.OPEN) return Promise.reject(new Error('Gateway disconnected'));
      socket.send(JSON.stringify(frame));
      return new Promise((resolve, reject) => {
        pending = resolve;
        setTimeout(() => {
          if (pending === resolve) {
            pending = undefined;
            reject(new Error('Gateway timeout'));
          }
        }, 30_000);
      });
    },
    onClose(listener) {
      closeListeners.add(listener);
    },
    close() {
      socket.close();
    }
  };
}

/** 宿主页入口：与工作台父文档握手，凭一次性票据接入网关，把 overlay 协议挂到私有端口上。 */
export function bootOverlayHost(parent = window.parent) {
  const handshake = event => {
    if (event.source !== parent || !isOverlayHostMessage(event.data, OVERLAY_HOST_CONNECT)) return;
    window.removeEventListener('message', handshake);
    const port = event.ports?.[0];
    if (!port) return;
    serveOverlayHostPort({
      port,
      parentOrigin: event.origin,
      connect: gatewaySocket
    });
  };
  window.addEventListener('message', handshake);
  parent.postMessage({ type: OVERLAY_HOST_READY }, '*');
}
