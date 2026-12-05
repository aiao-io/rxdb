import { X509Certificate } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:https';
import { isIPv4 } from 'node:net';

function assertPrivateInterface(host) {
  if (!isIPv4(host)) throw new Error('Expected a private IPv4 interface address');
  const [first, second] = host.split('.').map(Number);
  if (
    first === 127 ||
    first === 10 ||
    (first === 192 && second === 168) ||
    (first === 172 && second >= 16 && second <= 31)
  )
    return;
  throw new Error('Expected a private IPv4 interface address');
}

/** 任一 TLS 选项出现即按加密监听配置校验。 */
export function tlsListenerOptions(env) {
  const {
    AIAO_GATEWAY_BIND: host,
    AIAO_GATEWAY_PORT: requestedPort,
    AIAO_GATEWAY_CERT: cert,
    AIAO_GATEWAY_KEY: key
  } = env;
  if ([host, requestedPort, cert, key].every(value => value === undefined)) return undefined;
  assertPrivateInterface(host);
  const port = Number(requestedPort ?? 8443);
  if (!cert || !key || !Number.isInteger(port) || port < 1 || port > 65535)
    throw new Error('TLS requires certificate and key files and a valid port');
  return { host, port, cert, key };
}

/** 证书必须标明操作者选定的接口地址。浏览器另行校验签发链。 */
export async function tlsServer(origin, tls, options, handler) {
  if (new URL(origin).protocol !== 'https:') throw new Error('Remote gateways require an HTTPS desktop origin');
  assertPrivateInterface(tls.host);
  const [cert, key] = await Promise.all([readFile(tls.cert), readFile(tls.key)]);
  if (!new X509Certificate(cert).checkIP(tls.host))
    throw new Error('TLS certificate does not identify the selected address');
  return createServer({ ...options, cert, key, minVersion: 'TLSv1.2' }, handler);
}
