import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { gzipSync } from 'node:zlib';

import { VENDOR_TOOLS } from '../vivari/prepare.mjs';
import { listDistFiles, parseHeadersFile, checkDist as validateDist } from './dist-check.mjs';

const runtimeBytes = Buffer.from('runtime fixture');
const runtimeAssets = [
  { path: 'pyodide/pyodide.asm.wasm', sha256: createHash('sha256').update(runtimeBytes).digest('hex') }
];
const checkDist = options => validateDist({ ...options, runtimeAssets });

const REQUIRED = {
  'Cross-Origin-Opener-Policy': 'same-origin',
  'Cross-Origin-Embedder-Policy': 'require-corp'
};
const GOOD_HEADERS = '/*\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Embedder-Policy: require-corp\n';

function vendorPack(tool) {
  const pkg = Buffer.from(JSON.stringify({ name: tool.packageName ?? tool.name, version: tool.version }));
  const cli = Buffer.from('console.log("fixture");');
  const header = Buffer.from(
    JSON.stringify({
      version: tool.version,
      files: [
        { p: 'package.json', o: 0, l: pkg.length },
        ...[tool.entry, ...(tool.entries ?? [])].map(p => ({ p, o: pkg.length, l: cli.length }))
      ]
    })
  );
  const length = Buffer.alloc(4);
  length.writeUInt32LE(header.length);
  return gzipSync(Buffer.concat([length, header, pkg, cli]));
}

async function fixture(t, files, { vendor = true, pwa = true } = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), 'aiao-desktop-dist-check-'));
  t.after(() => rm(root, { recursive: true, force: true }));
  const runtimes = vendor ? { 'vendor/pyodide/pyodide.asm.wasm': runtimeBytes } : {};
  const assets =
    vendor ? Object.fromEntries(VENDOR_TOOLS.map(tool => [`vendor/${tool.name}-pack.bin`, vendorPack(tool)])) : {};
  const hashTable = Object.fromEntries(
    ['index.html', 'main.js']
      .filter(name => Object.hasOwn(files, name))
      .map(name => [`/${name}`, createHash('sha1').update(files[name]).digest('hex')])
  );
  const manifest = {
    configVersion: 1,
    timestamp: 1,
    index: '/index.html',
    assetGroups: [{ name: 'desktop', urls: Object.keys(hashTable) }],
    hashTable
  };
  const serviceWorker = pwa ? { 'ngsw.json': JSON.stringify(manifest), 'ngsw-worker.js': 'worker' } : {};
  for (const [relative, content] of Object.entries({ ...assets, ...runtimes, ...serviceWorker, ...files })) {
    const file = path.join(root, relative);
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, content);
  }
  return root;
}

test('parseHeadersFile 按规则分组，忽略注释与空行，头名保持原样', () => {
  const rules = parseHeadersFile(
    [
      '# 说明',
      '/*',
      '  Cross-Origin-Opener-Policy: same-origin',
      '',
      '/assets/*',
      '  Cache-Control: public, max-age=60'
    ].join('\n')
  );
  assert.deepEqual([...rules.keys()], ['/*', '/assets/*']);
  assert.deepEqual(rules.get('/*'), [{ name: 'Cross-Origin-Opener-Policy', value: 'same-origin' }]);
  assert.deepEqual(rules.get('/assets/*'), [{ name: 'Cache-Control', value: 'public, max-age=60' }]);
});

test('parseHeadersFile 的值里可以有冒号', () => {
  const rules = parseHeadersFile('/*\n  Link: <https://a.example/x>; rel=preload\n');
  assert.deepEqual(rules.get('/*'), [{ name: 'Link', value: '<https://a.example/x>; rel=preload' }]);
});

test('parseHeadersFile 遇到没有规则的响应头时报错，不悄悄丢弃', () => {
  assert.throws(() => parseHeadersFile('  Cross-Origin-Opener-Policy: same-origin\n'), /没有归属的规则/);
});

test('listDistFiles 返回排序后的相对路径、大小和摘要', async t => {
  const root = await fixture(
    t,
    { 'index.html': 'abc', 'assets/b.js': 'bb', 'assets/a.js': 'a' },
    { vendor: false, pwa: false }
  );
  assert.deepEqual(await listDistFiles(root), [
    { path: 'assets/a.js', size: 1, sha256: createHash('sha256').update('a').digest('hex') },
    { path: 'assets/b.js', size: 2, sha256: createHash('sha256').update('bb').digest('hex') },
    { path: 'index.html', size: 3, sha256: createHash('sha256').update('abc').digest('hex') }
  ]);
});

test('产物合格时没有问题', async t => {
  const distDir = await fixture(t, {
    'index.html': '<app-root></app-root>',
    _headers: GOOD_HEADERS,
    'main.js': 'x'
  });
  const { files, problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.deepEqual(problems, []);
  assert.equal(files.length, 6 + VENDOR_TOOLS.length);
});

test('缺少 PWA 缓存清单或 Service Worker 时拒绝发布产物', async t => {
  const distDir = await fixture(t, { 'index.html': 'entry', _headers: GOOD_HEADERS }, { pwa: false });
  const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.equal(problems.length, 2);
  assert.ok(problems.some(item => item.includes('ngsw.json')));
  assert.ok(problems.some(item => item.includes('ngsw-worker.js')));
});

test('首页相同但缓存清单仍指向旧脚本字节时，发布预检失败', async t => {
  const before = Buffer.from('console.log(1)');
  const current = Buffer.from('console.log(2)');
  const distDir = await fixture(t, { 'index.html': 'entry', 'main.js': before, _headers: GOOD_HEADERS });
  await writeFile(path.join(distDir, 'main.js'), current);
  const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.deepEqual(problems, ['ngsw.json：/main.js 的缓存摘要与发布产物不一致']);
});

test('拒绝缺失的缓存资源、散落的摘要与路径外跳，不读取清单指定的外部文件', async t => {
  const distDir = await fixture(t, { 'index.html': 'entry', 'main.js': 'x', _headers: GOOD_HEADERS });
  await rm(path.join(distDir, 'main.js'));
  assert.deepEqual((await checkDist({ distDir, requiredHeaders: REQUIRED })).problems, [
    'ngsw.json：/main.js 不在发布产物中'
  ]);
  const manifestPath = path.join(distDir, 'ngsw.json');
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  manifest.assetGroups[0].urls[1] = '/%2e%2e/outside';
  manifest.hashTable['/%2e%2e/outside'] = manifest.hashTable['/main.js'];
  await writeFile(manifestPath, JSON.stringify(manifest));
  assert.match((await checkDist({ distDir, requiredHeaders: REQUIRED })).problems.join('；'), /缓存路径无效/u);
  delete manifest.hashTable['/%2e%2e/outside'];
  manifest.assetGroups[0].urls.pop();
  await writeFile(manifestPath, JSON.stringify(manifest));
  assert.match(
    (await checkDist({ distDir, requiredHeaders: REQUIRED })).problems.join('；'),
    /缓存分组与摘要表不一致/u
  );
});

test('拒绝 HTML 或未把首页列入缓存的清单，不修改原清单', async t => {
  for (const body of [
    '<html>SPA</html>',
    JSON.stringify({ configVersion: 1, timestamp: 1, index: '/index.html', assetGroups: [], hashTable: {} })
  ]) {
    const distDir = await fixture(t, { 'index.html': 'entry', 'ngsw.json': body, _headers: GOOD_HEADERS });
    const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
    assert.equal(problems.length, 1);
    assert.match(problems[0], /ngsw.json.*清单/u);
    assert.equal(await readFile(path.join(distDir, 'ngsw.json'), 'utf8'), body);
  }
});

test('产物目录不存在时提示先构建', async t => {
  const root = await fixture(t, {});
  const { problems } = await checkDist({ distDir: path.join(root, 'missing'), requiredHeaders: REQUIRED });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /先构建 aiao-desktop-web/);
});

test('缺 index.html 或缺 _headers 都报', async t => {
  const distDir = await fixture(t, { 'main.js': 'x' });
  const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.ok(problems.some(item => item.includes('index.html')));
  assert.ok(problems.some(item => item.includes('_headers')));
});

test('缺少跨源隔离响应头，或取值不对，指出是哪一个', async t => {
  const missing = await fixture(t, {
    'index.html': 'x',
    _headers: '/*\n  Cross-Origin-Opener-Policy: same-origin\n'
  });
  const wrongValue = await fixture(t, {
    'index.html': 'x',
    _headers: '/*\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Embedder-Policy: credentialless\n'
  });
  const first = await checkDist({ distDir: missing, requiredHeaders: REQUIRED });
  const second = await checkDist({ distDir: wrongValue, requiredHeaders: REQUIRED });
  assert.deepEqual(first.problems.length, 1);
  assert.match(first.problems[0], /Cross-Origin-Embedder-Policy/);
  assert.deepEqual(second.problems.length, 1);
  assert.match(second.problems[0], /Cross-Origin-Embedder-Policy.*require-corp/);
});

test('防嵌入响应头缺失或取值不对同样阻止发布，提示不再只说跨源隔离', async t => {
  const required = { ...REQUIRED, 'X-Frame-Options': 'SAMEORIGIN' };
  const missing = await fixture(t, { 'index.html': 'x', _headers: GOOD_HEADERS });
  const wrongValue = await fixture(t, { 'index.html': 'x', _headers: `${GOOD_HEADERS}  X-Frame-Options: ALLOWALL\n` });
  const first = await checkDist({ distDir: missing, requiredHeaders: required });
  const second = await checkDist({ distDir: wrongValue, requiredHeaders: required });
  assert.equal(first.problems.length, 1);
  assert.match(first.problems[0], /缺少 X-Frame-Options: SAMEORIGIN/);
  assert.doesNotMatch(first.problems[0], /终端依赖跨源隔离/);
  assert.equal(second.problems.length, 1);
  assert.match(second.problems[0], /X-Frame-Options 是 ALLOWALL，应为 SAMEORIGIN/);
});

test('同一个响应头写了多次会被 Pages 拼成无效值，要报', async t => {
  const distDir = await fixture(t, {
    'index.html': 'x',
    _headers: `${GOOD_HEADERS}\n/assets/*\n  Cross-Origin-Embedder-Policy: require-corp\n`
  });
  const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.equal(problems.length, 1);
  assert.match(problems[0], /Cross-Origin-Embedder-Policy.*2 次/);
});

test('响应头只写在 /* 以外的规则里，不算全站生效', async t => {
  const distDir = await fixture(t, {
    'index.html': 'x',
    _headers: '/assets/*\n  Cross-Origin-Opener-Policy: same-origin\n  Cross-Origin-Embedder-Policy: require-corp\n'
  });
  const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
  assert.equal(problems.length, 2);
  assert.match(problems[0], /\/\*/);
});

test('漏发任何一个包管理器资源都阻止发布', async t => {
  for (const tool of VENDOR_TOOLS) {
    const distDir = await fixture(t, { 'index.html': 'x', _headers: GOOD_HEADERS });
    await rm(path.join(distDir, `vendor/${tool.name}-pack.bin`));
    const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
    assert.equal(problems.length, 1);
    assert.match(problems[0], new RegExp(`${tool.name}-pack\\.bin`));
  }
});

test('包管理器资源是 HTML、损坏的 gzip 或错误版本时阻止发布', async t => {
  const tool = VENDOR_TOOLS[0];
  for (const bytes of [
    Buffer.from('<html>fallback</html>'),
    Buffer.from([31, 139]),
    vendorPack({ ...tool, version: '0.0.0' })
  ]) {
    const distDir = await fixture(t, {
      'index.html': 'x',
      _headers: GOOD_HEADERS,
      [`vendor/${tool.name}-pack.bin`]: bytes
    });
    const { problems } = await checkDist({ distDir, requiredHeaders: REQUIRED });
    assert.equal(problems.length, 1);
    assert.match(problems[0], /npm-pack\.bin/);
  }
});

test('Python 同源资源缺失或被 HTML 替换时阻止发布', async t => {
  const distDir = await fixture(t, { 'index.html': 'x', _headers: GOOD_HEADERS });
  const file = path.join(distDir, 'vendor/pyodide/pyodide.asm.wasm');
  await rm(file);
  assert.match((await checkDist({ distDir, requiredHeaders: REQUIRED })).problems[0], /pyodide.*缺失/);
  await writeFile(file, '<html>SPA</html>');
  assert.match((await checkDist({ distDir, requiredHeaders: REQUIRED })).problems[0], /pyodide.*校验/);
});
