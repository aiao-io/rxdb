import { once } from 'node:events';
import { createServer } from 'node:http';
import { attachChat } from './chat-socket.mjs';
import { createPairing } from './pairing.mjs';
import { tlsServer } from './tls-listener.mjs';

function respond(res, status, body) {
  if (body) res.setHeader('Content-Type', 'application/json');
  res.writeHead(status).end(body && JSON.stringify(body));
}

/** 回环配对与会话探测；仅操作者提供模型配置时允许聊天。 */
export async function startLoopback(origin, config) {
  return startGateway(origin, config);
}

export async function startGateway(origin, config, tls) {
  const pairing = createPairing(origin);
  const host = tls?.host ?? '127.0.0.1';
  const endpoint = () => new URL(`${tls ? 'https' : 'http'}://${host}:${server.address().port}`);
  const allowed = req => req.headers.host === endpoint().host && req.headers.origin === origin;
  const handler = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Vary', 'Origin');
    if (!allowed(req)) {
      return respond(res, 403);
    }
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.url !== '/pair' && req.url !== '/session') return respond(res, 404);
    const method = req.url === '/pair' ? 'POST' : 'GET';
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', method);
      res.setHeader('Access-Control-Allow-Headers', 'Authorization');
      return respond(res, 204);
    }
    if (req.method !== method) return respond(res, 405);
    const bearer = /^Bearer ([\w-]{43})$/u.exec(req.headers.authorization ?? '')?.[1];
    if (req.url === '/session') {
      if (!pairing.accepts(origin, bearer)) return respond(res, 401);
      res.setHeader('Aiao-Gateway-Time', Date.now());
      res.setHeader('Access-Control-Expose-Headers', 'Aiao-Gateway-Time');
      return respond(res, 200);
    }
    const token = pairing.exchange(origin, bearer);
    return token ? respond(res, 200, { token }) : respond(res, 401);
  };
  const options = { maxHeaderSize: 4096, requestTimeout: 5000 };
  const server = tls ? await tlsServer(origin, tls, options, handler) : createServer(options, handler);
  const closeChat = attachChat(server, allowed, token => pairing.lease(origin, token), config);
  server.listen(tls?.port ?? 0, host);
  await once(server, 'listening');
  return {
    url: endpoint().origin,
    issue: pairing.issue,
    revoke: pairing.revoke,
    async close() {
      pairing.revoke();
      await Promise.all([closeChat(), server[Symbol.asyncDispose]()]);
    }
  };
}
