import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { runMacMigrationPhase } from './macos-migration-acceptance.mjs';
import { assertUnlockedConsole } from './offline-acceptance.mjs';

const openConsole =
  '"IOConsoleUsers" = ({"kCGSSessionOnConsoleKey"=Yes,"kCGSessionLoginDoneKey"=Yes,"kCGSSessionUserIDKey"=501})';
const normal = { code: 0, signal: null };
const bundle = { binarySha256: 'a'.repeat(64), codeResourcesSha256: 'b'.repeat(64) };

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-mac-migration-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const receipts = join(root, 'receipts');
  const calls = [];
  let migrated = false;
  const deps = {
    assertReady: () => calls.push('ready'),
    verifyBundle: () => bundle,
    verifyWorkspace: (phase, first) => {
      calls.push(`verify:${phase}`);
      assert.equal(migrated, phase !== 'before');
      if (phase === 'reopen') assert.equal(first.phase, 'first');
      return { phase, active: migrated ? { schema: 2026120502, generation: 'abcdef012345' } : null };
    },
    launch: phase => {
      calls.push(`launch:${phase}`);
      migrated = true;
      return normal;
    }
  };
  return { root, receipts, calls, deps };
}

const read = (root, name) => JSON.parse(readFileSync(join(root, `${name}.json`), 'utf8'));

test('只接受当前用户唯一的已登录未锁屏控制台，无法辨识时不启动', () => {
  assert.doesNotThrow(() => assertUnlockedConsole(openConsole, 501, 501));
  assert.throws(() => assertUnlockedConsole(openConsole, 501, 502), /unlocked console/u);
  assert.throws(() => assertUnlockedConsole(openConsole, 502, 502), /unlocked console/u);
  assert.throws(
    () => assertUnlockedConsole(openConsole.replace('=501}', '=501,"CGSSessionScreenIsLocked"=Yes}'), 501, 501),
    /unlocked console/u
  );
  assert.throws(
    () => assertUnlockedConsole(openConsole.replace('LoginDoneKey"=Yes', 'LoginDoneKey"=No'), 501, 501),
    /unlocked console/u
  );
  assert.throws(() => assertUnlockedConsole('', 501, 501), /unlocked console/u);
});

test('首启保留迁移前回执与真实退出结果；重开前还要再次核对首次结果', t => {
  const { receipts, calls, deps } = fixture(t);
  assert.deepEqual(runMacMigrationPhase(receipts, 'first', deps), {
    phase: 'first',
    runtime: 'not-verified',
    manualAcceptance: 'not-verified'
  });
  assert.equal(read(receipts, 'before.workspace').active, null);
  assert.deepEqual(read(receipts, 'first.exit'), normal);
  assert.equal(read(receipts, 'first.workspace').active.generation, 'abcdef012345');
  runMacMigrationPhase(receipts, 'reopen', deps);
  assert.deepEqual(read(receipts, 'reopen.exit'), normal);
  assert.deepEqual(read(receipts, 'reopen.workspace').active, read(receipts, 'first.workspace').active);
  assert.deepEqual(calls, [
    'ready',
    'verify:before',
    'launch:first',
    'verify:first',
    'ready',
    'verify:reopen',
    'launch:reopen',
    'verify:reopen'
  ]);
  assert.throws(() => runMacMigrationPhase(receipts, 'first', deps), /already exists/u);
  assert.throws(() => runMacMigrationPhase(receipts, 'reopen', deps), /already exists/u);
});

test('控制台不可用不写任何回执；异常退出留存但不写通过回执或继续重开', t => {
  const { root, receipts, deps } = fixture(t);
  const locked = { ...deps, assertReady: () => assert.fail('Locked') };
  assert.throws(() => runMacMigrationPhase(receipts, 'first', locked), /Locked/u);
  assert.deepEqual(readdirSync(root), []);
  const stopped = { ...deps, launch: () => ({ code: null, signal: 'SIGTERM' }) };
  assert.throws(() => runMacMigrationPhase(receipts, 'first', stopped), /did not quit normally/u);
  assert.deepEqual(read(receipts, 'first.exit'), { code: null, signal: 'SIGTERM' });
  assert.deepEqual(readdirSync(receipts).sort(), ['before.workspace.json', 'candidate.json', 'first.exit.json']);
  assert.throws(() => runMacMigrationPhase(receipts, 'reopen', deps), /did not quit normally/u);
});

test('已有的陌生回执目录、不同的包或失败的重开前对账不会启动候选', t => {
  const { receipts, calls, deps } = fixture(t);
  mkdirSync(receipts);
  assert.throws(() => runMacMigrationPhase(receipts, 'first', deps), /already exists/u);
  rmSync(receipts, { recursive: true });
  runMacMigrationPhase(receipts, 'first', deps);
  assert.throws(
    () => runMacMigrationPhase(receipts, 'reopen', { ...deps, verifyBundle: () => ({}) }),
    /bundle differs/u
  );
  assert.throws(
    () =>
      runMacMigrationPhase(receipts, 'reopen', {
        ...deps,
        verifyWorkspace: () => assert.fail('Generation changed')
      }),
    /Generation changed/u
  );
  assert.equal(calls.filter(call => call.startsWith('launch:')).length, 1);
});
