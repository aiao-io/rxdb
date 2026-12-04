#!/usr/bin/env node
/**
 * 同步 en api 树（§8-22）：`website/docs/api`（typedoc 生成、CI 每轮由 website:api-docs
 * 重建）是事实源，本脚本变换出 i18n/en 的镜像：所有 `Defined in: <path>:<line>` 行
 * 链接化到当前提交的 GitHub blob 地址。zh 树重生成后 en 树同拍，两个树的 API 内容
 * 永远同代，不再存在无再生成机制的手工快照。
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const websiteRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const zh = join(websiteRoot, 'docs', 'api');
const en = join(websiteRoot, 'i18n', 'en', 'docusaurus-plugin-content-docs', 'current', 'api');
const sha = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: websiteRoot, encoding: 'utf8' }).trim();
const blobBase = `https://github.com/aiao-io/rxdb/blob/${sha}/`;

const definedIn = /^Defined in: (.+):(\d+)$/gm;

function transform(content) {
  return content.replace(definedIn, (_, path, line) => {
    const display = path.replace(/^packages\//, '');
    return `Defined in: [${display}:${line}](${blobBase}${path}#L${line})`;
  });
}

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

rmSync(en, { recursive: true, force: true });
for (const file of walk(zh)) {
  const target = join(en, relative(zh, file));
  mkdirSync(dirname(target), { recursive: true });
  const content = readFileSync(file);
  writeFileSync(target, file.endsWith('.md') ? transform(content.toString('utf8')) : content);
}
console.log(`en api tree synced at ${sha}`);
