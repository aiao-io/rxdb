import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { lstatSync, readdirSync, readFileSync, realpathSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname } from 'node:path';
import { requireLaunchableExecutable } from './check-offline-kit.mjs';
import { assertNativeConsoleReady, bundleFingerprint } from './offline-acceptance.mjs';

function requireCanonicalDirectory(path) {
  const entry = lstatSync(path);
  assert(entry.isDirectory() && realpathSync(path) === path, 'Candidate paths must not be redirected.');
  return entry;
}

/** 只启动独立的拖出候选；预检及进程退出都不代替系统界面实测。 */
export function runMacDragCandidate(phase, pin, deps) {
  assert(['check', 'run'].includes(phase), 'Expected check or run.');
  const { localCandidate: app, isolatedHome: home } = pin;
  assert(basename(app) === 'Aiao Desktop Workspace Test.app', 'Use the isolated drag candidate.');
  const entry = requireCanonicalDirectory(home);
  assert(
    basename(home) === 'mac-drag-home' &&
      home !== realpathSync(homedir()) &&
      entry.uid === process.getuid() &&
      (entry.mode & 0o777) === 0o700,
    'Use the owned private test HOME with mode 0700.'
  );
  assert(readdirSync(home).length === 0, 'The drag candidate requires an empty test HOME.');
  requireCanonicalDirectory(app);
  const executable = requireLaunchableExecutable(app);
  const bundle = deps.inspect(app);
  assert.deepEqual(bundle, pin.bundle, 'Application does not match the pinned drag bundle.');
  const receipt = { bundle, homeEmpty: true, launch: 'not-run', manualAcceptance: 'not-verified' };
  if (phase === 'check') return receipt;
  deps.assertReady();
  const result = deps.launch(executable, home);
  if (result.error) throw result.error;
  assert(result.status === 0 && result.signal === null, 'Candidate did not quit normally.');
  return { ...receipt, launch: 'exited', exitCode: result.status };
}

function main([phase, evidence, ...extra]) {
  assert.equal(process.platform, 'darwin', 'This handoff runs on macOS only.');
  assert(phase && evidence && !extra.length, 'Usage: macos-drag-acceptance.mjs <check|run> <candidate-evidence.json>');
  const pin = JSON.parse(readFileSync(evidence, 'utf8'));
  assert(dirname(dirname(pin.isolatedHome)) === '/private/tmp', 'Use the staged drag HOME in /private/tmp.');
  return runMacDragCandidate(phase, pin, {
    inspect: bundleFingerprint,
    assertReady: assertNativeConsoleReady,
    launch: (file, home) =>
      spawnSync(file, [], {
        env: { HOME: home, LANG: 'en_US.UTF-8', PATH: '/usr/bin:/bin:/usr/sbin:/sbin' },
        cwd: home,
        stdio: 'inherit'
      })
  });
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
