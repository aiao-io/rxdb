import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { lstat, readFile, readdir, realpath } from 'node:fs/promises';
import { basename, isAbsolute, join, relative, sep } from 'node:path';

const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const isFingerprint = value =>
  Number.isSafeInteger(value?.bytes) &&
  value.bytes > 0 &&
  typeof value.sha256 === 'string' &&
  /^[a-f0-9]{64}$/u.test(value.sha256);
const isComponent = name =>
  typeof name === 'string' &&
  /^[a-z0-9_][a-z0-9_. -]*$/iu.test(name) &&
  !/[. ]$/u.test(name) &&
  !/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])(?:\.|$)/iu.test(name);

function parsePin(bytes) {
  const { archive, members } = JSON.parse(bytes);
  assert(isFingerprint(archive) && isComponent(archive.root), 'Invalid pinned transfer archive.');
  assert(Array.isArray(members) && members.length > 0, 'Invalid pinned transfer members.');
  const paths = new Map();
  const folded = new Map();
  for (const member of members) {
    const path = member?.path;
    const parts = typeof path === 'string' ? path.split('/') : [];
    assert(isFingerprint(member) && parts.length && parts.every(isComponent), 'Invalid pinned transfer member.');
    for (const [index, part] of parts.entries()) {
      const key = parts.slice(0, index).concat(part).join('/');
      const normalized = key.toLowerCase();
      const type = index === parts.length - 1 ? 'file' : 'directory';
      const existing = folded.get(normalized);
      assert(
        !existing || (existing.path === key && existing.type === type && type === 'directory'),
        `Duplicate or conflicting member: ${path}`
      );
      folded.set(normalized, { path: key, type });
      paths.set(key, type === 'file' ? member : null);
    }
  }
  return { archive, paths };
}

async function requireFile(file, label) {
  const stat = await lstat(file, { throwIfNoEntry: false });
  assert(stat?.isFile(), `Expected a regular file: ${label}`);
  return stat;
}

async function checkFile(file, expected, label) {
  const stat = await requireFile(file, label);
  assert.equal(stat.size, expected.bytes, `${label} byte count differs from the pin.`);
  const hash = createHash('sha256');
  let bytes = 0;
  for await (const chunk of createReadStream(file)) {
    bytes += chunk.length;
    hash.update(chunk);
  }
  assert.equal(bytes, expected.bytes, `${label} byte count differs from the pin.`);
  assert.equal(hash.digest('hex'), expected.sha256, `${label} SHA-256 differs from the pin.`);
}

async function requireDirectory(path, label) {
  const stat = await lstat(path, { throwIfNoEntry: false });
  assert(stat?.isDirectory(), `Expected a regular directory: ${label}`);
}

function isOutside(root, file) {
  const path = relative(root, file);
  return path === '..' || path.startsWith(`..${sep}`) || isAbsolute(path);
}

async function checkEntries(root, paths, prefix = '') {
  const directory = join(root, prefix);
  const entries = await readdir(directory);
  const expected = [...paths.keys()].filter(path => path.slice(0, path.lastIndexOf('/') + 1) === prefix);
  const expectedNames = new Set(expected.map(path => path.slice(prefix.length)));
  for (const name of entries) assert(expectedNames.has(name), `Unexpected extracted entry: ${prefix}${name}`);
  for (const path of expected) {
    const file = join(root, path);
    assert(entries.includes(path.slice(prefix.length)), `Missing extracted entry: ${path}`);
    const member = paths.get(path);
    if (member) await checkFile(file, member, `Extracted member ${path}`);
    else {
      await requireDirectory(file, path);
      await checkEntries(root, paths, `${path}/`);
    }
  }
}

/** 只读取传输 ZIP 和解压文件，以事先独立保存的清单为准，不解压或运行程序。 */
export async function verifyWindowsTransfer({ pin, zip, extracted }) {
  await requireFile(pin, 'external pin');
  if (extracted) {
    await requireDirectory(extracted, 'extracted kit');
    assert(
      isOutside(await realpath(extracted), await realpath(pin)),
      'Keep the independent pin outside the extracted kit.'
    );
  }
  const pinBytes = await readFile(pin);
  const { archive, paths } = parsePin(pinBytes);
  await checkFile(zip, archive, 'ZIP');
  if (extracted) {
    assert.equal(basename(extracted), archive.root, 'Wrong extracted kit root name.');
    await checkEntries(extracted, paths);
  }
  return {
    pinSha256: sha256(pinBytes),
    archive: { bytes: archive.bytes, sha256: archive.sha256, root: archive.root },
    membersChecked: extracted ? [...paths.values()].filter(Boolean).length : null,
    windowsRuntime: 'not-verified',
    officialDistribution: 'not-verified'
  };
}

if (import.meta.main) {
  try {
    const [pin, zip, extracted, ...extra] = process.argv.slice(2);
    assert(
      pin && zip && !extra.length,
      'Usage: verify-windows-transfer.mjs <external-pin.json> <kit.zip> [extracted-root]'
    );
    console.log(JSON.stringify(await verifyWindowsTransfer({ pin, zip, extracted }), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
