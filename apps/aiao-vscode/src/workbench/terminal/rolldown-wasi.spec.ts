import { EventEmitter } from 'node:events';
import { runInNewContext } from 'node:vm';
import { describe, expect, it, vi } from 'vitest';

import { ROLLDOWN_WASI_SCRIPT } from './rolldown-wasi.js';

const BINDING = '@rolldown/binding-wasm32-wasi';
const CACHE = '/tmp/rolldown-1.2.19';
const CACHED_ENTRY = `${CACHE}/node_modules/${BINDING}/rolldown-binding.wasi.cjs`;
const READY = `${CACHE}/.aiao-installed`;
const PROJECT_ENTRY = `/home/project/node_modules/.pnpm/binding/node_modules/${BINDING}/rolldown-binding.wasi.cjs`;
const ROLLDOWN_PACKAGE = '/home/project/node_modules/.pnpm/rolldown/node_modules/rolldown/package.json';
const UPSTREAM_LOADER = `const memory = new WebAssembly.Memory({
  initial: 16384,
  maximum: 65536,
  shared: true,
});`;
const SMALLER_LOADER = UPSTREAM_LOADER.replace('initial: 16384', 'initial: 2048');
const IOS_LOADER = SMALLER_LOADER.replace('initial: 2048', 'initial: 1024').replace('maximum: 65536', 'maximum: 8192');

function fixture(projectBinding?: string, args: string[] = [], vivari = false) {
  const files = new Map([[ROLLDOWN_PACKAGE, JSON.stringify({ version: '1.2.19' })]]);
  const packages = new Map([
    ['vite/package.json', '/home/project/node_modules/vite/package.json'],
    ['rolldown/package.json', ROLLDOWN_PACKAGE]
  ]);
  if (projectBinding !== undefined) {
    files.set(PROJECT_ENTRY, projectBinding);
    packages.set(BINDING, PROJECT_ENTRY);
  }

  const installer = new EventEmitter();
  const spawn = vi.fn(() => installer);
  const writeFileSync = vi.fn((path: string, text: string) => files.set(path, text));
  const readFileSync = (path: string): string => {
    const text = files.get(path);
    if (text === undefined) throw new Error(`缺少测试文件 ${path}`);
    return text;
  };
  const renameSync = vi.fn((from: string, to: string) => {
    files.set(to, readFileSync(from));
    files.delete(from);
  });
  const resolve = (name: string): string => {
    const path = packages.get(name);
    if (!path) throw Object.assign(new Error(`找不到 ${name}`), { code: 'MODULE_NOT_FOUND' });
    return path;
  };
  const modules = new Map<string, unknown>([
    ['node:child_process', { spawn }],
    [
      'node:fs',
      { existsSync: (path: string) => files.has(path), mkdirSync: vi.fn(), readFileSync, writeFileSync, renameSync }
    ],
    ['node:module', { createRequire: () => ({ resolve }) }]
  ]);
  const loadBinding = vi.fn<(entry: string) => unknown>();
  const require = Object.assign((name: string) => (files.has(name) ? loadBinding(name) : modules.get(name)), {
    resolve
  });
  const log = vi.fn();
  const error = vi.fn();
  const prepare = (): void => {
    runInNewContext(ROLLDOWN_WASI_SCRIPT, {
      require,
      console: { log, error },
      process: { pid: 42, argv: ['node', 'prepare.cjs', ...args], versions: vivari ? { vivari: '0.0.1' } : {} }
    });
  };
  return { files, spawn, installer, prepare, writeFileSync, renameSync, log, error, loadBinding };
}

describe('在浏览器运行时准备 Rolldown WASI', () => {
  it('首次安装完成时降低加载器的初始共享内存，再标记缓存可用', () => {
    const f = fixture();
    f.prepare();
    expect(f.spawn).toHaveBeenCalledWith('pnpm', ['install', '--ignore-scripts', `${BINDING}@1.2.19`], {
      cwd: CACHE,
      stdio: 'inherit'
    });
    expect(f.files.has(READY)).toBe(false);

    f.files.set(CACHED_ENTRY, UPSTREAM_LOADER);
    f.installer.emit('close', 0);
    expect(f.files.get(CACHED_ENTRY)).toBe(SMALLER_LOADER);
    expect(f.files.get(READY)).toBe('');
    expect(f.renameSync.mock.invocationCallOrder[0]).toBeLessThan(f.writeFileSync.mock.invocationCallOrder.at(-1)!);
  });

  it('修复已有旧缓存，重复准备时复用处理好的文件', () => {
    const f = fixture();
    f.files.set(READY, '');
    f.files.set(CACHED_ENTRY, UPSTREAM_LOADER);
    f.prepare();
    f.prepare();

    expect(f.files.get(CACHED_ENTRY)).toBe(SMALLER_LOADER);
    expect(f.renameSync).toHaveBeenCalledOnce();
    expect(f.spawn).not.toHaveBeenCalled();
  });

  it('项目已装 WASI 时处理 Rolldown 实际解析到的入口', () => {
    const f = fixture(UPSTREAM_LOADER);
    f.prepare();

    expect(f.files.get(PROJECT_ENTRY)).toBe(SMALLER_LOADER);
    expect(f.renameSync).toHaveBeenCalledOnce();
    expect(f.spawn).not.toHaveBeenCalled();
  });

  it('iOS 上升级旧缓存的初始内存和最大内存，避免保留 4 GiB 预留空间', () => {
    const f = fixture(undefined, ['--ios']);
    f.files.set(READY, '');
    f.files.set(CACHED_ENTRY, SMALLER_LOADER);
    f.prepare();
    f.prepare();

    expect(f.files.get(CACHED_ENTRY)).toBe(IOS_LOADER);
    expect(f.renameSync).toHaveBeenCalledOnce();
    expect(f.spawn).not.toHaveBeenCalled();
    expect(f.log).toHaveBeenLastCalledWith('Rolldown WASI 共享内存 64 MiB 起，最多 512 MiB');
  });

  it('iOS 上包管理器已安装的绑定使用相同内存配置', () => {
    const f = fixture(UPSTREAM_LOADER, ['--ios']);
    f.prepare();

    expect(f.files.get(PROJECT_ENTRY)).toBe(IOS_LOADER);
    expect(f.spawn).not.toHaveBeenCalled();
    expect(f.loadBinding).not.toHaveBeenCalled();
    expect(f.log).toHaveBeenCalledExactlyOnceWith('Rolldown WASI 共享内存 64 MiB 起，最多 512 MiB');
  });

  it('在 iOS 的 Vivari 中预载已调整的真实绑定入口', () => {
    const f = fixture(UPSTREAM_LOADER, ['--ios'], true);
    f.prepare();

    expect(f.loadBinding).toHaveBeenCalledExactlyOnceWith(PROJECT_ENTRY);
    expect(f.log).toHaveBeenLastCalledWith('Vivari 已加载 Rolldown WASI');
    expect(f.renameSync.mock.invocationCallOrder[0]).toBeLessThan(f.loadBinding.mock.invocationCallOrder[0]!);
  });

  it('Vivari 无法加载绑定时把原因写到终端并终止准备', () => {
    const f = fixture(UPSTREAM_LOADER, ['--ios'], true);
    f.loadBinding.mockImplementationOnce(() => {
      throw new Error('Out of memory');
    });

    expect(() => f.prepare()).toThrow('Out of memory');
    expect(f.error).toHaveBeenCalledExactlyOnceWith('Vivari 加载 Rolldown WASI 失败（Out of memory）');
  });

  it('iOS 上首次安装完成的绑定采用同一个内存配置', () => {
    const f = fixture(undefined, ['--ios']);
    f.prepare();
    f.files.set(CACHED_ENTRY, UPSTREAM_LOADER);
    f.installer.emit('close', 0);

    expect(f.files.get(CACHED_ENTRY)).toBe(IOS_LOADER);
    expect(f.files.get(READY)).toBe('');
  });

  it('保留初始内存已较小的加载器', () => {
    const loader = UPSTREAM_LOADER.replace('initial: 16384', 'initial: 1024');
    const f = fixture(loader);
    f.prepare();

    expect(f.files.get(PROJECT_ENTRY)).toBe(loader);
    expect(f.writeFileSync).not.toHaveBeenCalled();
    expect(f.spawn).not.toHaveBeenCalled();
  });
});
