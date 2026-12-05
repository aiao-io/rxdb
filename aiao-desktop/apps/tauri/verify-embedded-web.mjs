import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { globSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { brotliDecompressSync } from 'node:zlib';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const indexName = 'index.html';

function indexReferences(index) {
  const html = index.toString('utf8').replace(/<!--[\s\S]*?-->/gu, '');
  const entries = [...html.matchAll(/<script\b(?=[^>]*\stype="module")(?=[^>]*\ssrc="(main-[A-Z0-9]+\.js)")[^>]*>/gu)];
  const styles = [
    ...html.matchAll(/<link\b(?=[^>]*\srel="stylesheet")(?=[^>]*\shref="(styles-[A-Z0-9]+\.css)")[^>]*>/gu)
  ];
  if (entries.length !== 1 || styles.length !== 1) return null;
  return { entry: entries[0][1], stylesheet: styles[0][1] };
}

function matchAsset(packed, { maxBytes, matches }) {
  if (matches(packed)) return { decoded: packed, encoding: 'identity' };
  let decoded;
  try {
    decoded = brotliDecompressSync(packed, { maxOutputLength: maxBytes });
  } catch {
    return null;
  }
  return matches(decoded) ? { decoded, encoding: 'br' } : null;
}

function candidates(cargoBuild, spec) {
  const type = spec.name.split('.').at(-1);
  const paths = globSync(`aiao-desktop-*/out/tauri-codegen-assets/*.${type}`, { cwd: cargoBuild });
  const unique = new Map();
  for (const path of paths) {
    const packed = readFileSync(join(cargoBuild, path));
    const match = matchAsset(packed, spec);
    if (match) unique.set(sha256(packed), { packed, ...match });
  }
  assert(unique.size > 0, `${spec.name}: no matching Web asset in the Cargo build directory.`);
  return unique;
}

function describeLinkedAsset(binary, candidates, label) {
  const matches = [...candidates].filter(([, { packed }]) => binary.includes(packed));
  assert.equal(matches.length, 1, `${label}: expected one matching linked asset, got ${matches.length}.`);
  const [[packedSha256, { packed, decoded, encoding }]] = matches;
  return {
    decodedSha256: sha256(decoded),
    decodedBytes: decoded.length,
    packedSha256,
    packedBytes: packed.length,
    encoding
  };
}

export function verifyEmbeddedWeb(web, cargoBuild, binaries) {
  assert(binaries.length > 0, 'At least one native executable is required.');
  const index = readFileSync(join(web, indexName));
  const refs = indexReferences(index);
  assert(refs, 'Web index must identify one hashed module entry and one hashed stylesheet.');
  const { entry, stylesheet } = refs;
  const files = { entry: readFileSync(join(web, entry)), stylesheet: readFileSync(join(web, stylesheet)) };
  const exact = (key, bytes) => {
    assert(bytes.length > 0, `${refs[key]}: empty Web asset.`);
    return { name: refs[key], maxBytes: bytes.length, matches: value => value.equals(bytes) };
  };
  const specs = {
    index: {
      name: indexName,
      maxBytes: index.length + 16 * 1024,
      matches: value => {
        const linked = indexReferences(value);
        return linked?.entry === entry && linked?.stylesheet === stylesheet;
      }
    },
    entry: exact('entry', files.entry),
    stylesheet: exact('stylesheet', files.stylesheet)
  };
  const assets = Object.entries(specs).map(([key, spec]) => [key, spec.name, candidates(cargoBuild, spec)]);
  return {
    source: {
      indexSha256: sha256(index),
      entry,
      entrySha256: sha256(files.entry),
      stylesheet,
      stylesheetSha256: sha256(files.stylesheet)
    },
    executables: binaries.map(path => {
      const binary = readFileSync(path);
      const filename = basename(path);
      const linked = assets.map(([key, name, values]) => [
        key,
        describeLinkedAsset(binary, values, `${filename}: ${name}`)
      ]);
      return { filename, executableSha256: sha256(binary), assets: Object.fromEntries(linked) };
    })
  };
}

if (import.meta.main) {
  try {
    const [web, cargoBuild, ...binaries] = process.argv.slice(2);
    assert(
      web && cargoBuild && binaries.length,
      'Usage: verify-embedded-web.mjs <browser-dist> <cargo-build> <executable> [...]'
    );
    console.log(JSON.stringify(verifyEmbeddedWeb(web, cargoBuild, binaries), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
