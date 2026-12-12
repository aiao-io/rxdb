import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const docker = promisify(execFile);
const name = 'media-queue-edge-' + randomUUID();
const fixture = fileURLToPath(new URL('./edge/', import.meta.url));
await docker('docker', [
  'run',
  '--detach',
  '--name',
  name,
  '-p',
  '127.0.0.1::9000',
  '-v',
  fixture + ':/trial:ro',
  'supabase/edge-runtime:v1.74.0',
  'start',
  '--main-service',
  '/trial/main'
]);
try {
  const { stdout } = await docker('docker', ['port', name, '9000/tcp']);
  const origin = 'http://' + stdout.trim();
  let ready = false;
  for (let attempt = 0; attempt < 100 && !ready; attempt++) {
    ready = await fetch(origin + '/health')
      .then(async response => response.ok && (await response.text()) === 'ready')
      .catch(() => false);
    if (!ready) await delay(200);
  }
  assert.ok(ready, '本地 Edge 主服务未启动');
  const start = Date.now();
  const response = await fetch(origin + '/delay', { signal: AbortSignal.timeout(200000) });
  const wall = Date.now() - start;
  assert.ok(!response.ok && wall >= 50000 && wall < 180000, '期望观察到 60 秒用户 Worker 看门狗');
  console.log(
    JSON.stringify({
      edgeRuntime: 'v1.74.0',
      requestedMs: 180000,
      workerTimeoutMs: 60000,
      wallMs: wall,
      status: response.status
    })
  );
} finally {
  await docker('docker', ['rm', '--force', name]);
}
