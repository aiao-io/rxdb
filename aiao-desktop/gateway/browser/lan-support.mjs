import { execFileSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { mkdtemp, readFile } from 'node:fs/promises';
import { createServer, get as httpGet } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startReply, textReply, thinkingSummary, toolReply } from '../test-support/model-fixture.mjs';
import { fileTool } from '../workspace-file.mjs';

/** A 机桌面自签证书（回环），SPKI 指纹供浏览器钉扎。 */
export async function loopbackTls() {
  const dir = await mkdtemp(join(tmpdir(), 'adesk-lan-desktop-'));
  const cert = join(dir, 'cert.pem');
  const key = join(dir, 'key.pem');
  execFileSync(
    'openssl',
    [
      'req',
      '-x509',
      '-newkey',
      'rsa:2048',
      '-nodes',
      '-keyout',
      key,
      '-out',
      cert,
      '-days',
      '1',
      '-subj',
      '/CN=localhost',
      '-addext',
      'subjectAltName=IP:127.0.0.1,DNS:localhost'
    ],
    { stdio: 'ignore' }
  );
  const certificate = await readFile(cert);
  return {
    server: { cert: certificate, key: await readFile(key) },
    hash: createHash('sha256')
      .update(new X509Certificate(certificate).publicKey.export({ format: 'der', type: 'spki' }))
      .digest('base64')
  };
}

/** 从 PEM 证书文件算出 SPKI 指纹（--ignore-certificate-errors-spki-list 的钉扎值）。 */
export function pinHash(certPath) {
  const certificate = execFileSync('openssl', ['x509', '-in', certPath, '-outform', 'DER']);
  return createHash('sha256')
    .update(new X509Certificate(certificate).publicKey.export({ format: 'der', type: 'spki' }))
    .digest('base64');
}

export const p95 = values => {
  if (values.length < 30) throw new Error(`Expected 30 samples, got ${values.length}`);
  return values.toSorted((a, b) => a - b)[28];
};

/** 订阅 B 机时间戳端点，按 kind 分桶缓存（起算点= B 机时间戳）。 */
export function subscribeEvents(tsUrl, kinds) {
  const events = Object.fromEntries(kinds.map(kind => [kind, []]));
  const stream = httpGet(`${tsUrl}/events`, response => {
    let buffer = '';
    response.on('data', chunk => {
      buffer += chunk;
      const blocks = buffer.split('\n\n');
      buffer = blocks.pop() ?? '';
      for (const block of blocks) {
        const line = block.split('\n').find(item => item.startsWith('data: '));
        if (!line) continue;
        try {
          const event = JSON.parse(line.slice(6));
          if (event.kind in events) events[event.kind].push(event);
        } catch {
          /* 忽略坏行 */
        }
      }
    });
  });
  stream.on('error', () => undefined);
  events.close = () => stream.destroy();
  return events;
}

const alphabet = 'abcdefghijklmnopqrstuvwxyz0123';

/** 模型替身：text 段流 30 个增量；permission 段回文件工具；工具结果后续一律纯文本。 */
export function lanModelServer(port) {
  const server = createServer(async (req, res) => {
    if (req.method !== 'POST' || new URL(req.url, 'http://localhost').pathname !== '/v1/messages') {
      res.writeHead(404).end();
      return;
    }
    const chunks = [];
    for await (const chunk of req) chunks.push(chunk);
    const body = JSON.parse(Buffer.concat(chunks).toString());
    const last = body.messages.at(-1);
    if (last?.content?.some?.(block => block.type === 'tool_result')) return textReply(body, res);
    const text = typeof last?.content === 'string' ? last.content : '';
    const created = /^Create ([\w.-]+)$/u.exec(text);
    if (created) return toolReply(body, res, fileTool, { name: created[1], content: 'const value = 1;' });
    const send = startReply(body, res);
    thinkingSummary(send);
    send({ type: 'content_block_start', index: 2, content_block: { type: 'text', text: '' } });
    for (const letter of alphabet) {
      send({ type: 'content_block_delta', index: 2, delta: { type: 'text_delta', text: letter } });
      await new Promise(resolve => setTimeout(resolve, 35));
    }
    send({ type: 'content_block_stop', index: 2 });
    send({ type: 'message_stop' });
    res.end();
  });
  server.listen(port, '0.0.0.0');
  return server;
}
