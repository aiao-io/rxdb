import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { checkOfflineKit } from './check-offline-kit.mjs';

const appName = 'Aiao Desktop Workspace Test.app';
const runnerName = 'offline-acceptance.mjs';
const bundle = {
  identifier: 'io.aiao.desktop.workspace-test',
  version: '0.1.2',
  architecture: 'arm64',
  binarySha256: 'a'.repeat(64),
  codeResourcesSha256: 'b'.repeat(64)
};
const sha = value => createHash('sha256').update(value).digest('hex');

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-kit-check-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const kit = join(root, 'kit');
  const pin = join(root, 'pin.json');
  const app = join(kit, appName);
  const receipt = `${JSON.stringify(bundle, null, 2)}\n`;
  const runner = '#!/usr/bin/env node\nthrow new Error("must not execute");\n';
  mkdirSync(app, { recursive: true });
  mkdirSync(join(kit, 'home'));
  writeFileSync(join(kit, 'candidate.json'), receipt);
  writeFileSync(join(kit, runnerName), runner);
  const pinned = {
    bundle,
    candidateReceiptSha256: sha(receipt),
    acceptanceRunnerSha256: sha(runner)
  };
  const writePin = value => writeFileSync(pin, JSON.stringify(value));
  writePin(pinned);
  const check = (inspect = () => bundle) => checkOfflineKit(kit, pin, inspect);
  return { root, kit, app, check, pinned, writePin };
}

test('空白离线套件可只读预检，核对签名候选和两份已锁定文件，不运行应用或脚本', t => {
  const { kit, app, check, pinned } = fixture(t);
  let inspections = 0;
  const verified = check(path => {
    assert.equal(path, app);
    inspections++;
    return bundle;
  });
  assert.equal(inspections, 1);
  assert.deepEqual(verified, { ...pinned, homeEmpty: true, phaseReceiptsPresent: false, offlineAcceptance: 'not-run' });
  assert.deepEqual(check(), verified);
  assert.throws(() => check(() => ({ ...bundle, binarySha256: 'c'.repeat(64) })), /does not match.*bundle/u);
  writeFileSync(join(kit, runnerName), 'other runner');
  assert.throws(check, /runner.*digest/u);
});

test('旧包同版本也须拒绝；候选回执不能凭重算后的新摘要被替换', t => {
  const { kit, check, pinned, writePin } = fixture(t);
  writePin({ ...pinned, bundle: { ...bundle, binarySha256: 'c'.repeat(64) } });
  assert.throws(check, /receipt.*pinned bundle/u);
  const bytes = JSON.stringify({ ...bundle, binarySha256: 'c'.repeat(64) });
  writeFileSync(join(kit, 'candidate.json'), bytes);
  writePin({ ...pinned, candidateReceiptSha256: sha(bytes) });
  assert.throws(check, /receipt.*pinned bundle/u);
  writePin(pinned);
  assert.throws(check, /receipt.*digest/u);
});

test('既有 HOME 内容或阶段回执均拒绝，当事套件不被修改', t => {
  const { kit, check } = fixture(t);
  const previous = join(kit, 'reopen.app.log');
  writeFileSync(previous, 'keep this');
  assert.throws(check, /phase receipts/u);
  assert.equal(readFileSync(previous, 'utf8'), 'keep this');
  rmSync(previous);
  writeFileSync(join(kit, 'home', 'untouched'), 'existing state');
  assert.throws(check, /empty test HOME/u);
  assert.equal(readFileSync(join(kit, 'home', 'untouched'), 'utf8'), 'existing state');
});

test('不跟随工作区、候选应用或脚本的符号链接', t => {
  for (const name of ['home', appName, runnerName, 'candidate.json']) {
    const { root, kit, check } = fixture(t);
    const original = join(kit, name);
    const moved = join(root, 'moved');
    renameSync(original, moved);
    symlinkSync(moved, original);
    assert.throws(check, /Expected a real/u);
  }
});
