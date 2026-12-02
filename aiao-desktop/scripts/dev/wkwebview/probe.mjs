import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

const execute = promisify(execFile);
const root = import.meta.dirname;
const html = join(root, 'probe.html');
const assets = new Map(
  await Promise.all(
    ['probe.html', 'worker.js', 'sw.js'].map(async name => ['/' + name, await readFile(join(root, name))])
  )
);
const temp = await mkdtemp(join(tmpdir(), 'adesk-webview-'));
const binary = join(temp, 'probe');
const id = randomUUID();
const server = createServer((request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  if (!assets.has(path)) return response.writeHead(404).end();
  response
    .writeHead(200, {
      'Content-Type': path.endsWith('.js') ? 'text/javascript' : 'text/html; charset=utf-8',
      'Cross-Origin-Opener-Policy': 'same-origin',
      'Cross-Origin-Embedder-Policy': 'require-corp'
    })
    .end(assets.get(path));
});
try {
  await execute('xcrun', ['swiftc', join(root, 'main.swift'), '-o', binary], { timeout: 120000 });
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const reports = [];
  try {
    for (const origin of [`http://127.0.0.1:${server.address().port}`, 'tauri://localhost']) {
      for (const phase of ['write', 'read']) {
        const { stdout } = await execute(binary, [`${origin}/probe.html?phase=${phase}`, id, html], { timeout: 30000 });
        const result = JSON.parse(stdout);
        assert.equal(result.phase, phase);
        reports.push(result);
      }
    }
    console.log(
      JSON.stringify({
        date: new Date().toISOString(),
        system: execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim(),
        reports
      })
    );
  } finally {
    await execute(binary, ['cleanup', id], { timeout: 30000 });
  }
} finally {
  server.close();
  await rm(temp, { recursive: true, force: true });
}
