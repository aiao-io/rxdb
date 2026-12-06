import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { access, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import { homedir, tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';

assert.equal(process.platform, 'darwin');
assert.equal(process.arch, 'arm64');
const project = resolve(import.meta.dirname, '..');
const id = 'io.aiao.media.installtest.r' + randomUUID().replaceAll('-', '');
const data = join(homedir(), 'Library/Application Support', id);
const temp = await mkdtemp(join(tmpdir(), 'aiao-local-install-'));
const name = 'Aiao Media Local Test ' + id.slice(-8);
const target = process.env.CARGO_TARGET_DIR ?? join(project, 'src-tauri/target');
const config = JSON.parse(await readFile(join(project, 'src-tauri/tauri.conf.json'), 'utf8'));
const installed = join(temp, name + '.app');
const dist = join(target, 'release/bundle/macos', name + '.app');
const run = (command, args) => execFileSync(command, args, { cwd: project, encoding: 'utf8' });
const exists = path =>
  access(path).then(
    () => true,
    () => false
  );
let owned = false;
let child;
async function openApp() {
  const binary = run('/usr/libexec/PlistBuddy', [
    '-c',
    'Print CFBundleExecutable',
    join(installed, 'Contents/Info.plist')
  ]).trim();
  child = spawn(join(installed, 'Contents/MacOS', binary), [], { stdio: 'ignore' });
  const exited = new Promise(resolve => child.once('exit', resolve));
  try {
    for (let i = 0; i < 120; i++) {
      assert.equal(child.exitCode, null, '安装版提前退出');
      if ((await exists(join(data, 'media-profile-v1'))) && (await exists(join(data, 'rxdb-data')))) {
        const files = (await readdir(join(data, 'rxdb-data'))).filter(file => file.endsWith('.sqlite3')).sort();
        if (files.length >= 2) {
          const opened = run('/usr/sbin/lsof', ['-nP', '-p', String(child.pid), '-Fn']).split('\n');
          if (files.every(file => opened.includes('n' + join(data, 'rxdb-data', file))))
            return { profile: (await readFile(join(data, 'media-profile-v1'), 'utf8')).trim(), files };
        }
      }
      await delay(250);
    }
    throw new Error('新安装未创建原生工作区');
  } finally {
    child.kill('SIGTERM');
    await exited;
    child = undefined;
  }
}
try {
  assert.equal(await exists(data), false);
  owned = true;
  const overrides = {
    identifier: id,
    productName: name,
    build: { beforeBuildCommand: '' },
    app: {
      security: {
        csp: config.app.security.csp.replace(/connect-src[^;]+/, "connect-src 'self' ipc: http://ipc.localhost")
      }
    }
  };
  const localBuildEnv = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('APPLE_')));
  execFileSync('pnpm', ['exec', 'tauri', 'build', '--bundles', 'app', '--config', JSON.stringify(overrides)], {
    cwd: project,
    stdio: 'inherit',
    env: { ...localBuildEnv, APPLE_SIGNING_IDENTITY: '-', CARGO_TARGET_DIR: target, CARGO_BUILD_JOBS: '2' }
  });
  const capabilities = JSON.parse(await readFile(join(project, 'src-tauri/capabilities/main.json'), 'utf8'));
  assert.deepEqual(capabilities.windows, ['main']);
  assert.equal(capabilities.remote, undefined);
  const install = () => {
    run('/usr/bin/ditto', [dist, installed]);
    run('/usr/bin/codesign', ['--verify', '--deep', '--strict', installed]);
    assert.equal(
      run('/usr/libexec/PlistBuddy', ['-c', 'Print CFBundleIdentifier', join(installed, 'Contents/Info.plist')]).trim(),
      id
    );
  };
  install();
  const before = await openApp();
  await rm(installed, { recursive: true });
  assert.ok(await exists(data));
  install();
  assert.deepEqual(await openApp(), before);
  console.log(
    JSON.stringify({ freshProfile: true, databases: before.files.length, signedBundle: 'ad-hoc', reinstall: true })
  );
} finally {
  child?.kill('SIGTERM');
  await rm(temp, { recursive: true, force: true });
  if (owned) await rm(data, { recursive: true, force: true });
  await rm(dist, { recursive: true, force: true });
}
