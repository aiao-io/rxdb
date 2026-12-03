import { addAbortListener } from 'node:events';
import { WebSocket, WebSocketServer } from 'ws';
import { shellChannel } from './shell-channel.mjs';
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
function connect(socket, authorize, config, writer, terminal) {
  let lease;
  let shell;
  let listener;
  function send(event) {
    if (socket.readyState !== WebSocket.OPEN || lease?.aborted) return;
    if (socket.bufferedAmount > 128 * 1024) return stop();
    socket.send(JSON.stringify(event));
  }
  function createChannel() {
    const next = turnChannel(config, event => {
      if (channel === next) send(event);
    });
    return next;
  }
  let channel = config.codingDisabled ? undefined : createChannel();
  const retiring = new Set();
  const cancel = recover => Promise.all([channel?.cancel(), shell?.disconnect(recover), ...retiring]);
  function detachCoding() {
    const previous = channel;
    if (!previous) return;
    channel = createChannel();
    const done = previous.cancel();
    if (!done) return;
    retiring.add(done);
    void done.then(
      () => retiring.delete(done),
      () => retiring.delete(done)
    );
  }
  function stop() {
    if (writer.socket === socket) writer.socket = null;
    void cancel(false);
    socket.close(1008);
  }
  const timeout = setTimeout(stop, 5000).unref();
  socket.on('message', (bytes, binary) => {
    const frame = decode(bytes, binary);
    if (!frame || socket.readyState !== WebSocket.OPEN) return stop();
    if (lease?.aborted) return stop();
    if (lease) {
      if (shell.command(frame)) return;
      if (!channel) return send({ kind: 'error', reason: 'coding_disabled' });
      if (frame.kind === 'coding_detach') return detachCoding();
      if (retiring.size) return send({ kind: 'error', reason: 'turn_active' });
      channel.command(frame);
      return;
    }
    lease = frame.kind === 'auth' && authorize(frame.token);
    if (!lease || writer.socket) return stop();
    writer.socket = socket;
    shell = terminal.connect(send, lease);
    clearTimeout(timeout);
    listener = addAbortListener(lease, stop);
    socket.send(
      JSON.stringify({
        kind: 'ready',
        ...(config.capture && { overlaySync: true }),
        ...(config.readRepository && { repositoryInspection: true }),
        ...(config.historyRetained && { historyRetained: true }),
        ...(config.shellRuntime && { isolatedShell: true }),
        ...(config.codingDisabled && { codingDisabled: true })
      })
    );
  });
  socket.on('error', () => socket.terminate());
  return new Promise(resolve =>
    socket.once('close', async code => {
      clearTimeout(timeout);
      listener?.[Symbol.dispose]();
      if (writer.socket === socket) writer.socket = null;
      await cancel(code === 1006);
      resolve();
    })
  );
}

export function attachChat(server, allowed, authorize, config) {
  const sockets = new WebSocketServer({ noServer: true, maxPayload: 32 * 1024, perMessageDeflate: false });
  const writer = { socket: null };
  const shell = shellChannel(config?.shellRuntime);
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
      const closed = connect(client, authorize, config, writer, shell);
      clients.add(closed);
      void closed.finally(() => clients.delete(closed));
    });
  });
  return async () => {
    for (const socket of sockets.clients) socket.terminate();
    sockets.close();
    await Promise.all([shell.close(), ...clients]);
  };
}
