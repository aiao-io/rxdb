import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { brotliCompressSync, gzipSync } from 'node:zlib';
import { verifyEmbeddedWeb } from './verify-embedded-web.mjs';

const entry = 'main-WEB123.js';
const stylesheet = 'styles-ABC123.css';
const musicChunk = 'chunk-Biok7KKk.js';
const music = Buffer.from('export const MusicApp = 1;');
const javascript = Buffer.from('globalThis.desktop = "current release";');
const css = Buffer.from('html { color: black; }');
const webIndex = `<link rel="stylesheet" href="${stylesheet}"><script src="${entry}" type="module"></script>`;
const nativeIndex = `<!DOCTYPE html><style nonce="__TAURI_STYLE_NONCE__"></style>${webIndex}`;
const hash = bytes => createHash('sha256').update(bytes).digest('hex');

function fixture(t, { index = nativeIndex, script = javascript, styles = css, compress = true, chunk = music } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-embedded-web-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const web = join(root, 'browser');
  const build = join(root, 'build');
  const assets = join(build, 'aiao-desktop-fixture/out/tauri-codegen-assets');
  mkdirSync(web);
  mkdirSync(assets, { recursive: true });
  writeFileSync(join(web, entry), javascript);
  writeFileSync(join(web, stylesheet), css);
  writeFileSync(join(web, 'index.html'), webIndex);
  writeFileSync(join(web, musicChunk), music);
  const pack = value => (compress ? brotliCompressSync(value) : Buffer.from(value));
  const packed = [
    ['index.html', index],
    ['entry.js', script],
    ['asset.css', styles],
    ['music.js', chunk]
  ].map(([name, value]) => {
    const bytes = pack(value);
    writeFileSync(join(assets, name), bytes);
    return bytes;
  });
  writeFileSync(join(assets, 'not-brotli.js'), 'unrelated cargo asset');
  const binary = join(root, 'aiao-desktop');
  writeFileSync(binary, Buffer.concat([Buffer.from('native fixture\0'), ...packed]));
  return { root, web, build, binary, packed };
}

test('从原生二进制验证经过改写的入口 HTML、与网页源相同的 JS 和 CSS', t => {
  for (const compress of [true, false]) {
    const { web, build, binary, packed } = fixture(t, { compress });
    const report = verifyEmbeddedWeb(web, build, [binary]);
    assert.deepEqual(report.source, {
      indexSha256: hash(webIndex),
      entry,
      entrySha256: hash(javascript),
      stylesheet,
      stylesheetSha256: hash(css)
    });
    assert.equal(report.executables[0].filename, 'aiao-desktop');
    const linked = report.executables[0].assets;
    assert.equal(linked.index.decodedSha256, hash(nativeIndex));
    assert.equal(linked.entry.decodedSha256, hash(javascript));
    assert.equal(linked.stylesheet.decodedSha256, hash(css));
    assert.equal(linked.entry.packedSha256, hash(packed[1]));
    assert.equal(linked.entry.encoding, compress ? 'br' : 'identity');
  }
});

test('拒绝同名旧内容、把入口写在注释里的 HTML、以及缺少样式引用的 HTML', t => {
  for (const [options, error] of [
    [{ script: Buffer.from('stale script') }, /main-WEB123\.js/],
    [{ styles: Buffer.from('stale styles') }, /styles-ABC123\.css/],
    [{ index: `<!-- ${webIndex} -->` }, /index\.html/],
    [{ index: `<script src="${entry}" type="module"></script>` }, /index\.html/]
  ]) {
    const { web, build, binary } = fixture(t, options);
    assert.throws(() => verifyEmbeddedWeb(web, build, [binary]), error);
  }
});

test('Cargo 目录里有正确的产物也不能替代每个可执行文件中的证据', t => {
  const { root, web, build, binary, packed } = fixture(t);
  const stale = join(root, 'aiao-desktop.exe');
  writeFileSync(stale, Buffer.concat([packed[0], packed[2]]));
  assert.throws(() => verifyEmbeddedWeb(web, build, [binary, stale]), /aiao-desktop\.exe: main-WEB123\.js/);
});

test('拒绝没有可执行文件或没有唯一入口的输入', t => {
  const { web, build, binary } = fixture(t);
  assert.throws(() => verifyEmbeddedWeb(web, build, []), /executable/);
  writeFileSync(join(web, 'index.html'), `${webIndex}${webIndex}`);
  assert.throws(() => verifyEmbeddedWeb(web, build, [binary]), /Web index/);
});

test('指定的按需模块必须和正式 Web 字节一致，且实际链接到每个候选', t => {
  const { root, web, build, binary, packed } = fixture(t);
  const report = verifyEmbeddedWeb(web, build, [binary], [musicChunk]);
  assert.deepEqual(report.source.additionalAssets, { [musicChunk]: hash(music) });
  assert.deepEqual(report.executables[0].additionalAssets[musicChunk], {
    decodedSha256: hash(music),
    decodedBytes: music.length,
    packedSha256: hash(packed[3]),
    packedBytes: packed[3].length,
    encoding: 'br'
  });
  const stale = join(root, 'aiao-desktop.exe');
  writeFileSync(stale, Buffer.concat(packed.slice(0, 3)));
  assert.throws(() => verifyEmbeddedWeb(web, build, [binary, stale], [musicChunk]), /aiao-desktop.exe: chunk-Biok7KKk/);

  const different = fixture(t, { chunk: Buffer.from('stale chunk') });
  assert.throws(
    () => verifyEmbeddedWeb(different.web, different.build, [different.binary], [musicChunk]),
    /no matching Web asset/u
  );
});

test('拒绝非允许的资源路径、重复名称及直接指定入口', t => {
  const { web, build, binary } = fixture(t);
  for (const names of [
    [`../${musicChunk}`],
    [musicChunk, musicChunk],
    [entry],
    ['redirect.js'],
    [''],
    ['initial-workspace/volume-no-digest.bin.gz'],
    [`../initial-workspace/volume-${'0'.repeat(64)}.bin.gz`]
  ]) {
    assert.throws(() => verifyEmbeddedWeb(web, build, [binary], names), /Invalid or duplicate Web asset/u);
  }
});

test('初始工作区归档必须与路径中的摘要相符并实际嵌入每个候选', t => {
  const { root, web, build, binary } = fixture(t);
  const volumeBody = Buffer.from('a synthetic starter workspace archive');
  const archive = gzipSync(volumeBody);
  const directory = 'initial-workspace';
  const name = `${directory}/volume-${hash(volumeBody)}.bin.gz`;
  mkdirSync(join(web, directory));
  writeFileSync(join(web, name), archive);
  const packed = brotliCompressSync(archive);
  writeFileSync(join(build, 'aiao-desktop-fixture/out/tauri-codegen-assets/starter.gz'), packed);
  assert.throws(() => verifyEmbeddedWeb(web, build, [binary], [name]), /one matching linked asset/u);
  const archiveBinary = join(root, 'with-starter.exe');
  writeFileSync(archiveBinary, Buffer.concat([readFileSync(binary), packed]));
  const report = verifyEmbeddedWeb(web, build, [archiveBinary], [name]);
  assert.deepEqual(report.source.additionalAssets, { [name]: hash(archive) });
  assert.equal(report.executables[0].additionalAssets[name].decodedSha256, hash(archive));

  writeFileSync(join(web, name), gzipSync('different volume at the same path'));
  assert.throws(() => verifyEmbeddedWeb(web, build, [archiveBinary], [name]), /archive digest/u);
  writeFileSync(join(web, name), volumeBody);
  assert.throws(() => verifyEmbeddedWeb(web, build, [archiveBinary], [name]), /archive gzip/u);
});
