import assert from 'node:assert/strict';
import {
  chmodSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  realpathSync,
  renameSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { runMacDragCandidate } from './macos-drag-acceptance.mjs';

const bundle = {
  identifier: 'io.aiao.desktop.workspace-test',
  version: '0.1.2',
  architecture: 'arm64',
  binarySha256: 'a'.repeat(64),
  codeResourcesSha256: 'b'.repeat(64)
};

function fixture(t) {
  const root = mkdtempSync(join(realpathSync(tmpdir()), 'adesk-mac-drag-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, 'mac-drag-home');
  const app = join(root, 'Aiao Desktop Workspace Test.app');
  const executable = join(app, 'Contents/MacOS/aiao-desktop');
  mkdirSync(home, { mode: 0o700 });
  mkdirSync(join(app, 'Contents/MacOS'), { recursive: true });
  writeFileSync(executable, 'candidate', { mode: 0o700 });
  const calls = [];
  const record = { bundle, localCandidate: app, isolatedHome: home };
  const deps = {
    inspect: path => {
      assert.equal(path, app);
      return bundle;
    },
    assertReady: () => calls.push('ready'),
    launch: (file, cwd) => {
      calls.push('launch');
      assert.equal(file, executable);
      assert.equal(cwd, home);
      return { status: 0, signal: null };
    }
  };
  return { root, record, deps, calls, executable, home };
}

const onUnix = { skip: process.platform === 'win32' };

test('预检不启动；执行核对控制台后只运行指纹相符的候选，正常退出不代表拖出通过', onUnix, t => {
  const { record, deps, calls, home } = fixture(t);
  const preflight = runMacDragCandidate('check', record, deps);
  assert.deepEqual(preflight, { bundle, homeEmpty: true, launch: 'not-run', manualAcceptance: 'not-verified' });
  assert.deepEqual(calls, []);
  assert.deepEqual(readdirSync(home), []);
  assert.deepEqual(runMacDragCandidate('run', record, deps), {
    ...preflight,
    launch: 'exited',
    exitCode: 0
  });
  assert.deepEqual(calls, ['ready', 'launch']);
});

test('锁屏、同版本不同字节或无执行权限都不调用启动', onUnix, t => {
  const { record, deps, calls, executable } = fixture(t);
  assert.throws(
    () => runMacDragCandidate('run', record, { ...deps, assertReady: () => assert.fail('Locked console') }),
    /Locked console/u
  );
  assert.throws(
    () => runMacDragCandidate('run', record, { ...deps, inspect: () => ({ ...bundle, binarySha256: 'c'.repeat(64) }) }),
    /pinned drag bundle/u
  );
  chmodSync(executable, 0o600);
  assert.throws(() => runMacDragCandidate('run', record, deps), /not executable/u);
  assert.equal(calls.includes('launch'), false);
});

test('已有数据、宽权限或符号链接 HOME 均拒绝，不读写实际工作区', onUnix, t => {
  const { root, record, deps, calls, home } = fixture(t);
  writeFileSync(join(home, 'existing'), 'keep');
  assert.throws(() => runMacDragCandidate('run', record, deps), /empty test HOME/u);
  assert.deepEqual(readdirSync(home), ['existing']);
  const moved = join(root, 'previous-data');
  renameSync(home, moved);
  mkdirSync(home, { mode: 0o755 });
  chmodSync(home, 0o755);
  assert.throws(() => runMacDragCandidate('run', record, deps), /private test HOME/u);
  rmSync(home, { recursive: true });
  symlinkSync(moved, home);
  assert.throws(() => runMacDragCandidate('run', record, deps), /redirected/u);
  assert.deepEqual(readdirSync(moved), ['existing']);
  assert.equal(calls.includes('launch'), false);
});

test('候选异常结束时退出为失败，不产生正常退出回执', onUnix, t => {
  const { record, deps } = fixture(t);
  for (const result of [
    { status: null, signal: 'SIGABRT' },
    { status: 1, signal: null }
  ]) {
    assert.throws(
      () => runMacDragCandidate('run', record, { ...deps, launch: () => result }),
      /did not quit normally/u
    );
  }
});
