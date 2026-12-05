import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { isDeepStrictEqual } from 'node:util';

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);
const positiveInteger = value => Number.isSafeInteger(value) && value > 0;
const marker = 'Aiao Desktop native offline persistence probe.';

function readReceipt(path) {
  const name = basename(path);
  let bytes;
  try {
    bytes = readFileSync(path);
  } catch {
    throw new Error(`Cannot read ${name}.`);
  }
  try {
    return { data: JSON.parse(bytes), sha256: digest(bytes) };
  } catch {
    throw new Error(`Invalid JSON in ${name}.`);
  }
}

function validateCandidate(actual, expected) {
  assert(actual && isDeepStrictEqual(actual, expected), 'Candidate differs from the pinned bundle evidence.');
  assert(
    actual.identifier === 'io.aiao.desktop.workspace-test' &&
      typeof actual.version === 'string' &&
      /^\d+\.\d+\.\d+$/u.test(actual.version) &&
      ['arm64', 'x86_64', 'x86_64 arm64', 'arm64 x86_64'].includes(actual.architecture) &&
      isDigest(actual.binarySha256) &&
      isDigest(actual.codeResourcesSha256),
    'Invalid isolated macOS candidate fingerprint.'
  );
}

function networkTime(receipt) {
  assert(
    receipt?.defaultIPv4 === false && receipt.defaultIPv6 === false && receipt.activeInterfacesReported === false,
    'A network checkpoint is missing or connected.'
  );
  const time = Date.parse(receipt.at);
  assert(Number.isFinite(time) && new Date(time).toISOString() === receipt.at, 'Invalid network timestamp.');
  return time;
}

function checkSnapshot(workspace, firstStart, firstEnd) {
  const { database, registry } = workspace?.sqliteQuickCheck ?? {};
  assert(database === 'ok' && registry === 'ok', 'Both SQLite quick checks must be ok.');
  const { version, seededAt } = workspace.diskSeed ?? {};
  assert(
    positiveInteger(version) && Number.isSafeInteger(seededAt) && seededAt >= firstStart && seededAt <= firstEnd,
    'Disk seed must come from the first launch window.'
  );
  assert(positiveInteger(workspace.fileRows) && positiveInteger(workspace.bodies), 'Invalid workspace counts.');
  assert(isDigest(workspace.fileRowsSha256) && isDigest(workspace.bodyIndexSha256), 'Invalid workspace digest.');
  const { bytes, sha256 } = workspace.offlineMarker ?? {};
  assert(bytes === Buffer.byteLength(marker) && sha256 === digest(marker), 'Unexpected offline marker.');
}

/** 核对已产生的回执，不判断两次采样之间的物理断网或界面操作。 */
export function verifyOfflineEvidence(directory, pinnedEvidence) {
  const receiptSha256 = {};
  function read(name) {
    const { data, sha256 } = readReceipt(join(directory, name));
    receiptSha256[name] = sha256;
    return data;
  }
  const bundle = read('candidate.json');
  const pinned = readReceipt(pinnedEvidence);
  validateCandidate(bundle, pinned.data?.bundle);
  const windows = ['first', 'reopen'].map(phase => {
    const start = networkTime(read(`${phase}.start-network.json`));
    const end = networkTime(read(`${phase}.end-network.json`));
    const result = read(`${phase}.exit.json`);
    assert(result?.code === 0 && result.signal === null, `${phase} did not exit normally.`);
    return [start, end];
  });
  const [[firstStart, firstEnd], [reopenStart, reopenEnd]] = windows;
  assert(firstStart < firstEnd && firstEnd <= reopenStart && reopenStart < reopenEnd, 'Invalid checkpoint order.');
  const workspace = read('first.workspace.json');
  checkSnapshot(workspace, firstStart, firstEnd);
  assert(isDeepStrictEqual(read('reopen.workspace.json'), workspace), 'Workspace changed on restart.');
  return {
    bundle,
    pinnedEvidenceSha256: pinned.sha256,
    windows: windows.map(([start, end]) => ({
      start: new Date(start).toISOString(),
      end: new Date(end).toISOString()
    })),
    workspace,
    receiptSha256,
    manualAcceptance: 'not-verified'
  };
}

if (import.meta.main) {
  try {
    const [directory, pinnedEvidence, ...extra] = process.argv.slice(2);
    assert(
      directory && pinnedEvidence && !extra.length,
      'Usage: verify-offline-evidence.mjs <receipts> <bundle-evidence.json>'
    );
    console.log(JSON.stringify(verifyOfflineEvidence(directory, pinnedEvidence), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
