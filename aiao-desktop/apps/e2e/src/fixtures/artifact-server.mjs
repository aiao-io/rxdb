import { createReadStream, existsSync, statSync } from 'node:fs';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { createServer as createHttpsServer } from 'node:https';
import { extname, join, normalize } from 'node:path';
import { brotliCompressSync, constants } from 'node:zlib';

export const contentTypes = {
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.wasm': 'application/wasm'
};

/**
 * 跨源隔离所需的两个响应头（D-05）。集成应用的夹具服务器只带它们：桌面要把集成应用嵌进 iframe，
 * 不能带下面的防嵌入响应头。
 */
export const isolationHeaders = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp'
};

/**
 * 桌面自己的整套托管响应头：跨源隔离（D-05）加防嵌入（D-16），与生产 `public/_headers` 的 `/*` 规则一致。
 * `scripts/deploy/config.spec.mjs` 校验它与 `deployConfig.requiredHeaders` 相同。
 */
export const desktopHeaders = { ...isolationHeaders, 'X-Frame-Options': 'SAMEORIGIN' };

/** 已解码的请求路径；地址畸形（如 `/%zz`）时返回 `undefined`，由调用方回 400。 */
function requestPathOf(request) {
  try {
    return decodeURIComponent(new URL(request.url ?? '/', 'http://localhost').pathname);
  } catch {
    return undefined;
  }
}

const compressible = new Set(['.html', '.css', '.js', '.mjs', '.json', '.wasm', '.svg', '.webmanifest']);

async function brotliFiles(root) {
  const files = await readdir(root, { recursive: true, withFileTypes: true });
  const encoded = new Map();
  for (const file of files) {
    if (!file.isFile() || !compressible.has(extname(file.name))) continue;
    const path = join(file.parentPath, file.name);
    const bytes = await readFile(path);
    const br = brotliCompressSync(bytes, { params: { [constants.BROTLI_PARAM_QUALITY]: 6 } });
    if (br.length < bytes.length) encoded.set(path, br);
  }
  return encoded;
}

function acceptsBrotli(value = '') {
  return value.split(',').some(item => {
    const [name, quality = 'q=1'] = item
      .toLowerCase()
      .split(';')
      .map(part => part.trim());
    return name === 'br' && Number(quality.slice(2)) > 0;
  });
}

/**
 * 只监听 127.0.0.1 的静态服务器，托管一份构建产物（ADESK-US-008 的「新旧产物服务器」夹具）。
 *
 * `switchTo(目录)` 在**不换端口**的前提下换一份产物：来源（Origin）不变，浏览器里按来源隔离的
 * OPFS、IndexedDB 与 localStorage 因此保留，刷新后加载到新产物。旧库升级验收（ADESK-US-106）靠它
 * 先用旧产物建库、再换新产物打开。`port` 省略时由系统分配；重启同一个服务器要沿用端口，传上一次的 `port`。
 *
 * `headers` 默认是桌面的整套托管响应头 {@link desktopHeaders}；托管集成应用的夹具要显式传入自己的（不带防嵌入）。
 *
 * @param {{ root: string, port?: number, brotli?: boolean, headers?: Record<string, string>, tls?: import('node:https').ServerOptions }} options
 */
export async function startArtifactServer({ root, port = 0, headers = desktopHeaders, tls, brotli = false }) {
  let current = normalize(root);
  const encoded = brotli ? await brotliFiles(current) : new Map();
  const handle = (request, response) => {
    const requestPath = requestPathOf(request);
    if (requestPath === undefined) {
      response.writeHead(400);
      response.end('Bad request');
      return;
    }
    const relativePath = requestPath === '/' ? '/index.html' : requestPath;
    const filePath = normalize(join(current, relativePath));
    if (!filePath.startsWith(`${current}/`) || !existsSync(filePath) || !statSync(filePath).isFile()) {
      response.writeHead(404);
      response.end('Not found');
      return;
    }
    const compressed = encoded.get(filePath);
    const responseHeaders = {
      'Content-Type': contentTypes[extname(filePath)] ?? 'application/octet-stream',
      'Cache-Control': 'no-store',
      ...headers,
      ...(compressed ? { Vary: 'Accept-Encoding' } : {})
    };
    if (compressed && acceptsBrotli(request.headers['accept-encoding'])) {
      response.writeHead(200, { ...responseHeaders, 'Content-Encoding': 'br', 'Content-Length': compressed.length });
      response.end(compressed);
      return;
    }
    response.writeHead(200, responseHeaders);
    createReadStream(filePath).pipe(response);
  };
  const server = tls ? createHttpsServer(tls, handle) : createServer(handle);
  await new Promise((resolveServer, rejectServer) => {
    server.once('error', rejectServer);
    server.listen(port, '127.0.0.1', resolveServer);
  });
  const address = server.address();
  if (!address || typeof address === 'string') throw new Error('Failed to start the artifact server');
  return {
    origin: `${tls ? 'https' : 'http'}://127.0.0.1:${address.port}`,
    port: address.port,
    /** 当前托管的目录。 */
    root: () => current,
    /** 换成另一份产物，来源不变。 */
    switchTo(next) {
      current = normalize(next);
    },
    close() {
      server.closeAllConnections();
      server.close();
    }
  };
}
