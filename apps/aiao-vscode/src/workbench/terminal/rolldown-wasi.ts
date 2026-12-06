/** 准备容器里的 Rolldown WASI，供 Vite 启动时直接加载。 */
export const ROLLDOWN_WASI_SCRIPT_PATH = 'node_modules/.aiao-prepare-rolldown.cjs';

export const ROLLDOWN_WASI_SCRIPT = String.raw`
const { spawn } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');

function resolvePackage(from, specifier) {
  try {
    return from.resolve(specifier);
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
  }
}

function prepare() {
  const vite = resolvePackage(require, 'vite/package.json');
  if (!vite) return;
  const rolldown = resolvePackage(createRequire(vite), 'rolldown/package.json');
  if (!rolldown) return;

  const binding = '@rolldown/binding-wasm32-wasi';
  if (resolvePackage(createRequire(rolldown), binding)) return;
  const { version } = JSON.parse(readFileSync(rolldown, 'utf8'));
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version)) {
    throw new Error('Rolldown package.json contains an invalid version');
  }

  const cwd = '/tmp/rolldown-' + version;
  const entry = cwd + '/node_modules/' + binding + '/rolldown-binding.wasi.cjs';
  const ready = cwd + '/.aiao-installed';
  if (existsSync(ready) && existsSync(entry)) return;
  mkdirSync(cwd, { recursive: true });
  const dependency = binding + '@' + version;
  console.log('准备 Rolldown WASI 绑定 ' + dependency);
  const install = spawn('pnpm', ['install', '--ignore-scripts', dependency], { cwd, stdio: 'inherit' });
  install.once('error', error => {
    console.error(error.message);
    process.exitCode = 1;
  });
  install.once('close', code => {
    if (code === 0 && existsSync(entry)) return writeFileSync(ready, '');
    if (code === 0) console.error('缺少 Rolldown WASI 绑定 ' + entry);
    process.exitCode = code || 1;
  });
}

prepare();
`;
