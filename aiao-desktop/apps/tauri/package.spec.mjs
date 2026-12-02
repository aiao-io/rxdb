import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { tauriBuildArgs } from './package.mjs';

const configDir = resolve(import.meta.dirname, 'src-tauri');

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

test('macOS 与 Windows 使用各自的候选和安装包格式', () => {
  assert.deepEqual(tauriBuildArgs('darwin', 'candidate'), ['build', '--ci', '--bundles', 'app', '--debug', '--no-sign', '--', '--locked']);
  assert.deepEqual(tauriBuildArgs('win32', 'candidate'), ['build', '--ci', '--bundles', 'nsis', '--debug', '--no-sign', '--', '--locked']);
  assert.deepEqual(tauriBuildArgs('darwin', 'release'), ['build', '--ci', '--bundles', 'app,dmg', '--', '--locked']);
  assert.deepEqual(tauriBuildArgs('win32', 'release'), ['build', '--ci', '--bundles', 'nsis', '--', '--locked']);
  assert.throws(() => tauriBuildArgs('linux', 'release'), /macOS.*Windows/u);
  assert.throws(() => tauriBuildArgs('darwin', 'other'), /unknown package mode/iu);
});

test('宿主只给本地桌面窗口最小的 SQLite、文件和事件权限', async () => {
  const [config, web, capability, buildScript] = await Promise.all([
    readJson(resolve(configDir, 'tauri.conf.json')),
    readJson(resolve(import.meta.dirname, '../web/project.json')),
    readJson(resolve(configDir, 'capabilities/workspace.json')),
    readFile(resolve(configDir, 'build.rs'), 'utf8')
  ]);
  const { app, build } = config;
  assert.equal(resolve(configDir, build.frontendDist), resolve(import.meta.dirname, '../../..', web.targets.build.options.outputPath, 'browser'));
  assert.equal(build.devUrl, undefined);
  assert.equal(app.windows.length, 1);
  assert.equal(app.windows[0].label, 'main');
  assert.deepEqual(app.security.capabilities, ['workspace']);
  assert.deepEqual(capability.windows, ['main']);
  assert.equal(capability.local, true);
  assert.equal(capability.remote, undefined);
  assert.deepEqual(capability.permissions, [
    'allow-rxdb-desktop-request',
    'allow-desktop-workspace-path',
    'allow-desktop-discard-generation',
    'allow-desktop-erase-workspace',
    'core:event:allow-listen',
    'core:event:allow-unlisten'
  ]);
  assert.match(buildScript, /AppManifest::new\(\)\.commands/u);
  assert.equal(app.withGlobalTauri, false);
  assert.deepEqual(app.security.headers, { 'Cross-Origin-Opener-Policy': 'same-origin', 'Cross-Origin-Embedder-Policy': 'require-corp' });
  assert.match(app.security.csp, /(?:^|; )frame-ancestors 'none'(?:;|$)/u);
});
