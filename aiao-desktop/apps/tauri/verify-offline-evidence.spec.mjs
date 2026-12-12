import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { verifyOfflineEvidence } from './verify-offline-evidence.mjs';

const candidate = {
  identifier: 'io.aiao.desktop.workspace-test',
  version: '0.1.2',
  architecture: 'arm64',
  binarySha256: 'a'.repeat(64),
  codeResourcesSha256: 'b'.repeat(64)
};
const candidateBytes = bundle => `${JSON.stringify(bundle, null, 2)}\n`;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const at = seconds => new Date(Date.UTC(2026, 11, 5, 12, 0, seconds)).toISOString();
const network = seconds => ({
  at: at(seconds),
  defaultIPv4: false,
  defaultIPv6: false,
  activeInterfacesReported: false
});
const snapshot = {
  sqliteQuickCheck: { database: 'ok', registry: 'ok' },
  diskSeed: { version: 1, seededAt: Date.parse(at(2)) },
  appearance: 'dark',
  fileRows: 185,
  fileRowsSha256: 'c'.repeat(64),
  bodies: 95,
  bodyIndexSha256: 'd'.repeat(64),
  offlineMarker: { bytes: 46, sha256: '88e687121de5061f9cbf9f538bc313da1d23765725f011f01ac9413f8273d31f' }
};

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-offline-evidence-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const receipt = join(root, 'bundle-evidence.json');
  const run = join(root, 'run');
  const put = (name, data) => writeFileSync(join(run, name), JSON.stringify(data));
  const candidateReceiptSha256 = sha256(candidateBytes(candidate));
  const pin = digest => writeFileSync(receipt, JSON.stringify({ bundle: candidate, candidateReceiptSha256: digest }));
  pin(candidateReceiptSha256);
  mkdirSync(run);
  const putCandidate = bundle => writeFileSync(join(run, 'candidate.json'), candidateBytes(bundle));
  putCandidate(candidate);
  for (const [phase, start, end] of [
    ['first', 1, 3],
    ['reopen', 4, 6]
  ]) {
    put(`${phase}.start-network.json`, network(start));
    put(`${phase}.end-network.json`, network(end));
    put(`${phase}.exit.json`, { code: 0, signal: null });
    put(`${phase}.workspace.json`, snapshot);
  }
  return { run, receipt, put, putCandidate, pin, candidateReceiptSha256 };
}

test('将两轮完整回执绑定到指定候选，只确认自动证据，不声明真实界面验收', t => {
  const { run, receipt, put, candidateReceiptSha256 } = fixture(t);
  put('first.app.log', 'Not a receipt; do not read or include.');
  const report = verifyOfflineEvidence(run, receipt);
  assert.deepEqual(report.bundle, candidate);
  assert.deepEqual(report.workspace, snapshot);
  assert.deepEqual(report.windows, [
    { start: at(1), end: at(3) },
    { start: at(4), end: at(6) }
  ]);
  assert.equal(Object.keys(report.receiptSha256).length, 9);
  assert.equal(report.receiptSha256['candidate.json'], candidateReceiptSha256);
  assert.equal(report.receiptSha256['first.app.log'], undefined);
  assert.equal(report.manualAcceptance, 'not-verified');
});

test('白窗修复版的离线交接使用当前 Mach-O 指纹，拒绝同版本旧候选', t => {
  const evidence = name =>
    fileURLToPath(new URL(`../../requirements/evidence/2026-12-06/${name}.json`, import.meta.url));
  const recent = evidence('macos-offline-kit-inactive-window-candidate');
  const historical = evidence('macos-offline-kit-maps-streamline-candidate');
  const { run, putCandidate } = fixture(t);
  const currentBundle = {
    ...candidate,
    binarySha256: 'dbf4294b57ae79f16473a39df715318e3210feb52b746ff8091ee2a584893462',
    codeResourcesSha256: 'c746a51fae4cbb89cf2ff7a713f8a0368bb33f6c446ec3a059bf2453a120c263'
  };
  putCandidate(currentBundle);
  assert.deepEqual(verifyOfflineEvidence(run, recent).bundle, currentBundle);
  assert.throws(() => verifyOfflineEvidence(run, historical), /pinned bundle evidence/u);
});

test('拒绝缺失或错误的候选回执摘要', t => {
  const { run, receipt, pin } = fixture(t);
  const verify = () => verifyOfflineEvidence(run, receipt);
  for (const digest of [undefined, '', '0'.repeat(64)]) {
    pin(digest);
    assert.throws(verify, /candidate receipt digest/iu);
  }
});

test('拒绝内容相同但原始字节不同的候选回执', t => {
  const { run, receipt, put } = fixture(t);
  put('candidate.json', candidate);
  assert.throws(() => verifyOfflineEvidence(run, receipt), /candidate receipt digest/iu);
});

test('拒绝候选摘要不同、回执缺失、联网、时间倒序以及异常退出', t => {
  const cases = [
    ['candidate.json', { ...candidate, binarySha256: '0'.repeat(64) }, /candidate/i],
    ['reopen.end-network.json', undefined, /reopen\.end-network/u],
    ['reopen.start-network.json', { ...network(4), defaultIPv6: true }, /network/u],
    ['reopen.start-network.json', network(2), /order/u],
    ['first.end-network.json', { ...network(3), at: 'yesterday' }, /timestamp/u],
    ['first.exit.json', { code: 1, signal: null }, /exit/u],
    ['first.exit.json', { code: 0, signal: null, error: 'process error' }, /exit/u],
    ['reopen.exit.json', { code: 0, signal: 'SIGKILL' }, /exit/u]
  ];
  for (const [file, value, message] of cases) {
    const { run, receipt, put } = fixture(t);
    if (value === undefined) rmSync(join(run, file));
    else put(file, value);
    assert.throws(() => verifyOfflineEvidence(run, receipt), message);
  }
});

test('拒绝一致但错误的标记、已有种子时间、快检失败和两次不一致的工作区', t => {
  const cases = [
    [{ ...snapshot, offlineMarker: { ...snapshot.offlineMarker, sha256: '1'.repeat(64) } }, /marker/u],
    [{ ...snapshot, diskSeed: { ...snapshot.diskSeed, seededAt: Date.parse(at(0)) } }, /seed/u],
    [{ ...snapshot, sqliteQuickCheck: { ...snapshot.sqliteQuickCheck, registry: 'broken' } }, /quick check/u],
    [{ ...snapshot, fileRowsSha256: 'secret' }, /digest/u],
    [{ ...snapshot, bodies: 96 }, /changed/u]
  ];
  for (const [value, message] of cases) {
    const { run, receipt, put } = fixture(t);
    put('reopen.workspace.json', value);
    if (message.source !== 'changed') put('first.workspace.json', value);
    assert.throws(() => verifyOfflineEvidence(run, receipt), message);
  }
});
test('离线回执必须证明明确保存的深色外观，不能把两份均缺失或回到浅色的快照算作通过', t => {
  const { run, receipt, put } = fixture(t);
  for (const appearance of [undefined, 'light', 'auto']) {
    const state = { ...snapshot, appearance };
    put('first.workspace.json', state);
    put('reopen.workspace.json', state);
    assert.throws(() => verifyOfflineEvidence(run, receipt), /saved dark appearance/u);
  }
  put('first.workspace.json', snapshot);
  assert.throws(() => verifyOfflineEvidence(run, receipt), /changed on restart/u);
});
