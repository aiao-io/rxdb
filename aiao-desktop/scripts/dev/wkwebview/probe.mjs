import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseArgs, promisify } from 'node:util';
import { outputRoot, startDesktopServer } from '../../../apps/e2e/src/desktop-server.mjs';

const execute = promisify(execFile);
const root = import.meta.dirname;
const html = join(root, 'probe.html');
const { values } = parseArgs({
  options: {
    desktop: { type: 'boolean' },
    'desktop-scheme': { type: 'boolean' },
    'desktop-backup': { type: 'boolean' }
  }
});
assert.ok(Object.values(values).filter(Boolean).length <= 1, 'Choose one desktop probe');

async function storageProbe(run) {
  const assets = new Map(
    await Promise.all(
      ['probe.html', 'worker.js', 'sw.js'].map(async name => ['/' + name, await readFile(join(root, name))])
    )
  );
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
  await new Promise((resolve, reject) => server.once('error', reject).listen(0, '127.0.0.1', resolve));
  const reports = [];
  try {
    for (const origin of [`http://127.0.0.1:${server.address().port}`, 'tauri://localhost']) {
      for (const phase of ['write', 'read']) {
        const result = await run(`${origin}/probe.html?phase=${phase}`);
        assert.equal(result.phase, phase);
        reports.push(result);
      }
    }
    return { reports };
  } finally {
    server.close();
  }
}

async function desktopProbe(run) {
  const indexSha256 = createHash('sha256')
    .update(await readFile(join(outputRoot, 'index.html')))
    .digest('hex');
  const customScheme = values['desktop-scheme'];
  const server = customScheme ? undefined : await startDesktopServer();
  const origin = server?.origin ?? 'tauri://localhost';
  try {
    const reports = [];
    for (const phase of ['write', 'read']) {
      const result = await run(`${origin}/?boot=0&nativeProbe=${phase}`, join(root, 'desktop.js'), outputRoot);
      assert.equal(result.ok, true, JSON.stringify(result));
      assert.equal(result.phase, phase);
      if (!customScheme) {
        assert.equal(result.isolated, true);
        assert.equal(result.sharedArrayBuffer, 'function');
      }
      assert.ok(result.sqlite, JSON.stringify(result));
      assert.equal(result.filesDirectory, true);
      assert.deepEqual(result.errors, []);
      reports.push(result);
    }
    return { origin, indexSha256, reports };
  } finally {
    server?.close();
  }
}

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function inspectArchive(archive, origin) {
  const magic = Buffer.from('AIAO-DESKTOP-BACKUP/1\n');
  assert.ok(archive.subarray(0, magic.length).equals(magic));
  const headerStart = magic.length + 4;
  const bodyStart = headerStart + archive.readUInt32LE(magic.length);
  const header = archive.subarray(headerStart, bodyStart);
  assert.equal(sha256(header), archive.subarray(-32).toString('hex'));
  const manifest = JSON.parse(header.toString());
  assert.equal(manifest.sourceOrigin, origin);
  assert.deepEqual(manifest.entries[0].path, ['database.rxdb']);
  assert.ok(manifest.entries.length > 1);
  let position = bodyStart;
  for (const { size, sha256: checksum } of manifest.entries) {
    assert.equal(sha256(archive.subarray(position, position + size)), checksum);
    position += size;
  }
  assert.equal(position, archive.length - 32);
  return { schema: manifest.schema, entries: manifest.entries.length, size: archive.length, sha256: sha256(archive) };
}

function desktopUrl(origin, params) {
  return `${origin}/?${new URLSearchParams({ boot: '0', ...params })}`;
}

async function backupProbe(run, temp) {
  const source = await startDesktopServer();
  const destination = await startDesktopServer();
  const backupScript = join(root, 'backup.js');
  const desktopScript = join(root, 'desktop.js');
  const localFile = join(temp, 'desktop.aiao-backup');
  const folder = `Backup source ${randomUUID().slice(0, 8)}`;
  const absent = `Backup destination ${randomUUID().slice(0, 8)}`;
  try {
    for (const [origin, name] of [
      [source.origin, folder],
      [destination.origin, absent]
    ]) {
      const seeded = await run(desktopUrl(origin, { nativeProbe: 'write', folder: name }), desktopScript, outputRoot);
      assert.equal(seeded.ok, true, JSON.stringify(seeded));
      assert.equal(seeded.folder, name);
    }
    const downloaded = await run(desktopUrl(source.origin), backupScript, outputRoot, localFile);
    assert.equal(downloaded.completed, true, JSON.stringify(downloaded));
    assert.match(downloaded.filename, /^desktop-\d{4}-\d{2}-\d{2}\.aiao-backup$/u);
    const bytes = await readFile(localFile);
    const archive = inspectArchive(bytes, source.origin);
    const corrupt = join(temp, 'corrupt.aiao-backup');
    bytes[bytes.length - 1] ^= 1;
    await writeFile(corrupt, bytes);
    const rejected = await run(
      desktopUrl(destination.origin, { restoreFrom: source.origin }),
      backupScript,
      outputRoot,
      corrupt,
      'restore'
    );
    assert.equal(rejected.step, 'confirm');
    assert.equal(rejected.chooserCalls, 1);
    assert.equal(rejected.confirmationVisible, false);
    const corruptMessage =
      rejected.language.startsWith('zh') ?
        '备份无效或已损坏。请重新导出备份后再试。'
      : 'The backup is invalid or damaged. Export a new backup and try again.';
    assert.equal(rejected.error, corruptMessage);
    const preserved = await run(
      desktopUrl(destination.origin, { nativeProbe: 'read', folder: absent, absent: folder }),
      desktopScript,
      outputRoot
    );
    assert.equal(preserved.ok, true, JSON.stringify(preserved));
    assert.deepEqual(preserved.errors, []);
    const restored = await run(
      desktopUrl(destination.origin, { restoreFrom: source.origin, folder, absent }),
      backupScript,
      outputRoot,
      localFile,
      'restore'
    );
    assert.equal(restored.completed, true, JSON.stringify(restored));
    assert.equal(restored.reload, true);
    assert.equal(restored.chooserCalls, 1);
    assert.equal(restored.restoredFolder, folder);
    const reopened = await run(
      desktopUrl(destination.origin, { nativeProbe: 'read', folder, absent }),
      desktopScript,
      outputRoot
    );
    assert.equal(reopened.ok, true, JSON.stringify(reopened));
    assert.equal(reopened.folder, folder);
    assert.deepEqual(reopened.errors, []);
    const schemeOrigin = 'tauri://localhost';
    const schemeArchivePath = join(temp, 'native.aiao-backup');
    const seeded = await run(
      desktopUrl(schemeOrigin, { nativeProbe: 'write', folder: absent }),
      desktopScript,
      outputRoot
    );
    assert.equal(seeded.ok, true, JSON.stringify(seeded));
    const schemeExport = await run(desktopUrl(schemeOrigin), backupScript, outputRoot, schemeArchivePath);
    assert.equal(schemeExport.completed, true, JSON.stringify(schemeExport));
    const schemeArchive = inspectArchive(await readFile(schemeArchivePath), schemeOrigin);
    const schemeRestore = await run(
      desktopUrl(schemeOrigin, { restoreFrom: source.origin, folder, absent }),
      backupScript,
      outputRoot,
      localFile,
      'restore'
    );
    assert.equal(schemeRestore.completed, true, JSON.stringify(schemeRestore));
    assert.equal(schemeRestore.reload, true);
    assert.equal(schemeRestore.chooserCalls, 1);
    assert.equal(schemeRestore.restoredFolder, folder);
    const schemeReopened = await run(
      desktopUrl(schemeOrigin, { nativeProbe: 'read', folder, absent }),
      desktopScript,
      outputRoot
    );
    assert.equal(schemeReopened.ok, true, JSON.stringify(schemeReopened));
    assert.equal(schemeReopened.folder, folder);
    assert.deepEqual(schemeReopened.errors, []);
    return {
      indexSha256: sha256(await readFile(join(outputRoot, 'index.html'))),
      loopback: { origin: source.origin, ...downloaded, ...archive },
      rejected: { ...rejected, preserved },
      restored: { ...restored, replacedFolder: absent, reopened },
      customScheme: {
        origin: schemeOrigin,
        exported: { ...schemeExport, ...schemeArchive },
        restored: { ...schemeRestore, replacedFolder: absent, reopened: schemeReopened }
      }
    };
  } finally {
    source.close();
    destination.close();
  }
}

const temp = await mkdtemp(join(tmpdir(), 'adesk-webview-'));
const binary = join(temp, 'probe');
const id = randomUUID();
const run = async (url, ...scripts) => {
  const { stdout } = await execute(binary, [url, id, html, ...scripts], { timeout: 30000 });
  return JSON.parse(stdout);
};
try {
  await execute('xcrun', ['swiftc', join(root, 'main.swift'), '-o', binary], { timeout: 120000 });
  try {
    const probe =
      values['desktop-backup'] ? backupProbe
      : values.desktop || values['desktop-scheme'] ? desktopProbe
      : storageProbe;
    const result = await probe(run, temp);
    console.log(
      JSON.stringify({
        date: new Date().toISOString(),
        system: execFileSync('sw_vers', ['-productVersion'], { encoding: 'utf8' }).trim(),
        ...result
      })
    );
  } finally {
    await execute(binary, ['cleanup', id], { timeout: 30000 });
  }
} finally {
  await rm(temp, { recursive: true, force: true });
}
