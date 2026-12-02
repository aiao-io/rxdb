import { addAbortListener } from 'node:events';
import { WebSocket, WebSocketServer } from 'ws';
import { turnChannel } from './turn-channel.mjs';

function decode(bytes, binary) {
  if (binary) return null;
  try {
    const value = JSON.parse(bytes.toString('utf8'));
    return typeof value?.kind === 'string' ? value : null;
  } catch {
    return null;
  }
}

/** 接受一次认证帧；失去配对、关闭窗口或撤销后，挂起的问题与模型请求一起终止。 */
function connect(socket, authorize, config, writer) {
  let lease;
  let listener;
  const channel = turnChannel(config, event => {
    if (socket.readyState !== WebSocket.OPEN || lease?.aborted) return;
    if (socket.bufferedAmount > 128 * 1024) return stop();
    socket.send(JSON.stringify(event));
  });
  function stop() {
    if (writer.socket === socket) writer.socket = null;
    channel.cancel();
    socket.close(1008);
  }
  const timeout = setTimeout(stop, 5000).unref();
  socket.on('message', (bytes, binary) => {
    const frame = decode(bytes, binary);
    if (!frame || socket.readyState !== WebSocket.OPEN) return stop();
    if (lease) return lease.aborted ? stop() : channel.command(frame);
    lease = frame.kind === 'auth' && authorize(frame.token);
    if (!lease || writer.socket) return stop();
    writer.socket = socket;
    clearTimeout(timeout);
    listener = addAbortListener(lease, stop);
    socket.send(JSON.stringify({ kind: 'ready', ...(config.capture && { overlaySync: true }), ...(config.readRepository && { repositoryInspection: true }), ...(config.historyRetained && { historyRetained: true }) }));
  });
  socket.on('error', () => socket.terminate());
  return new Promise(resolve =>
    socket.once('close', async () => {
      clearTimeout(timeout);
      listener?.[Symbol.dispose]();
      if (writer.socket === socket) writer.socket = null;
      await channel.cancel();
      resolve();
    })
  );
}

export function attachChat(server, allowed, authorize, config) {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024, perMessageDeflate: false });
  const writer = { socket: null };
  const clients = new Set();
  server.on('upgrade', (req, socket, head) => {
    if (
      !config ||
      req.url !== '/chat' ||
      !allowed(req) ||
      req.headers['sec-websocket-protocol'] ||
      sockets.clients.size >= 8
    ) {
      socket.end('HTTP/1.1 403 Forbidden\r\nConnection: close\r\nContent-Length: 0\r\n\r\n');
      return;
    }
    sockets.handleUpgrade(req, socket, head, client => {
      const closed = connect(client, authorize, config, writer);
      clients.add(closed);
      void closed.finally(() => clients.delete(closed));
    });
  });
  return async () => {
    for (const socket of sockets.clients) socket.terminate();
    sockets.close();
    await Promise.all(clients);
  };
}
