import { execFileSync } from 'node:child_process';
import { createHash, X509Certificate } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

export async function loopbackCertificate(t) {
  const dir = await mkdtemp(join(tmpdir(), 'adesk-test-tls-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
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
  const tls = { host: '127.0.0.1', port: 0, cert, key };
  const certificate = await readFile(cert);
  const publicKey = new X509Certificate(certificate).publicKey.export({ format: 'der', type: 'spki' });
  return {
    tls,
    server: { cert: certificate, key: await readFile(key) },
    publicKeyHash: createHash('sha256').update(publicKey).digest('base64')
  };
}
