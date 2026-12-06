import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import {
  closeSync,
  lstatSync,
  mkdirSync,
  openSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { basename, dirname, join } from 'node:path';
import { verifyMacCrossSchema } from './migration-fixture.mjs';
import { assertNativeConsoleReady, bundleFingerprint } from './offline-acceptance.mjs';

const bundleName = 'Aiao Desktop Workspace Test.app';
const bundleId = 'io.aiao.desktop.workspace-test';
const digest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);
const write = (root, name, value) =>
  writeFileSync(join(root, `${name}.json`), `${JSON.stringify(value, null, 2)}\n`, { mode: 0o600, flag: 'wx' });
const exists = path => lstatSync(path, { throwIfNoEntry: false });
const notVerified = { runtime: 'not-verified', manualAcceptance: 'not-verified' };

function read(root, name) {
  const path = join(root, `${name}.json`);
  assert(exists(path)?.isFile(), `Missing regular ${name} receipt.`);
  return JSON.parse(readFileSync(path, 'utf8'));
}

function normalExit(result) {
  assert(result?.code === 0 && result.signal === null, 'Candidate did not quit normally. Preserve the failed round.');
}

/** 连接前后落盘检查与候选退出码；不替代界面、人工操作或 Windows 的设备验收。 */
export function runMacMigrationPhase(root, phase, deps) {
  assert(['first', 'reopen'].includes(phase), 'Expected first or reopen.');
  deps.assertReady();
  const first = phase === 'first';
  const currentBundle = deps.verifyBundle();
  let prior;
  if (first) {
    assert(!exists(root), 'First-round receipt directory already exists. Do not overwrite an earlier round.');
    const baseline = deps.verifyWorkspace('before');
    mkdirSync(root, { mode: 0o700 });
    write(root, 'candidate', currentBundle);
    write(root, 'before.workspace', baseline);
  } else {
    assert(exists(root)?.isDirectory(), 'Missing regular first-round receipt directory.');
    assert(
      !['reopen.exit.json', 'reopen.workspace.json', 'reopen.app.log'].some(name => exists(join(root, name))),
      'A reopen receipt already exists. Do not overwrite an earlier round.'
    );
    normalExit(read(root, 'first.exit'));
    assert.deepEqual(currentBundle, read(root, 'candidate'), 'Candidate bundle differs from the first round.');
    prior = read(root, 'first.workspace');
    deps.verifyWorkspace('reopen', prior);
  }
  const result = deps.launch(phase);
  write(root, `${phase}.exit`, result);
  normalExit(result);
  write(root, `${phase}.workspace`, deps.verifyWorkspace(phase, prior));
  return { phase, ...notVerified };
}

function launch(receipts, executable, home, phase) {
  const file = openSync(join(receipts, `${phase}.app.log`), 'wx', 0o600);
  try {
    const result = spawnSync(executable, [], {
      env: { HOME: home, LANG: 'en_US.UTF-8', PATH: '/usr/bin:/bin:/usr/sbin:/sbin' },
      cwd: home,
      stdio: ['ignore', file, file]
    });
    return { code: result.status, signal: result.signal, ...(result.error ? { error: result.error.message } : {}) };
  } finally {
    closeSync(file);
  }
}

function kitPaths(path) {
  const root = realpathSync(path);
  assert(
    dirname(root) === '/private/tmp' &&
      /^adesk-macos-cross-schema-ui\.[a-z0-9]+$/iu.test(basename(root)) &&
      statSync(root).uid === process.getuid(),
    'Use the dedicated isolated Mac migration kit.'
  );
  const home = join(root, 'upgrade-home');
  const app = join(root, bundleName);
  const workspace = join(home, 'Library', 'Application Support', bundleId, 'workspace');
  for (const folder of [home, app, workspace])
    assert.equal(realpathSync(folder), folder, 'Kit paths must not be redirected.');
  return { home, app, workspace, receipts: join(root, 'migration-receipts') };
}

function main([phase, path, evidence, ...extra]) {
  assert.equal(process.platform, 'darwin', 'This kit runs on macOS only.');
  assert(
    ['check', 'first', 'reopen'].includes(phase) && path && evidence && !extra.length,
    'Usage: macos-migration-acceptance.mjs <check|first|reopen> <kit> <historical-evidence.json>'
  );
  const { home, app, workspace, receipts } = kitPaths(path);
  const bytes = readFileSync(evidence);
  const pin = JSON.parse(bytes).destinationCandidate;
  function verifyBundle() {
    const actual = bundleFingerprint(app);
    assert(
      pin?.bundleIdentifier === actual.identifier &&
        pin?.appVersion === actual.version &&
        actual.architecture === 'arm64' &&
        [pin?.binarySha256, pin?.codeResourcesSha256].every(digest) &&
        pin.binarySha256 === actual.binarySha256 &&
        pin.codeResourcesSha256 === actual.codeResourcesSha256,
      'Candidate bundle does not match the historical pin.'
    );
    return actual;
  }
  const verifyWorkspace = (step, first) => verifyMacCrossSchema(workspace, bytes, step, first);
  if (phase === 'check') return { candidate: verifyBundle(), before: verifyWorkspace('before'), ...notVerified };
  const executable = join(app, 'Contents', 'MacOS', 'aiao-desktop');
  return {
    receipts,
    ...runMacMigrationPhase(receipts, phase, {
      assertReady: assertNativeConsoleReady,
      verifyBundle,
      verifyWorkspace,
      launch: step => launch(receipts, executable, home, step)
    })
  };
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
