#!/usr/bin/env node
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import {
  chmodSync,
  closeSync,
  copyFileSync,
  lstatSync,
  mkdirSync,
  mkdtempSync,
  openSync,
  readdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync
} from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath, pathToFileURL } from 'node:url';

const script = fileURLToPath(import.meta.url);
const tempPrefix = '/private/tmp/adesk-macos-offline-kit.';
const bundleName = 'Aiao Desktop Workspace Test.app';
const bundleId = 'io.aiao.desktop.workspace-test';
const markerName = 'Native-Offline-Probe.txt';
const markerText = 'Aiao Desktop native offline persistence probe.';
const workspacePath = join('Library', 'Application Support', bundleId, 'workspace');
const executable = 'Contents/MacOS/aiao-desktop';
const exec = (program, args) => execFileSync(program, args, { encoding: 'utf8' }).trim();
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');
const fileHash = path => sha256(readFileSync(path));
const writeNew = (path, value) =>
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
const entry = path => lstatSync(path, { throwIfNoEntry: false });

function read(root, name) {
  const path = join(root, `${name}.json`);
  assert(entry(path)?.isFile(), `Missing regular ${name} receipt.`);
  return JSON.parse(readFileSync(path, 'utf8'));
}

export function assertUnlockedConsole(registry, uid, consoleUid) {
  const users = /^\s*"IOConsoleUsers"\s*=\s*\(([^\n]*)\)\s*$/mu.exec(registry)?.[1] ?? '';
  const rows = [...users.matchAll(/\{([^{}]*)\}/gu)].map(match => match[1]);
  const active = rows.filter(row => /(?:^|,)"kCGSSessionOnConsoleKey"=Yes(?:,|$)/u.test(row));
  const [session] = active;
  const userId = session?.match(/(?:^|,)"kCGSSessionUserIDKey"=(\d+)(?:,|$)/u)?.[1];
  const loggedIn = session?.match(/(?:^|,)"kCGSessionLoginDoneKey"=(Yes|No)(?:,|$)/u)?.[1];
  const lock = session?.match(/(?:^|,)"CGSSessionScreenIsLocked"=([^,]+)/u)?.[1];
  assert(
    uid > 0 &&
      uid === consoleUid &&
      active.length === 1 &&
      Number(userId) === uid &&
      loggedIn === 'Yes' &&
      (lock === undefined || lock === 'No'),
    'Use the current logged-in, unlocked console. The candidate was not started.'
  );
}

export function assertNativeConsoleReady() {
  const properties = execFileSync('/usr/sbin/ioreg', ['-n', 'Root', '-d1'], { encoding: 'utf8' });
  assertUnlockedConsole(properties, process.getuid(), statSync('/dev/console').uid);
  const running = spawnSync('/usr/bin/pgrep', ['-x', 'aiao-desktop'], { stdio: 'ignore' });
  assert.equal(running.status, 1, 'Quit other Aiao Desktop processes before running this isolated candidate.');
}

export function assertDisconnected(routeStatuses, interfaces) {
  assert(
    routeStatuses.length === 2 && routeStatuses.every(status => status === 1),
    'An IPv4 or IPv6 default route exists, or the route check failed.'
  );
  const summary = interfaces.trim();
  const emptyInterfaces = /^Network interfaces:[ \t]*$/m.test(summary);
  assert(
    emptyInterfaces || summary === 'No network information',
    'Active network interfaces reported or status unknown.'
  );
}

export function networkTime(receipt) {
  assert(
    receipt?.defaultIPv4 === false && receipt.defaultIPv6 === false && receipt.activeInterfacesReported === false,
    'A network checkpoint is missing or connected.'
  );
  const time = Date.parse(receipt.at);
  assert(Number.isFinite(time) && new Date(time).toISOString() === receipt.at, 'Invalid network timestamp.');
  return time;
}

function checkNetwork() {
  const statuses = ['inet', 'inet6'].map(
    family => spawnSync('/sbin/route', ['-n', 'get', `-${family}`, 'default']).status
  );
  assertDisconnected(statuses, exec('/usr/sbin/scutil', ['--nwi']));
  return { at: new Date().toISOString(), defaultIPv4: false, defaultIPv6: false, activeInterfacesReported: false };
}

function plist(app, key) {
  return exec('/usr/libexec/PlistBuddy', ['-c', `Print :${key}`, join(app, 'Contents/Info.plist')]);
}

export function bundleFingerprint(app) {
  exec('/usr/bin/codesign', ['--verify', '--deep', '--strict', app]);
  const identifier = plist(app, 'CFBundleIdentifier');
  assert.equal(identifier, bundleId, 'Use the separate --isolated candidate, not a production or normal test bundle.');
  return {
    identifier,
    version: plist(app, 'CFBundleShortVersionString'),
    architecture: exec('/usr/bin/lipo', ['-archs', join(app, executable)]),
    binarySha256: fileHash(join(app, executable)),
    codeResourcesSha256: fileHash(join(app, 'Contents/_CodeSignature/CodeResources'))
  };
}

function prepare(app) {
  const source = realpathSync(app);
  const fingerprint = bundleFingerprint(source);
  const root = mkdtempSync(tempPrefix);
  const staged = join(root, bundleName);
  exec('/usr/bin/ditto', [source, staged]);
  assert.deepEqual(bundleFingerprint(staged), fingerprint, 'Copied bundle does not match its source.');
  mkdirSync(join(root, 'home'), { mode: 0o700 });
  const runner = join(root, 'offline-acceptance.mjs');
  copyFileSync(script, runner);
  chmodSync(runner, 0o700);
  writeNew(join(root, 'candidate.json'), fingerprint);
  console.log(root);
}

function inside(root, path) {
  const within = relative(root, path);
  return Boolean(within) && !within.startsWith('..') && !isAbsolute(within);
}

function database(path) {
  assert(statSync(path).isFile(), 'Workspace database is missing.');
  assert(
    ['wal', 'journal'].every(suffix => !statSync(`${path}-${suffix}`, { throwIfNoEntry: false })?.size),
    'Quit the test app normally before taking a snapshot.'
  );
  return new DatabaseSync(pathToFileURL(path).href + '?mode=ro&immutable=1', { readOnly: true });
}

function quickCheck(db) {
  const results = db.prepare('pragma quick_check').all();
  assert.deepEqual(
    results.map(row => row.quick_check),
    ['ok']
  );
  return 'ok';
}

function listBodies(root, folder = root) {
  return readdirSync(folder, { withFileTypes: true }).flatMap(entry => {
    const path = join(folder, entry.name);
    if (entry.isDirectory()) return listBodies(root, path);
    assert(entry.isFile(), 'Workspace contains a non-regular body.');
    return [[relative(root, path).split('\\').join('/'), fileHash(path)]];
  });
}

function readRegistry(path) {
  using db = database(path);
  assert(
    !db.prepare('select 1 from workspace_metadata union all select 1 from retained_for_reinstall limit 1').get(),
    'Expected an untouched first-launch workspace.'
  );
  return quickCheck(db);
}

function readData(path) {
  using db = database(path);
  const check = quickCheck(db);
  const seeds = db.prepare('select value from "desktop$system_preference" where "key"=?').all('seed:disk');
  assert.equal(seeds.length, 1, 'Expected exactly one disk seed marker.');
  const { version, seededAt } = JSON.parse(seeds[0].value);
  assert(
    Number.isInteger(version) && version > 0 && Number.isFinite(seededAt) && seededAt > 0,
    'Disk seed is incomplete.'
  );
  const settings = db
    .prepare(`select json_extract(value, '$.appearance') as appearance from "desktop$system_preference" where "key"=?`)
    .all('system:settings');
  const [{ appearance } = {}] = settings;
  assert(settings.length === 1 && appearance === 'dark', 'Expected a saved dark appearance in System Settings.');
  const files = db.prepare('select id, name, type, parentId, content_id from "desktop$desktop_file" order by id').all();
  const named = files.filter(row => row.name === markerName);
  assert.equal(named.length, 1, 'Expected a unique saved probe document.');
  const file = named[0];
  const byId = new Map(files.map(row => [row.id, row]));
  const documents = byId.get(file.parentId);
  const home = byId.get(documents?.parentId);
  const users = byId.get(home?.parentId);
  assert(
    file.type === 'file' &&
      documents?.type === 'folder' &&
      documents.name === 'Documents' &&
      home?.type === 'folder' &&
      home.name === 'stevejobs' &&
      users?.type === 'folder' &&
      users.name === 'Users' &&
      users.parentId === null,
    'Expected the saved probe in the seeded Documents folder.'
  );
  const markers = db.prepare('select opfs_path from "storage$storage_file_meta" where id=?').all(file.content_id);
  assert.equal(markers.length, 1, 'Expected a unique saved probe body.');
  return { check, diskSeed: { version, seededAt }, appearance, files, marker: markers[0].opfs_path };
}

export function readOfflineWorkspace(root) {
  const registry = readRegistry(join(root, 'workspace-state.sqlite'));
  const { check, diskSeed, appearance, files, marker } = readData(join(root, 'rxdb-data/aiao-desktop.sqlite'));
  const bodiesRoot = realpathSync(join(root, 'rxdb-files/aiao-desktop-files'));
  assert(inside(realpathSync(root), bodiesRoot), 'Bodies directory is outside the workspace.');
  const markerPath = resolve(bodiesRoot, marker);
  assert(
    inside(bodiesRoot, markerPath) && inside(bodiesRoot, realpathSync(markerPath)),
    'Probe body is outside the workspace.'
  );
  const bytes = readFileSync(markerPath);
  assert(bytes.equals(Buffer.from(markerText)), 'Saved probe must match the exact text in the acceptance kit.');
  const bodies = listBodies(bodiesRoot).sort(([a], [b]) => (a < b ? -1 : Number(a > b)));
  return {
    sqliteQuickCheck: { database: check, registry },
    diskSeed,
    appearance,
    fileRows: files.length,
    fileRowsSha256: sha256(JSON.stringify(files)),
    bodies: bodies.length,
    bodyIndexSha256: sha256(JSON.stringify(bodies)),
    offlineMarker: { bytes: bytes.length, sha256: sha256(bytes) }
  };
}

function launch(root, app, home, phase) {
  const fd = openSync(join(root, `${phase}.app.log`), 'wx', 0o600);
  try {
    const result = spawnSync(join(app, executable), [], {
      env: { HOME: home, LANG: 'en_US.UTF-8', PATH: '/usr/bin:/bin:/usr/sbin:/sbin' },
      cwd: home,
      stdio: ['ignore', fd, fd]
    });
    return { code: result.status, signal: result.signal, ...(result.error ? { error: result.error.message } : {}) };
  } finally {
    closeSync(fd);
  }
}

function assertNormalExit(result) {
  assert(result?.code === 0 && result.signal === null && !result.error, 'Candidate did not quit normally.');
}

function assertFreshPhase(root, phase) {
  const files = ['start-network.json', 'end-network.json', 'exit.json', 'workspace.json', 'app.log'];
  assert(!files.some(file => entry(join(root, `${phase}.${file}`))), 'A round receipt already exists. Preserve it.');
}

function priorWorkspace(root, current) {
  assertNormalExit(read(root, 'first.exit'));
  const start = networkTime(read(root, 'first.start-network'));
  const end = networkTime(read(root, 'first.end-network'));
  assert(start < end, 'Invalid first checkpoint order.');
  const prior = read(root, 'first.workspace');
  assert.deepEqual(current(), prior, 'Workspace changed before reopen.');
  return prior;
}

/** 序列化落盘和断网采样；不将采样间网络或应用界面状态标为已验证。 */
export function runOfflinePhase(root, phase, deps) {
  assert(['first', 'reopen'].includes(phase), 'Expected first or reopen.');
  deps.assertReady();
  assertFreshPhase(root, phase);
  if (phase === 'first') deps.assertEmptyHome();
  assert.deepEqual(deps.verifyBundle(), read(root, 'candidate'), 'Candidate has changed since preparation.');
  const prior = phase === 'reopen' ? priorWorkspace(root, deps.readWorkspace) : null;
  writeNew(join(root, `${phase}.start-network.json`), deps.checkNetwork());
  const result = deps.launch(phase);
  writeNew(join(root, `${phase}.exit.json`), result);
  assertNormalExit(result);
  writeNew(join(root, `${phase}.end-network.json`), deps.checkNetwork());
  const snapshot = deps.readWorkspace();
  if (phase === 'reopen') assert.deepEqual(snapshot, prior, 'Workspace changed on restart.');
  writeNew(join(root, `${phase}.workspace.json`), snapshot);
}

function capture(phase) {
  const root = realpathSync(dirname(script));
  assert(
    root.startsWith(tempPrefix) &&
      !root.slice(tempPrefix.length).includes('/') &&
      statSync(root).uid === process.getuid(),
    'Run the copy generated by prepare.'
  );
  const home = join(root, 'home');
  const app = join(root, bundleName);
  for (const folder of [home, app]) assert.equal(realpathSync(folder), folder, 'Kit paths must not be redirected.');
  runOfflinePhase(root, phase, {
    assertReady: assertNativeConsoleReady,
    assertEmptyHome: () => assert.equal(readdirSync(home).length, 0, 'First launch requires an empty test HOME.'),
    checkNetwork,
    verifyBundle: () => bundleFingerprint(app),
    launch: step => launch(root, app, home, step),
    readWorkspace: () => {
      const workspace = realpathSync(join(home, workspacePath));
      assert(inside(home, workspace), 'Workspace is outside the test HOME.');
      return readOfflineWorkspace(workspace);
    }
  });
  console.log(`${phase}: SQLite quick checks, probe and saved appearance verified.`);
}

function main(args) {
  assert.equal(process.platform, 'darwin', 'This kit runs on macOS only.');
  if (args[0] === 'prepare' && args.length === 2) return prepare(args[1]);
  if (args.length === 1 && ['first', 'reopen'].includes(args[0])) return capture(args[0]);
  throw new Error('Usage: offline-acceptance.mjs prepare <isolated.app> | first | reopen');
}

if (import.meta.main) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
