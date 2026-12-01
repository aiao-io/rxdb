import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

import {
  componentScripts,
  diskImageSeedScripts,
  initialFootprint,
  initialScripts,
  lazyScripts,
  scriptNameOf,
  scriptsDeclaring,
  seedScripts,
  sqliteAdapterScripts,
  staticImports,
  terminalRuntimeScripts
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

test('磁盘图片种子脚本包含编码器和共享插画，动态导入的应用不在集合内', async () => {
  const root = await mkdtemp(join(tmpdir(), 'disk-image-chunks-spec-'));
  try {
    await writeFile(join(root, 'encoder.js'), 'import"./photo-art.js";export{x as photoEncoder};');
    await writeFile(join(root, 'photo-art.js'), 'export{a};');
    await writeFile(join(root, 'main.js'), 'const encode=()=>import("./encoder.js");');
    await writeFile(join(root, 'app.js'), 'import"./photo-art.js";export{b as ShelfApp};');
    assert.deepEqual([...diskImageSeedScripts(root)].sort(), ['encoder.js', 'photo-art.js']);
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
