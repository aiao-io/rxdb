import { once } from 'node:events';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { attachChat } from './chat-socket.mjs';
import { createHostTickets } from './host-tickets.mjs';
import { createPairing } from './pairing.mjs';
import { tlsServer } from './tls-listener.mjs';

const hostPage = readFileSync(new URL('./overlay-host.html', import.meta.url), 'utf8');
/* 宿主页按协议路径提供脚本：/overlay-host.js 对应浏览器入口模块，其余模块保持文件名。 */
const hostModules = new Map(
  Object.entries({
    '/overlay-host.js': 'overlay-host-browser.mjs',
    '/overlay-host-port.mjs': 'overlay-host-port.mjs',
    '/overlay-limits.mjs': 'overlay-limits.mjs'
  }).map(([route, file]) => [route, readFileSync(new URL(`./${file}`, import.meta.url), 'utf8')])
);

function respond(res, status, body) {
  if (body) res.setHeader('Content-Type', 'application/json');
  res.writeHead(status).end(body && JSON.stringify(body));
}

/** 回环配对与会话探测；仅操作者提供模型配置时允许聊天。 */
export async function startLoopback(origin, config) {
  return startGateway(origin, config);
}

export async function startGateway(origin, config, tls) {
  const pairing = createPairing(origin, Date.now, config?.pairingCode);
  const host = tls?.host ?? '127.0.0.1';
  const endpoint = () => new URL(`${tls ? 'https' : 'http'}://${host}:${server.address().port}`);
  const hostMatches = req => req.headers.host === endpoint().host;
  const allowed = req => hostMatches(req) && req.headers.origin === origin;
  const handler = (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Vary', 'Origin');
    /* 宿主页与脚本只按 Host 放行：iframe 导航不带 Origin，脚本加载不带 CORS。内容不含凭据。 */
    if (req.url === '/overlay-host.html' || hostModules.has(req.url)) {
      if (!hostMatches(req)) return respond(res, 403);
      /* 工作台页面带 COEP require-corp：跨源嵌入的文档需同时声明 CORP 与 COEP credentialless 才放行。 */
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
      if (req.url !== '/overlay-host.html')
        return res.setHeader('Content-Type', 'text/javascript').writeHead(200).end(hostModules.get(req.url));
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      return res.writeHead(200).end(hostPage);
    }
    if (!allowed(req)) return respond(res, 403);
    res.setHeader('Access-Control-Allow-Origin', origin);
    if (req.url !== '/pair' && req.url !== '/session') return respond(res, 404);
    const method = req.url === '/pair' ? 'POST' : 'GET';
    if (req.method === 'OPTIONS') {
      res.setHeader('Access-Control-Allow-Methods', method);
      res.setHeader('Access-Control-Allow-Headers', 'Authorization');
      return respond(res, 204);
    }
    if (req.method !== method) return respond(res, 405);
    const length = req.url === '/pair' && config?.pairingCode ? /^Bearer ([\w-]{8,64})$/u : /^Bearer ([\w-]{43})$/u;
    const bearer = length.exec(req.headers.authorization ?? '')?.[1];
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
  const tickets = createHostTickets();
  const closeChat = attachChat(
    server,
    req => allowed(req) || (hostMatches(req) && req.headers.origin === endpoint().origin),
    token => pairing.lease(origin, token),
    config && { ...config, hostTickets: tickets, authorizeHost: token => tickets.consume(token) }
  );
  server.listen(tls?.port ?? config?.loopbackPort ?? 0, host);
  await once(server, 'listening');
  return {
    url: endpoint().origin,
    issue: pairing.issue,
    revoke: pairing.revoke,
    async close() {
      pairing.revoke();
      tickets.clear();
      await Promise.all([closeChat(), server[Symbol.asyncDispose]()]);
    }
  };
}
