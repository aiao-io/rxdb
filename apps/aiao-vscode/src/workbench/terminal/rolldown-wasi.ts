/** 准备容器里的 Rolldown WASI，供 Vite 启动时直接加载。 */
export const ROLLDOWN_WASI_SCRIPT_PATH = 'node_modules/.aiao-prepare-rolldown.cjs';

export const ROLLDOWN_WASI_SCRIPT = String.raw`
const { spawn } = require('node:child_process');
const { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync } = require('node:fs');
const { createRequire } = require('node:module');

function resolvePackage(from, specifier) {
  try {
    return from.resolve(specifier);
  } catch (error) {
    if (error.code !== 'MODULE_NOT_FOUND') throw error;
  }
}

const ios = process.argv[2] === '--ios';
const initialPages = ios ? 1024 : 2048;
const maximumPages = ios ? 8192 : 65536;

function prepareMemory(entry) {
  const source = readFileSync(entry, 'utf8');
  // Rolldown WASI 1.2.19 最低需要约 63 MiB，iOS 还要限制共享内存的预留上限。
  const allocation = /(new WebAssembly\.Memory\(\{\s*initial:\s*)(16384|2048|1024)(,\s*maximum:\s*)(65536|8192)(?=,\s*shared:\s*true,?\s*\}\))/;
  const match = allocation.exec(source);
  if (!match) return;
  const [, prefix, previousInitial, separator, previousMaximum] = match;
  const initial = Math.min(Number(previousInitial), initialPages);
  const maximum = Math.min(Number(previousMaximum), maximumPages);
  const updated = source.replace(allocation, prefix + initial + separator + maximum);
  if (updated !== source) {
    const temporary = entry + '.aiao-' + process.pid;
    // pnpm 可能把依赖文件硬链接到 store，替换文件以保留 store 中的原始内容。
    writeFileSync(temporary, updated);
    renameSync(temporary, entry);
  }
  console.log('Rolldown WASI 共享内存 ' + initial / 16 + ' MiB 起，最多 ' + maximum / 16 + ' MiB');
}

function prepareBinding(entry) {
  prepareMemory(entry);
  if (!ios || !process.versions.vivari) return;
  try {
    require(entry);
  } catch (error) {
    console.error('Vivari 加载 Rolldown WASI 失败（' + error.message + '）');
    throw error;
  }
  console.log('Vivari 已加载 Rolldown WASI');
}

function prepare() {
  const vite = resolvePackage(require, 'vite/package.json');
  if (!vite) return;
  const rolldown = resolvePackage(createRequire(vite), 'rolldown/package.json');
  if (!rolldown) return;

  const binding = '@rolldown/binding-wasm32-wasi';
  const installed = resolvePackage(createRequire(rolldown), binding);
  if (installed) return prepareBinding(installed);
  const { version } = JSON.parse(readFileSync(rolldown, 'utf8'));
  if (typeof version !== 'string' || !/^\d+\.\d+\.\d+(?:[-+][\w.+-]+)?$/.test(version)) {
    throw new Error('Rolldown package.json contains an invalid version');
  }

  const cwd = '/tmp/rolldown-' + version;
  const entry = cwd + '/node_modules/' + binding + '/rolldown-binding.wasi.cjs';
  const ready = cwd + '/.aiao-installed';
  if (existsSync(ready) && existsSync(entry)) return prepareBinding(entry);
  mkdirSync(cwd, { recursive: true });
  const dependency = binding + '@' + version;
  console.log('准备 Rolldown WASI 绑定 ' + dependency);
  const install = spawn('pnpm', ['install', '--ignore-scripts', dependency], { cwd, stdio: 'inherit' });
  install.once('error', error => {
    console.error(error.message);
    process.exitCode = 1;
  });
  install.once('close', code => {
    if (code === 0 && existsSync(entry)) {
      prepareBinding(entry);
      return writeFileSync(ready, '');
    }
    if (code === 0) console.error('缺少 Rolldown WASI 绑定 ' + entry);
    process.exitCode = code || 1;
  });
}

prepare();
`;
