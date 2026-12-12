import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { gunzipSync, gzipSync } from 'node:zlib';

import manifest from './tools.json' with { type: 'json' };

export const VENDOR_TOOLS = manifest.tools;
/** pnpm 11 的 store 索引走 node:sqlite，内核默认从源根 `/vendor/sqlite/sqlite3.wasm` 取引擎，与工具包同源托管。 */
export const SQLITE_WASM = manifest.sqliteWasm;
export const VENDOR_DIRECTORY = fileURLToPath(
  new URL('../../../node_modules/.cache/aiao-desktop/vivari/vendor', import.meta.url)
);
const execute = promisify(execFile);

/** 校验 Vivari 专用 gzip 包的版本、索引、包信息和命令入口，拒绝缺失或损坏的资源。 */
export function validateVendorPack(bytes, tool) {
  const raw = gunzipSync(bytes);
  const headerLength = raw.readUInt32LE(0);
  const header = JSON.parse(raw.subarray(4, 4 + headerLength).toString('utf8'));
  if (header.version !== tool.version)
    throw new Error(`${tool.name} 版本不匹配：${header.version}，要求 ${tool.version}`);
  const start = 4 + headerLength;
  const files = new Map();
  for (const { p, o, l } of header.files) {
    if (!Number.isInteger(o) || !Number.isInteger(l) || o < 0 || l < 0 || start + o + l > raw.length)
      throw new Error(`${tool.name} 资源索引损坏：${p}`);
    files.set(p, raw.subarray(start + o, start + o + l));
  }
  for (const entry of [tool.entry, ...(tool.entries ?? [])]) {
    if (!files.get(entry)?.length) throw new Error(`${tool.name} 缺少命令入口：${entry}`);
  }
  const pkg = JSON.parse(files.get('package.json')?.toString('utf8') ?? 'null');
  if (pkg?.name !== (tool.packageName ?? tool.name) || pkg.version !== tool.version)
    throw new Error(`${tool.name} 包信息或版本不匹配`);
}

/** 按 Vivari 1.3.0 的索引格式打包，保留原始字节并排除浏览器无法加载的原生扩展。 */
export async function packDirectory(directory, tool) {
  const entries = await readdir(directory, { recursive: true, withFileTypes: true });
  const paths = entries
    .filter(entry => entry.isFile() && !entry.name.endsWith('.node'))
    .map(entry => relative(directory, join(entry.parentPath, entry.name)).replaceAll('\\', '/'))
    .sort();
  const contents = await Promise.all(paths.map(path => readFile(join(directory, path))));
  let offset = 0;
  const files = paths.map((path, index) => {
    const file = { p: path, o: offset, l: contents[index].length };
    offset += file.l;
    return file;
  });
  const header = Buffer.from(JSON.stringify({ version: tool.version, files }));
  const length = Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  const bytes = gzipSync(Buffer.concat([length, header, ...contents]), { level: 9 });
  validateVendorPack(bytes, tool);
  return bytes;
}

/** 下载固定资源，给大型 WASM / wheel 留出传输时间，并在失败时保留资源名。 */
export async function fetchVendorBytes(url, label, fetchAsset) {
  try {
    const response = await fetchAsset(url, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return Buffer.from(await response.arrayBuffer());
  } catch (error) {
    throw new Error(`${label} 下载失败：${error.message}`, { cause: error });
  }
}

/** 校验固定发布包的完整性，在临时目录中解包，使用完立即删除。 */
export async function withVendorArchive(tool, fetchAsset, consume) {
  const archive = await fetchVendorBytes(tool.tarball, tool.name, fetchAsset);
  const integrity = `sha512-${createHash('sha512').update(archive).digest('base64')}`;
  if (integrity !== tool.integrity) throw new Error(`${tool.name} 下载内容校验失败`);
  const scratch = await mkdtemp(join(tmpdir(), 'aiao-vivari-vendor-'));
  try {
    await writeFile(join(scratch, 'package.tgz'), archive);
    await mkdir(join(scratch, 'package'));
    await execute('tar', [
      '-xzf',
      join(scratch, 'package.tgz'),
      '-C',
      join(scratch, 'package'),
      '--strip-components=1'
    ]);
    return await consume(join(scratch, 'package'));
  } finally {
    await rm(scratch, { recursive: true, force: true });
  }
}

async function buildTool(outputDir, tool, fetchAsset) {
  await withVendorArchive(tool, fetchAsset, async directory => {
    if (tool.engine) await prepareGoEngine(directory, tool.engine);
    const bytes = await packDirectory(directory, tool);
    const staged = join(outputDir, `${tool.name}-pack.${process.pid}.tmp`);
    await writeFile(staged, bytes);
    await rename(staged, join(outputDir, `${tool.name}-pack.bin`));
  });
}

async function prepareGoEngine(directory, launcherPath) {
  const launcher = await readFile(join(directory, launcherPath), 'utf8');
  const start = launcher.indexOf('const encoder');
  const end = launcher.indexOf('const go = new Go()');
  if (start < 0 || end <= start) throw new Error('tsgo 的 Go 引擎结构已改变，需核对 Vivari 加载器');
  const engine = `const fs = globalThis.fs;\n${launcher.slice(start, end).trim()}\nmodule.exports = { Go };\n`;
  await writeFile(join(directory, 'wasm_exec.cjs'), engine);
}

/** 下载并校验 sqlite 引擎；已有字节数与 SHA-256 都合格的产物时不联网。 */
async function prepareSqliteWasm(outputDir, spec, fetchAsset) {
  const target = join(outputDir, 'sqlite', 'sqlite3.wasm');
  const cached = await readFile(target).catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  if (cached) {
    if (cached.length === spec.bytes && createHash('sha256').update(cached).digest('hex') === spec.sha256) return;
    throw new Error('sqlite3.wasm 缓存内容与钉死的字节数或 SHA-256 不符');
  }
  const bytes = await fetchVendorBytes(spec.url, 'sqlite3.wasm', fetchAsset);
  if (bytes.length !== spec.bytes || createHash('sha256').update(bytes).digest('hex') !== spec.sha256)
    throw new Error('sqlite3.wasm 下载内容与钉死的字节数或 SHA-256 不符');
  await mkdir(dirname(target), { recursive: true });
  /* 与工具包、运行时同样先写暂存再改名：中断的写入不能留下截断文件，被下次准备当成损坏缓存。 */
  const staged = `${target}.${process.pid}.tmp`;
  await writeFile(staged, bytes);
  await rename(staged, target);
}

/** 从固定版本与 SHA-512 校验过的 npm 发布包生成同源资源；已有合格资源时可以离线构建。 */
export async function prepareVendor({
  outputDir = VENDOR_DIRECTORY,
  tools = VENDOR_TOOLS,
  sqliteWasm = SQLITE_WASM,
  fetchAsset = fetch
} = {}) {
  await mkdir(outputDir, { recursive: true });
  for (const tool of tools) {
    const cached = await readFile(join(outputDir, `${tool.name}-pack.bin`)).catch(error => {
      if (error.code !== 'ENOENT') throw error;
      return null;
    });
    if (cached) validateVendorPack(cached, tool);
    else await buildTool(outputDir, tool, fetchAsset);
  }
  if (sqliteWasm) await prepareSqliteWasm(outputDir, sqliteWasm, fetchAsset);
}
