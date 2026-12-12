import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import { outputRoot } from '../desktop-server.mjs';
import {
  bootFootprint,
  componentScripts,
  diskImageSeedScripts,
  initialFootprint,
  initialScripts,
  lazyScripts,
  pwaPrefetchScripts,
  scriptNameOf,
  scriptsDeclaring,
  seedScripts,
  sqliteAdapterScripts,
  sqliteWorkerScripts,
  staticImports,
  terminalRuntimeScripts,
  zhCatalogScripts
} from './chunks.mjs';

test('只认静态 import，动态 import 不算', () => {
  const source = 'import{a as b}from"./chunk-A.js";import"./chunk-B.js";const c=()=>import("./chunk-C.js");';
  assert.deepEqual(staticImports(source).sort(), ['chunk-A.js', 'chunk-B.js']);
});

test('首屏脚本是 index.html 的脚本与预加载加上静态 import 闭包；其余 chunk 是按需加载的', async () => {
  const root = await mkdtemp(join(tmpdir(), 'chunks-spec-'));
  try {
    await writeFile(
      join(root, 'index.html'),
      '<link rel="modulepreload" href="chunk-A.js"><script src="main-X.js" type="module"></script>'
    );
    await writeFile(
      join(root, 'main-X.js'),
      'import{x}from"./chunk-B.js";button.onclick=()=>import("./chunk-LAZY.js");'
    );
    await writeFile(join(root, 'chunk-A.js'), 'export const a=1;');
    await writeFile(join(root, 'chunk-B.js'), 'import"./chunk-C.js";export const x=1;');
    await writeFile(join(root, 'chunk-C.js'), 'export const c=1;');
    await writeFile(join(root, 'chunk-LAZY.js'), 'export const lazy=1;');
    await writeFile(join(root, 'worker-K.js'), 'export {};');
    assert.deepEqual([...initialScripts(root)].sort(), ['chunk-A.js', 'chunk-B.js', 'chunk-C.js', 'main-X.js']);
    assert.deepEqual([...lazyScripts(root)], ['chunk-LAZY.js']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('请求 URL 换算成产物根目录脚本名，别的来源与子目录不算', () => {
  const origin = 'http://127.0.0.1:1234';
  assert.equal(scriptNameOf(`${origin}/chunk-A.js`, origin), 'chunk-A.js');
  assert.equal(scriptNameOf(`${origin}/assets/x.js`, origin), null);
  assert.equal(scriptNameOf('https://vscode.aiao.io/main.js', origin), null);
  assert.equal(scriptNameOf(`${origin}/saltline.html`, origin), null);
});

test('从产物里读出每个脚本声明的组件选择器和数据域种子', async () => {
  const root = await mkdtemp(join(tmpdir(), 'chunks-spec-'));
  try {
    await writeFile(join(root, 'chunk-A.js'), 'static \u0275cmp=x({type:o,selectors:[[`app-notes`]],viewQuery:1})');
    await writeFile(join(root, 'chunk-B.js'), 'x({selectors:[["app-mail"]]});y({selectors:[[`app-mail-compose`]]})');
    await writeFile(join(root, 'chunk-C.js'), 'const s={domain:`notes`,version:1,async run(){}}');
    await writeFile(join(root, 'chunk-D.js'), 'const icon={icon:`app-notes`};const d={domain:`x`,note:1}');
    const components = componentScripts(root);
    assert.deepEqual(scriptsDeclaring(components, 'app-notes'), ['chunk-A.js']);
    assert.deepEqual(components.get('chunk-B.js')?.sort(), ['app-mail', 'app-mail-compose']);
    assert.equal(components.has('chunk-D.js'), false);
    const seeds = seedScripts(root);
    assert.deepEqual(scriptsDeclaring(seeds, 'notes'), ['chunk-C.js']);
    assert.equal(seeds.has('chunk-D.js'), false);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('终端运行时按 SDK 错误名称定位，普通 UI 的文字不算运行时', async () => {
  const root = await mkdtemp(join(tmpdir(), 'terminal-chunks-spec-'));
  try {
    await writeFile(
      join(root, 'runtime.js'),
      'class E extends Error { constructor() { super();this.name=`VivariError` } }'
    );
    await writeFile(join(root, 'ui.js'), 'const label="VivariError";');
    assert.deepEqual(terminalRuntimeScripts(root), ['runtime.js']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('PWA 启动模块按导出及静态依赖归因，不放行仅含同名文字或动态导入的脚本', async () => {
  const root = await mkdtemp(join(tmpdir(), 'pwa-prefetch-chunks-spec-'));
  try {
    await writeFile(
      join(root, 'prefetch.js'),
      'import{a}from"./shared.js";const load=()=>import("./app.js");export{p as startNgswPrefetch};'
    );
    await writeFile(join(root, 'shared.js'), 'export const a=1;');
    await writeFile(join(root, 'app.js'), 'export const text="startNgswPrefetch";');
    assert.deepEqual([...pwaPrefetchScripts(root)].sort(), ['prefetch.js', 'shared.js']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('磁盘图片种子脚本包含编码器和共享插画，动态导入的应用不在集合内', async () => {
  const root = await mkdtemp(join(tmpdir(), 'disk-image-chunks-spec-'));
  try {
    await writeFile(join(root, 'encoder.js'), 'import"./photo-art.js";export{x as photoEncoder};');
    await writeFile(join(root, 'photo-art.js'), 'export{a};');
    await writeFile(join(root, 'disk-seed.js'), 'export{s as buildSeed,w as writeSeed};');
    await writeFile(
      join(root, 'volume.js'),
      'import"./encoder.js";import"./disk-seed.js";export{x as seedInitialVolume};'
    );
    await writeFile(join(root, 'main.js'), 'const seed=()=>import("./volume.js");');
    await writeFile(join(root, 'app.js'), 'import"./photo-art.js";export{b as ShelfApp};');
    assert.deepEqual([...diskImageSeedScripts(root)].sort(), [
      'disk-seed.js',
      'encoder.js',
      'photo-art.js',
      'volume.js'
    ]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('sqlite 适配器边界按保留的导出名定位，含它的静态依赖；只引用属性名的调用方不算', async () => {
  const root = await mkdtemp(join(tmpdir(), 'sqlite-adapter-chunks-spec-'));
  try {
    await writeFile(
      join(root, 'boundary.js'),
      'import"./sqlite-core.js";class J{}export{J as DesktopSqliteAdapter,P as adapterInspector};'
    );
    await writeFile(join(root, 'sqlite-core.js'), 'export{q as r};');
    await writeFile(join(root, 'worker-chunk-restore.js'), 'export{A as DesktopSqliteAdapter};');
    await writeFile(
      join(root, 'main.js'),
      'const open=async()=>{const{DesktopSqliteAdapter:a}=await import("./boundary.js");return a;};'
    );
    assert.deepEqual([...sqliteAdapterScripts(root)].sort(), ['boundary.js', 'sqlite-core.js']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('initial 体积包含静态脚本闭包与样式，逐文件 gzip，不计入按需模块与 HTML', async () => {
  const root = await mkdtemp(join(tmpdir(), 'initial-bytes-spec-'));
  try {
    await writeFile(
      join(root, 'index.html'),
      '<link rel="stylesheet" href="styles.css"><script src="main.js"></script>'
    );
    await writeFile(join(root, 'main.js'), 'import "./shared.js"; const open = () => import("./lazy.js");');
    await writeFile(join(root, 'shared.js'), 'export const title = "桌面";');
    await writeFile(join(root, 'styles.css'), 'body { color: red; }');
    await writeFile(join(root, 'lazy.js'), 'x'.repeat(10_000));
    const footprint = initialFootprint(root);
    assert.deepEqual(
      footprint.files.map(file => file.name),
      ['main.js', 'shared.js', 'styles.css']
    );
    assert.equal(
      footprint.rawBytes,
      Buffer.byteLength(
        'import "./shared.js"; const open = () => import("./lazy.js");export const title = "桌面";body { color: red; }'
      )
    );
    assert.equal(
      footprint.gzipBytes,
      footprint.files.reduce((sum, file) => sum + file.gzipBytes, 0)
    );
    assert.ok(footprint.files.every(file => /^[a-f0-9]{64}$/.test(file.sha256)));
    assert.ok(footprint.files.every(file => file.gzipBytes > 0));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('SQLite worker 按桌面壳的命名创建点定位，递归计入静态和字面量动态依赖', async () => {
  const root = await mkdtemp(join(tmpdir(), 'worker-chunks-spec-'));
  try {
    await writeFile(join(root, 'index.html'), '<script src="main.js"></script>');
    await writeFile(join(root, 'main.js'), 'import("./desktop.js");');
    await writeFile(join(root, 'desktop.js'), 'import"./database.js";const app={selectors:[["app-root"]]};');
    await writeFile(
      join(root, 'database.js'),
      'new Worker(new URL(`worker-SQL.js`,import.meta.url),{type:`module`,name:`aiao-desktop-sqlite`});'
    );
    await writeFile(join(root, 'worker-SQL.js'), 'import"./worker-chunk-shared.js";import("./worker-chunk-vfs.js");');
    await writeFile(join(root, 'worker-chunk-vfs.js'), 'import"./worker-chunk-helper.js";');
    await writeFile(join(root, 'worker-chunk-helper.js'), 'export{};');
    await writeFile(join(root, 'worker-chunk-shared.js'), 'export{};');
    await writeFile(join(root, 'worker-restore.js'), 'import"./worker-chunk-shared.js";');
    await writeFile(join(root, 'worker-basic.min.js'), 'self.addEventListener("install",()=>{});');
    await writeFile(join(root, 'ngsw-worker.js'), 'export{};');
    await writeFile(
      join(root, 'lazy.js'),
      'new Worker(new URL("worker-restore.js",import.meta.url),{name:"aiao-desktop-sqlite"});'
    );
    assert.deepEqual([...sqliteWorkerScripts(root)].sort(), [
      'worker-SQL.js',
      'worker-chunk-helper.js',
      'worker-chunk-shared.js',
      'worker-chunk-vfs.js'
    ]);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('zh 目录 chunk 按 DESKTOP_MESSAGES_ZH 导出定位，含它的静态依赖', async () => {
  const root = await mkdtemp(join(tmpdir(), 'zh-catalog-chunks-spec-'));
  try {
    await writeFile(join(root, 'catalog.js'), 'import"./shared-phrases.js";var e={};export{e as DESKTOP_MESSAGES_ZH};');
    await writeFile(join(root, 'shared-phrases.js'), 'export{x};');
    await writeFile(join(root, 'main.js'), 'const{load}=()=>import("./catalog.js");');
    assert.deepEqual([...zhCatalogScripts(root)].sort(), ['catalog.js', 'shared-phrases.js']);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('boot 体积含 sqlite 适配器、工作线程、zh 目录闭包与 sqlite-wasm 下的 wasm，文件名带子目录', async () => {
  const root = await mkdtemp(join(tmpdir(), 'boot-bytes-spec-'));
  try {
    await writeFile(join(root, 'boundary.js'), 'import"./sqlite-core.js";export{A as DesktopSqliteAdapter};');
    await writeFile(join(root, 'sqlite-core.js'), 'export{q};');
    await writeFile(join(root, 'worker-W.js'), 'export{};');
    await writeFile(join(root, 'catalog.js'), 'var e={};export{e as DESKTOP_MESSAGES_ZH};');
    await writeFile(join(root, 'index.html'), '<script src="main.js"></script>');
    await writeFile(
      join(root, 'main.js'),
      'new Worker(new URL("worker-W.js", import.meta.url), { name: "aiao-desktop-sqlite" });'
    );
    await writeFile(join(root, 'worker-restore.js'), 'export{};');
    await mkdir(join(root, 'sqlite-wasm'));
    await writeFile(join(root, 'sqlite-wasm', 'wa-sqlite.wasm'), Buffer.from([0, 97, 115, 109]));
    await writeFile(join(root, 'sqlite-wasm', 'wa-sqlite-async.wasm'), Buffer.from([0, 97, 115, 109, 1]));
    const boot = bootFootprint(root);
    assert.deepEqual(boot.files.map(file => file.name).sort(), [
      'boundary.js',
      'catalog.js',
      'sqlite-core.js',
      'sqlite-wasm/wa-sqlite-async.wasm',
      'sqlite-wasm/wa-sqlite.wasm',
      'worker-W.js'
    ]);
    assert.equal(
      boot.rawBytes,
      boot.files.reduce((sum, file) => sum + file.bytes, 0)
    );
    assert.equal(
      boot.gzipBytes,
      boot.files.reduce((sum, file) => sum + file.gzipBytes, 0)
    );
    assert.ok(boot.files.every(file => file.bytes > 0 && file.gzipBytes > 0 && /^[a-f0-9]{64}$/.test(file.sha256)));
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

// 真实构建产物的只读断言：dist 未构建（如干净 CI 检出）时跳过，本地跑 build 后生效。
const distRoot = outputRoot;
const distPresent = existsSync(join(distRoot, 'index.html'));

test(
  'boot 体积覆盖当前构建产物：两个 wasm、zh 目录 chunk、sqlite 适配器及其专用 worker 闭包',
  { skip: distPresent ? false : `dist 未构建（${distRoot} 不存在，先跑 aiao-desktop-web:build）` },
  () => {
    const boot = bootFootprint(distRoot);
    const names = new Set(boot.files.map(file => file.name));
    assert.ok(names.has('sqlite-wasm/wa-sqlite.wasm'), 'boot 应包含 wa-sqlite.wasm');
    assert.ok(names.has('sqlite-wasm/wa-sqlite-async.wasm'), 'boot 应包含 wa-sqlite-async.wasm');
    const zhScripts = zhCatalogScripts(distRoot);
    assert.ok(zhScripts.size > 0, '构建里应能定位到 zh 目录 chunk（DESKTOP_MESSAGES_ZH 导出）');
    for (const name of zhScripts) {
      assert.ok(names.has(name), `boot 应包含 zh 目录脚本 ${name}`);
    }
    const sqliteScripts = sqliteAdapterScripts(distRoot);
    assert.ok(sqliteScripts.size > 0, '构建里应能定位到 sqlite 适配器边界（DesktopSqliteAdapter 导出）');
    for (const name of sqliteScripts) {
      assert.ok(names.has(name), `boot 应包含 sqlite 适配器脚本 ${name}`);
    }
    const workers = sqliteWorkerScripts(distRoot);
    assert.ok(workers.size > 0, 'boot 链应有工作线程脚本');
    for (const name of workers) {
      assert.ok(names.has(name), `boot 应包含 SQLite worker 依赖 ${name}`);
    }
    assert.ok(boot.files.every(file => file.bytes > 0 && file.gzipBytes > 0 && /^[a-f0-9]{64}$/.test(file.sha256)));
    assert.equal(
      boot.rawBytes,
      boot.files.reduce((sum, file) => sum + file.bytes, 0)
    );
  }
);
