import { timingSafeEqual } from 'node:crypto';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { validateConfig, type Config } from './config.mjs';

export interface Status {
  phase: 'ready' | 'error' | 'unconfigured';
  endpoint: string | null;
  config: Config;
  restartRequired: boolean;
  modelConfigured: boolean;
  problem?: string;
}

interface Admin {
  token: string;
  port: number;
  status(): Status;
  save(config: Config): Promise<void>;
  issue(): { code: string; expiresIn: number | null } | undefined;
  revoke(): void;
}

const assets = {
  '/': ['index.html', 'text/html'],
  '/app.mjs': ['app.mjs', 'text/javascript'],
  '/style.css': ['style.css', 'text/css']
} as const;

function reply(res: ServerResponse, status: number, value?: unknown): void {
  if (value !== undefined) res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.writeHead(status).end(value === undefined ? undefined : JSON.stringify(value));
}

async function readConfig(req: IncomingMessage): Promise<Config> {
  if (req.headers['content-type'] !== 'application/json') throw new Error('Expected JSON.');
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    bytes += chunk.length;
    if (bytes > 8192) {
      req.resume();
      throw new Error('Config exceeds 8 KiB.');
    }
    chunks.push(chunk);
  }
  try {
    return validateConfig(JSON.parse(Buffer.concat(chunks).toString('utf8')));
  } catch (error) {
    if (error instanceof SyntaxError) throw new Error('Invalid JSON.', { cause: error });
    throw error;
  }
}

async function handleApi(req: IncomingMessage, res: ServerResponse, admin: Admin): Promise<void> {
  const method = req.method;
  if (req.url === '/api/status' && method === 'GET') return reply(res, 200, admin.status());
  if (req.url === '/api/config' && method === 'PUT') {
    const config = await readConfig(req).catch((error: Error) => {
      reply(res, 400, { error: error.message });
      return undefined;
    });
    if (!config) return;
    await admin.save(config);
    return reply(res, 204);
  }
  if (req.url === '/api/pairing' && method === 'POST') {
    const pairing = admin.issue();
    if (pairing) return reply(res, 200, pairing);
    return reply(res, 409, { error: 'Start the coding gateway before issuing a code.' });
  }
  if (req.url === '/api/pairing' && method === 'DELETE') {
    admin.revoke();
    return reply(res, 204);
  }
  reply(res, 404);
}

/** 独立回环监听器只接受本机 Host、同源写操作和操作者凭据。 */
export async function startAdmin(admin: Admin) {
  const staticFiles = new Map(
    await Promise.all(
      Object.entries(assets).map(
        async ([route, [file, mime]]) =>
          [route, { mime, body: await readFile(new URL(`./web/${file}`, import.meta.url)) }] as const
      )
    )
  );
  const expectedAuth = Buffer.from(`Bearer ${admin.token}`);
  const server = createServer({ maxHeaderSize: 4096, requestTimeout: 5000, headersTimeout: 5000 }, (req, res) => {
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
    );
    const host = `127.0.0.1:${(server.address() as AddressInfo).port}`;
    if (req.headers.host !== host) return reply(res, 403);
    const asset = staticFiles.get(req.url ?? '');
    if (asset && req.method === 'GET') {
      res.setHeader('Content-Type', `${asset.mime}; charset=utf-8`);
      res.writeHead(200).end(asset.body);
      return;
    }
    if (!req.url?.startsWith('/api/')) return reply(res, 404);
    const origin = req.headers.origin;
    if ((req.method !== 'GET' || origin !== undefined) && origin !== `http://${host}`) return reply(res, 403);
    const presented = Buffer.from(req.headers.authorization ?? '');
    if (presented.length !== expectedAuth.length || !timingSafeEqual(presented, expectedAuth)) return reply(res, 401);
    void handleApi(req, res, admin).catch(() => reply(res, 500, { error: 'Could not complete the request.' }));
  });
  server.listen(admin.port, '127.0.0.1');
  await once(server, 'listening');
  const url = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  return { url, close: () => server[Symbol.asyncDispose]() };
}
