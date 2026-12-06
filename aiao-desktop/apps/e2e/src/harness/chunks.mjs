import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { gzipSync } from 'node:zlib';

/** 一个脚本静态 import 的同级脚本（`import…from"./x.js"` 与 `import"./x.js"`；动态 `import("./x.js")` 不算）。 */
export function staticImports(source) {
  const names = new Set();
  for (const match of source.matchAll(/(?:\bfrom|\bimport)\s*["']\.\/([^"']+\.js)["']/g)) names.add(match[1]);
  return [...names];
}

export function scriptClosure(distRoot, entries, imports = staticImports) {
  const queue = [...entries];
  const seen = new Set();
  while (queue.length) {
    const name = queue.pop();
    // 产物里的字符串（示例代码、文档）也可能长得像 import，只认确实存在的 chunk 文件
    if (seen.has(name) || !existsSync(join(distRoot, name))) continue;
    seen.add(name);
    queue.push(...imports(readFileSync(join(distRoot, name), 'utf8')));
  }
  return seen;
}

/**
 * 首屏会下载的脚本（ADESK-US-206）：index.html 里的 `<script src>` 与 `modulepreload`，加上它们的静态 import 闭包。
 *
 * @param {string} distRoot web 的构建产物目录
 * @returns {Set<string>} 文件名集合
 */
export function initialScripts(distRoot) {
  const html = readFileSync(join(distRoot, 'index.html'), 'utf8');
  const entries = [...html.matchAll(/(?:src|href)="([^"]+\.js)"/g)]
    .map(match => match[1])
    .filter(name => !name.includes('/'));
  return scriptClosure(distRoot, entries);
}

/** 产物根目录下按需加载的脚本：不在首屏集合里、也不是工作线程脚本。 */
export function lazyScripts(distRoot) {
  const initial = initialScripts(distRoot);
  return new Set(
    readdirSync(distRoot).filter(name => name.endsWith('.js') && !initial.has(name) && !name.startsWith('worker'))
  );
}

/** 请求 URL 对应的产物根目录脚本名；不是同源根目录脚本时为 `null`。 */
export function scriptNameOf(url, origin) {
  if (!url.startsWith(`${origin}/`)) return null;
  const path = new URL(url).pathname.slice(1);
  return /^[\w.-]+\.js$/.test(path) ? path : null;
}

/** Angular 编译产物里的组件声明：`selectors:[["app-notes"]]`（字符串可能是反引号或双引号）。 */
const COMPONENT_SELECTOR = /selectors:\[\[[`"](app-[\w-]+)[`"]\]/g;
/** 数据域种子模块里的声明：`domain:`notes`,version:1`。 */
const SEED_DOMAIN = /domain:[`"]([a-z]+)[`"],version:\d+/g;

function declarations(distRoot, pattern) {
  const found = new Map();
  for (const name of readdirSync(distRoot).filter(file => file.endsWith('.js'))) {
    const names = [
      ...new Set([...readFileSync(join(distRoot, name), 'utf8').matchAll(pattern)].map(match => match[1]))
    ];
    if (names.length > 0) found.set(name, names);
  }
  return found;
}

/**
 * 构建里每个脚本声明的 `app-*` 组件选择器：脚本名 → 选择器。用来知道「某个应用的组件在哪个 chunk 里」，
 * 不需要 import web 的源码（D-02）。
 *
 * @param {string} distRoot
 * @returns {Map<string, string[]>}
 */
export const componentScripts = distRoot => declarations(distRoot, COMPONENT_SELECTOR);

/**
 * 构建里每个脚本声明的数据域种子：脚本名 → 数据域名。种子模块是动态导入的，数据域第一次被读取才会下载。
 *
 * @param {string} distRoot
 * @returns {Map<string, string[]>}
 */
export const seedScripts = distRoot => declarations(distRoot, SEED_DOMAIN);

/** Vivari SDK 在所有构建中保留公开的错误名称。 */
export const terminalRuntimeScripts = distRoot => [
  ...declarations(distRoot, /\bthis\.name\s*=\s*[`"](VivariError)[`"]/g).keys()
];

/** 通过产物保留的模块导出名定位初始磁盘内容、图片编码器及其静态依赖。 */
export function diskImageSeedScripts(distRoot) {
  const seeds = declarations(
    distRoot,
    /\bexport\s*\{[^{}]*\bas\s+(photoEncoder|buildSeed|seedInitialVolume)\b[^{}]*\}/g
  );
  return scriptClosure(distRoot, seeds.keys());
}

/**
 * 通过产物保留的模块导出名定位桌面 sqlite 适配器边界（`desktop-sqlite.ts`）与它的静态依赖。
 * 适配器不在首屏静态闭包里，开机连库时才按需下载，属于壳层（ADESK-US-132 AC15）。
 */
export function sqliteAdapterScripts(distRoot) {
  const boundary = declarations(distRoot, /\bexport\s*\{[^{}]*\bas\s+(DesktopSqliteAdapter)\b[^{}]*\}/g);
  return scriptClosure(
    distRoot,
    [...boundary.keys()].filter(name => !name.startsWith('worker-'))
  );
}

const SQLITE_WORKER =
  /\bnew\s+Worker\(\s*new\s+URL\(\s*[`"'](?:\.\/)?([\w.-]+\.js)[`"']\s*,\s*import\.meta\.url\s*\)\s*,\s*\{[^{}]*\bname\s*:\s*[`"']aiao-desktop-sqlite[`"'][^{}]*\}/g;
const DYNAMIC_SCRIPT = /\bimport\(\s*[`"']\.\/([\w.-]+\.js)[`"']\s*\)/g;

/**
 * 从登录入口和桌面壳定位 SQLite Worker 创建点，计入其静态依赖和按需 VFS 加载器。
 * 这仍是该 worker 的上限，不含备份恢复 worker 的适配器副本或 PWA 后台缓存。
 */
export function sqliteWorkerScripts(distRoot) {
  const desktop = scriptClosure(distRoot, scriptsDeclaring(componentScripts(distRoot), 'app-root'));
  const startup = new Set([...initialScripts(distRoot), ...desktop]);
  const entries = [...startup].flatMap(name =>
    [...readFileSync(join(distRoot, name), 'utf8').matchAll(SQLITE_WORKER)].map(match => match[1])
  );
  return scriptClosure(distRoot, entries, source => [
    ...staticImports(source),
    ...[...source.matchAll(DYNAMIC_SCRIPT)].map(match => match[1])
  ]);
}

/**
 * 中文界面文案目录 chunk（`DESKTOP_MESSAGES_ZH` 导出）及其静态 import 闭包。
 * 该 chunk 在 i18n 模块求值时就随 bootstrap 并行取回（所有设备都会下载），zh 设备在 bootstrap 前
 * `await` 它；与 sqlite 适配器一样属于 official initialFootprint 口径之外的 boot 链字节。
 *
 * @param {string} distRoot web 的构建产物目录
 * @returns {Set<string>} 文件名集合
 */
export function zhCatalogScripts(distRoot) {
  const catalog = declarations(distRoot, /\bexport\s*\{[^{}]*\bas\s+(DESKTOP_MESSAGES_ZH)\b[^{}]*\}/g);
  return scriptClosure(distRoot, catalog.keys());
}

/** 网页启动后加载的 PWA 暖缓存入口与静态依赖；它不属于开机连库字节。 */
export function pwaPrefetchScripts(distRoot) {
  const entry = declarations(distRoot, /\bexport\s*\{[^{}]*\bas\s+(startNgswPrefetch)\b[^{}]*\}/g);
  return scriptClosure(distRoot, entry.keys());
}

/** 声明表里声明了 `name` 的脚本。 */
export const scriptsDeclaring = (table, name) =>
  [...table].filter(([, names]) => names.includes(name)).map(([script]) => script);

/** 首屏脚本闭包与样式的原始字节、逐文件 gzip 字节和摘要；不包含 HTML、工作线程和动态模块。 */
export function initialFootprint(distRoot) {
  const html = readFileSync(join(distRoot, 'index.html'), 'utf8');
  const styles = [...html.matchAll(/<link\b[^>]*href="([^"/]+\.css)"/g)].map(match => match[1]);
  const files = [...new Set([...initialScripts(distRoot), ...styles])].sort().map(name => {
    const content = readFileSync(join(distRoot, name));
    return {
      name,
      bytes: content.byteLength,
      gzipBytes: gzipSync(content, { level: 9 }).byteLength,
      sha256: createHash('sha256').update(content).digest('hex')
    };
  });
  return {
    files,
    rawBytes: files.reduce((sum, file) => sum + file.bytes, 0),
    gzipBytes: files.reduce((sum, file) => sum + file.gzipBytes, 0)
  };
}

/**
 * 开机连库链的体积（整体上限）：sqlite 适配器闭包、工作线程闭包、中文文案目录 chunk 与 `sqlite-wasm/` 下的 wasm。
 * official initialFootprint 口径不含动态模块与工作线程，这部分单独门禁；与 initialFootprint 允许重叠
 * （当前构建约有 6 个脚本同时在两个集合里，initial 闭包膨胀会同时触动两条 check）。
 * 两个 wasm 分别覆盖 OPFS 与 IndexedDB 路径，不代表同一次开机会下载两份。
 * wasm 的文件名带 `sqlite-wasm/` 子目录前缀，与产物根目录下的脚本区分；旧基线产物没有该目录时跳过 wasm。
 *
 * @param {string} distRoot web 的构建产物目录
 * @returns {{ files: Array<{ name: string, bytes: number, gzipBytes: number, sha256: string }>, rawBytes: number, gzipBytes: number }} 文件清单与汇总
 */
export function bootFootprint(distRoot) {
  const scripts = new Set([
    ...sqliteAdapterScripts(distRoot),
    ...sqliteWorkerScripts(distRoot),
    ...zhCatalogScripts(distRoot)
  ]);
  const wasmDir = join(distRoot, 'sqlite-wasm');
  const wasm =
    existsSync(wasmDir) ?
      readdirSync(wasmDir)
        .filter(name => name.endsWith('.wasm'))
        .map(name => `sqlite-wasm/${name}`)
    : [];
  const files = [...new Set([...scripts, ...wasm])].sort().map(name => {
    const content = readFileSync(join(distRoot, name));
    return {
      name,
      bytes: content.byteLength,
      gzipBytes: gzipSync(content, { level: 9 }).byteLength,
      sha256: createHash('sha256').update(content).digest('hex')
    };
  });
  return {
    files,
    rawBytes: files.reduce((sum, file) => sum + file.bytes, 0),
    gzipBytes: files.reduce((sum, file) => sum + file.gzipBytes, 0)
  };
}
