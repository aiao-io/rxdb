import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';
import schemaSnapshot from '../web/src/app/data/schema-fingerprint.snapshot.json' with { type: 'json' };

const candidateId = 'io.aiao.desktop.workspace-test';
/**
 * 工作区的两代目录布局。当前产品写现名；改名前的候选（含已锁定的历史安装器对）写旧名，
 * 新版宿主打开工作区时才把旧名同级改名过来（`src-tauri/src/workspace.rs`）。「旧版退出后、新版首次打开前」
 * 的现场因此是旧名，每个工作区按它实际的那一代读。旧名是刻意保留的历史形态。
 */
const currentLayout = { databaseDir: 'rx-data', filesDir: 'rx-files' };
const legacyLayout = { databaseDir: 'rxdb-data', filesDir: 'rxdb-files' };
const layouts = [currentLayout, legacyLayout];
const backupExportDir = 'aiao-desktop-backup-export';
const dbName = generation => `aiao-desktop${generation ? `-${generation}` : ''}.sqlite`;
const bodiesName = generation => `aiao-desktop-files${generation ? `-${generation}` : ''}`;
const registryPath = 'workspace-state.sqlite';

/** 工作区实际用的那一代布局；两代并存（宿主拒绝打开这样的工作区）或一个都没有时报错。 */
function layoutOf(workspace) {
  const present = layouts.filter(layout =>
    [layout.databaseDir, layout.filesDir].some(name => lstatSync(join(workspace, name), { throwIfNoEntry: false }))
  );
  assert(
    present.length < 2,
    'Both the pre-rename and current storage directories exist; the host refuses this workspace.'
  );
  assert(present.length === 1, 'Expected the workspace storage directories.');
  return present[0];
}

const databasePathOf = workspace => join(layoutOf(workspace).databaseDir, dbName());
const supportedSourceVersions = new Set([schemaSnapshot.version, 2026120101]);
const legacyVersion = 2026112101;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function regularTree(path) {
  const entry = lstatSync(path);
  assert(entry.isFile() || entry.isDirectory(), 'Expected regular files and directories only.');
  if (entry.isDirectory()) for (const name of readdirSync(path)) regularTree(join(path, name));
}

function readOnly(path) {
  assert(lstatSync(path).isFile(), 'Expected a regular database file.');
  for (const sidecar of ['WAL', 'journal']) {
    const entry = lstatSync(`${path}-${sidecar.toLowerCase()}`, { throwIfNoEntry: false });
    assert(!entry?.size, `Quit the app normally; ${sidecar} must be empty.`);
  }
  return new DatabaseSync(`${pathToFileURL(path).href}?mode=ro&immutable=1`, { readOnly: true });
}

function quickCheck(db) {
  assert.deepEqual(
    db
      .prepare('PRAGMA quick_check')
      .all()
      .map(row => row.quick_check),
    ['ok']
  );
}

function inspectRegistry(path) {
  using registry = readOnly(path);
  quickCheck(registry);
  assert.equal(
    registry.prepare('SELECT count(*) AS n FROM retained_for_reinstall').get().n,
    0,
    'Unexpected retained registry.'
  );
  return registry.prepare('SELECT key, value FROM workspace_metadata').all();
}

function inspectSchema(data) {
  const records = data.prepare(`SELECT value FROM "desktop$system_preference" WHERE key='schema:desktop'`).all();
  assert.equal(records.length, 1, 'Expected exactly one schema record in the isolated candidate.');
  const record = JSON.parse(records[0].value);
  assert(
    record &&
      Number.isSafeInteger(record.version) &&
      record.version > 0 &&
      typeof record.build === 'string' &&
      Number.isFinite(record.upgradedAt),
    'Expected a complete schema record in the isolated candidate.'
  );
  return record.version;
}

function probePath(data, bodies) {
  const probe = data
    .prepare(
      `SELECT s.opfs_path AS path FROM "desktop$desktop_file" d
    JOIN "storage$storage_file_meta" s ON s.id=d.content_id WHERE d.name='Native-Only.txt' AND d.type='file'`
    )
    .all();
  assert.equal(probe.length, 1, 'Save exactly one synthetic Native-Only.txt probe before preparing a fixture.');
  const body = resolve(bodies, probe[0].path);
  assert(inside(bodies, body), 'Probe file body is outside the workspace.');
  return body;
}

function inspectSource(source) {
  assert.equal(inspectRegistry(join(source, registryPath)).length, 0, 'The registry must be empty.');
  const { databaseDir, filesDir } = layoutOf(source);
  using data = readOnly(join(source, databaseDir, dbName()));
  quickCheck(data);
  const fromVersion = inspectSchema(data);
  assert(supportedSourceVersions.has(fromVersion), 'Expected current or archived isolated candidate schema.');
  const probeBody = relative(source, probePath(data, join(source, filesDir, bodiesName())));
  return { fromVersion, probeBody };
}

function inside(parent, path) {
  const within = relative(parent, path);
  return within !== '' && !isAbsolute(within) && within !== '..' && !within.startsWith(`..${sep}`);
}

function downgrade(root, fromVersion, block) {
  const path = join(root, databasePathOf(root));
  {
    using db = new DatabaseSync(path, { allowExtension: false });
    db.exec('BEGIN IMMEDIATE');
    const home = db
      .prepare(
        `UPDATE "desktop$desktop_file" SET name='prasenjit'
      WHERE type='folder' AND name='stevejobs' AND "parentId" IN (
        SELECT id FROM "desktop$desktop_file" WHERE name='Users' AND type='folder' AND "parentId" IS NULL
      )`
      )
      .run();
    assert.equal(home.changes, 1, 'Expected exactly one current home directory.');
    db.exec(`UPDATE "desktop$system_preference" SET value=replace(value, '"stevejobs"', '"prasenjit"')
      WHERE key LIKE 'windows:layout:%';`);
    const schema = db
      .prepare(
        `UPDATE "desktop$system_preference" SET value=json_set(value, '$.version', ?)
      WHERE key='schema:desktop' AND json_extract(value, '$.version')=?`
      )
      .run(legacyVersion, fromVersion);
    assert.equal(schema.changes, 1, 'Expected exactly one matching source schema record.');
    if (block)
      db.exec(`CREATE TRIGGER aiao_qa_block_migration BEFORE UPDATE OF value ON "desktop$system_preference"
      WHEN NEW.key='schema:desktop' AND json_extract(NEW.value, '$.version') > ${legacyVersion}
      BEGIN SELECT RAISE(ABORT, 'Aiao QA: block migration record'); END;`);
    db.exec('COMMIT; PRAGMA wal_checkpoint(TRUNCATE)');
    quickCheck(db);
  }
  assert(!lstatSync(`${path}-wal`, { throwIfNoEntry: false })?.size, 'Fixture WAL did not checkpoint.');
  return sha256(readFileSync(path));
}

/** 只从已正常退出的隔离候选复制；不安装夹具，不运行 Windows 安装器。 */
export function prepareMigrationFixtures(sourcePath, outputPath) {
  const source = realpathSync(sourcePath);
  const output = join(realpathSync(dirname(resolve(outputPath))), basename(resolve(outputPath)));
  assertIsolated(source);
  assert(source !== output && !inside(source, output), 'Put fixtures outside the source workspace.');
  assert(!lstatSync(output, { throwIfNoEntry: false }), 'Fixture output already exists.');
  regularTree(source);
  const inspected = inspectSource(source);
  const { fromVersion, probeBody } = inspected;
  // 副本整棵树照抄，与源同一代布局，同一个相对路径在两边指向同一个库
  const databasePath = databasePathOf(source);
  const probeBodySha256 = sha256(readFileSync(join(source, probeBody)));
  const sourceDbSha256 = sha256(readFileSync(join(source, databasePath)));
  mkdirSync(output, { mode: 0o700 });
  const copies = {};
  for (const name of ['blocked', 'retry']) {
    const copy = join(output, name);
    cpSync(source, copy, { recursive: true, errorOnExist: true, force: false });
    assert.equal(sha256(readFileSync(join(copy, databasePath))), sourceDbSha256, 'Source changed while copying.');
    copies[name] = downgrade(copy, fromVersion, name === 'blocked');
    assert.equal(sha256(readFileSync(join(copy, probeBody))), probeBodySha256, 'Fixture probe bytes changed.');
  }
  assert.equal(sha256(readFileSync(join(source, databasePath))), sourceDbSha256, 'Source database changed.');
  assert.deepEqual(inspectSource(source), inspected, 'Source schema or probe location changed.');
  assert.equal(sha256(readFileSync(join(source, probeBody))), probeBodySha256, 'Source probe changed.');
  const report = {
    candidateId,
    fromVersion,
    fixtureVersion: legacyVersion,
    sourceDbSha256,
    probeBodySha256,
    blockedDbSha256: copies.blocked,
    retryDbSha256: copies.retry,
    windowsRuntime: 'not-run'
  };
  writeFileSync(join(output, 'fixture.json'), `${JSON.stringify(report, null, 2)}\n`, { flag: 'wx', mode: 0o600 });
  return report;
}

function assertIsolated(workspace) {
  assert.equal(basename(workspace), 'workspace', 'Expected an isolated workspace directory.');
  assert.equal(basename(dirname(workspace)), candidateId, 'Use only the isolated native candidate workspace.');
}

function activeGeneration(rows, phase) {
  if (phase === 'blocked') {
    assert.equal(rows.length, 0, 'Expected an empty registry after the failed upgrade.');
    return null;
  }
  assert.equal(rows.length, 1, 'Expected only the active data location in the registry.');
  assert.equal(rows[0].key, 'aiao-desktop:data-location', 'Unexpected registry record after upgrade.');
  const location = JSON.parse(rows[0].value);
  assert(
    location?.version === 1 &&
      location.previous === null &&
      typeof location.active === 'string' &&
      /^[a-f0-9]{12}$/u.test(location.active),
    'Expected the registry to select one new generation from the base.'
  );
  return location.active;
}

function assertGenerations(workspace, generation) {
  const { databaseDir, filesDir } = layoutOf(workspace);
  const dataNames = [dbName()];
  const bodyNames = [bodiesName()];
  if (generation) {
    dataNames.push(dbName(generation));
    bodyNames.push(bodiesName(generation));
  }
  const dataEntries = readdirSync(join(workspace, databaseDir));
  const accepted = dataNames.flatMap(name => [name, `${name}-wal`, `${name}-shm`, `${name}-journal`]);
  assert(
    dataEntries.every(name => accepted.includes(name)),
    'Unexpected database generation or sidecar.'
  );
  const bodyRoot = join(workspace, filesDir);
  const bodyEntries = readdirSync(bodyRoot);
  const exportIndex = bodyEntries.indexOf(backupExportDir);
  if (exportIndex !== -1) {
    const staging = join(bodyRoot, backupExportDir);
    assert(
      lstatSync(staging).isDirectory() && readdirSync(staging).length === 0,
      'Expected an empty backup export staging directory.'
    );
    bodyEntries.splice(exportIndex, 1);
  }
  assert.deepEqual(bodyEntries.sort(), bodyNames.sort(), 'Unexpected file body generation.');
}

function inspectGeneration(
  workspace,
  generation,
  home,
  expectedSchema,
  { blocked = false, withInventory = false } = {}
) {
  const { databaseDir, filesDir } = layoutOf(workspace);
  const path = join(workspace, databaseDir, dbName(generation));
  using data = readOnly(path);
  quickCheck(data);
  const schema = inspectSchema(data);
  assert.equal(schema, expectedSchema, 'Unexpected schema in the workspace generation.');
  const trigger = data.prepare(`SELECT 1 FROM sqlite_schema WHERE type='trigger' AND name='aiao_qa_block_migration'`);
  assert.equal(Boolean(trigger.get()), blocked, 'The failure trigger does not match the migration phase.');
  const homes = data
    .prepare(
      `SELECT name FROM "desktop$desktop_file"
    WHERE type='folder' AND name IN ('prasenjit','stevejobs') AND "parentId" IN (
      SELECT id FROM "desktop$desktop_file" WHERE type='folder' AND name='Users' AND "parentId" IS NULL
    )`
    )
    .all()
    .map(row => row.name);
  assert.deepEqual(homes, [home], 'Unexpected workspace home directory.');
  const root = join(workspace, filesDir, bodiesName(generation));
  const body = probePath(data, root);
  assert(lstatSync(body).isFile(), 'Expected a regular probe body.');
  const probeBodySha256 = sha256(readFileSync(body));
  const state = { schema, home, quickCheck: 'ok', dbSha256: sha256(readFileSync(path)), probeBodySha256 };
  return withInventory ? inspectWindowsInventory(data, root, state) : state;
}

const isDigest = value => typeof value === 'string' && /^[a-f0-9]{64}$/u.test(value);

function expectedBaseDigest(pinned, phase, preRunDigest) {
  assert(['blocked', 'retry', 'same-workspace-retry'].includes(phase), 'Expected a known migration phase.');
  if (phase === 'same-workspace-retry') {
    const normalized = typeof preRunDigest === 'string' ? preRunDigest.toLowerCase() : null;
    assert(isDigest(normalized), 'Provide the independently recorded pre-run base digest after trigger removal.');
    assert.notEqual(normalized, pinned.blockedDbSha256, 'The pre-run digest still matches the blocked fixture.');
    return normalized;
  }
  assert(preRunDigest === undefined, 'A separate pre-run digest is only used for same-workspace retry.');
  return phase === 'blocked' ? pinned.blockedDbSha256 : pinned.retryDbSha256;
}

/** 离线核对隔离工作区的落盘结果，不声称验证了应用、平台或界面。 */
export function verifyMigrationWorkspace(workspacePath, pinned, phase, preRunDigest) {
  const workspace = realpathSync(workspacePath);
  assertIsolated(workspace);
  assert(
    pinned?.candidateId === candidateId &&
      pinned.fixtureVersion === legacyVersion &&
      supportedSourceVersions.has(pinned.fromVersion) &&
      [pinned.blockedDbSha256, pinned.retryDbSha256, pinned.probeBodySha256].every(isDigest),
    'Invalid pinned migration fixture report.'
  );
  const expected = expectedBaseDigest(pinned, phase, preRunDigest);
  regularTree(workspace);
  const registry = inspectRegistry(join(workspace, registryPath));
  const generation = activeGeneration(registry, phase);
  assertGenerations(workspace, generation);
  const base = inspectGeneration(workspace, null, 'prasenjit', legacyVersion, { blocked: phase === 'blocked' });
  assert.equal(base.dbSha256, expected, 'Base database digest changed after the run.');
  const active = generation ? inspectGeneration(workspace, generation, 'stevejobs', pinned.fromVersion) : null;
  assertProbe(base, pinned.probeBodySha256);
  if (active) assertProbe(active, pinned.probeBodySha256);
  return { phase, registryQuickCheck: 'ok', base, active, runtime: 'not-verified' };
}

function inspectAppearance(data) {
  return data
    .prepare(
      `SELECT json_extract(value, '$.appearance') AS appearance FROM "desktop$system_preference" WHERE key='system:settings'`
    )
    .get()?.appearance;
}

function assertProbe(generation, expected) {
  assert.equal(generation.probeBodySha256, expected, 'The probe body no longer matches the original.');
}

function crossSchemaCandidates(pin) {
  const candidates = pin?.candidates;
  assert(
    pin?.identity === candidateId && Array.isArray(candidates) && candidates.length === 2,
    'Invalid candidate pair.'
  );
  assert.deepEqual(
    candidates.map(item => item?.version),
    ['0.1.1', '0.1.2'],
    'Unexpected candidate versions.'
  );
  const summaries = candidates.map(item => ({
    version: item.version,
    schema: item.schema,
    sha256: item.installer?.sha256
  }));
  const [old, current] = summaries;
  assert(
    old.schema === 2026120101 && current.schema === schemaSnapshot.version && old.schema < current.schema,
    'Invalid source or target schema.'
  );
  assert(
    summaries.every(candidate => isDigest(candidate.sha256)) && old.sha256 !== current.sha256,
    'Invalid candidate digests.'
  );
  return summaries;
}

function readCrossSchemaWorkspace(path) {
  const workspace = realpathSync(path);
  assertIsolated(workspace);
  regularTree(workspace);
  return { workspace, rows: inspectRegistry(join(workspace, registryPath)) };
}

const d28WindowsInstallers = [
  [
    'c872f50d578753f3dbb582e6fe97de7607d57b76ed474925f3c61fcbffaa52d7',
    '2285e264c309b1fc6f365c07d5595eb683fc61aca073d395b491ded454900b9a'
  ],
  [
    'c872f50d578753f3dbb582e6fe97de7607d57b76ed474925f3c61fcbffaa52d7',
    'ba9d393575f067585bdb99129f63438188d74a18e169e60d228e644e5a983a89'
  ]
];
const legacySilentSampleSha256 = '5a61c49d16a44c9f5b10bdb30ffcb39d4f9de19011be21e33423e36720118f30';
const currentLofiSampleSha256 = '221022426b7758f4869005eadcc3e1e460188364cac98912ae585c8080bbe823';

function inspectWindowsInventory(data, root, state) {
  const inventory = inspectFileInventory(data, root);
  const { bodyMap, bodyIndexSha256, entries } = inventory;
  const samples = homeDocumentQuery(data)
    .all('lofi-loop.mp3')
    .filter(row => row.parent === 'Music' && row.type === 'file');
  assert(samples.length <= 1, 'Multiple factory samples at the same path.');
  const [sample] = samples;
  return {
    ...inventory,
    sample: sample && { id: sample.id, path: sample.body, sha256: bodyMap.get(sample.body) },
    state: {
      ...state,
      appearance: inspectAppearance(data),
      bodyCount: bodyMap.size,
      bodyIndexSha256,
      desktopEntryIndexSha256: sha256(JSON.stringify([...entries].sort(byFirst)))
    }
  };
}

function inspectWindowsGeneration(workspace, generation, expectedSchema) {
  return inspectGeneration(workspace, generation, 'stevejobs', expectedSchema, { withInventory: true });
}

function windowsSampleReplacement(candidates, old, migrated) {
  const installers = candidates.map(item => item.sha256);
  if (!d28WindowsInstallers.some(pair => isDeepStrictEqual(installers, pair))) return null;
  const { sample: source } = old;
  const { sample: target } = migrated;
  if (source?.sha256 !== legacySilentSampleSha256) return null;
  assert.equal(target?.sha256, currentLofiSampleSha256, 'Unexpected migrated factory sample digest.');
  return { source, target };
}

/** 读取真实旧版退出后的合成文稿、目录、文件体和基础库；不修改工作区。 */
export function captureCrossSchemaSource(path, pin) {
  const candidates = crossSchemaCandidates(pin);
  const { workspace, rows } = readCrossSchemaWorkspace(path);
  assert.equal(rows.length, 0, 'The old workspace registry must be empty.');
  assertGenerations(workspace, null);
  const { state: base } = inspectWindowsGeneration(workspace, null, candidates[0].schema);
  assert.equal(base.appearance, 'dark', 'Set and save the dark appearance before taking the baseline.');
  return { candidateId, candidates, base, registryQuickCheck: 'ok', runtime: 'not-verified' };
}

function checkWindowsReopen(first, current) {
  assert(
    first?.phase === 'first' &&
      first.candidateId === current.candidateId &&
      first.runtime === current.runtime &&
      isDeepStrictEqual(first.candidates, current.candidates) &&
      isDeepStrictEqual(first.base, current.base) &&
      first.active?.schema === current.active.schema,
    'Provide the matching first receipt from the same migration run.'
  );
  assert.equal(current.generation, first.generation, 'Expected reopen to have stayed on the same generation.');
  assert.equal(
    current.active.bodyIndexSha256,
    first.active.bodyIndexSha256,
    'File bodies changed across the read-only reopen.'
  );
  assert.equal(
    current.active.desktopEntryIndexSha256,
    first.active.desktopEntryIndexSha256,
    'Desktop entries changed across the read-only reopen.'
  );
}

/** 对照升级前及可选的首次升级回执；平台、安装器行为和界面仍需实机另验。 */
export function verifyCrossSchemaUpgrade(path, pin, baseline, first) {
  const candidates = crossSchemaCandidates(pin);
  assert(
    baseline?.candidateId === candidateId &&
      baseline.runtime === 'not-verified' &&
      baseline.registryQuickCheck === 'ok' &&
      baseline.base?.schema === candidates[0].schema &&
      baseline.base?.appearance === 'dark' &&
      baseline.base?.home === 'stevejobs' &&
      baseline.base?.quickCheck === 'ok' &&
      baseline.base?.bodyCount > 0 &&
      Number.isSafeInteger(baseline.base.bodyCount) &&
      [
        baseline.base.dbSha256,
        baseline.base.probeBodySha256,
        baseline.base.bodyIndexSha256,
        baseline.base.desktopEntryIndexSha256
      ].every(isDigest),
    'Invalid pre-upgrade baseline.'
  );
  assert.deepEqual(baseline.candidates, candidates, 'The baseline was captured for a different candidate pair.');
  const { workspace, rows } = readCrossSchemaWorkspace(path);
  const generation = activeGeneration(rows, 'cross-schema');
  assertGenerations(workspace, generation);
  const original = inspectWindowsGeneration(workspace, null, candidates[0].schema);
  const base = original.state;
  assert.equal(base.dbSha256, baseline.base.dbSha256, 'Base database digest changed after the upgrade.');
  assertProbe(base, baseline.base.probeBodySha256);
  assert.equal(base.bodyIndexSha256, baseline.base.bodyIndexSha256, 'Base file body index changed after the upgrade.');
  assert.deepEqual(base, baseline.base, 'Base inventory differs from the pre-upgrade baseline.');
  const migrated = inspectWindowsGeneration(workspace, generation, candidates[1].schema);
  const active = migrated.state;
  assertProbe(active, baseline.base.probeBodySha256);
  assert.equal(active.appearance, baseline.base.appearance, 'The migrated appearance does not match the baseline.');
  const replacement = windowsSampleReplacement(candidates, original, migrated);
  verifyBodyPreservation(original, migrated, replacement);
  verifyDesktopEntries(original, migrated, replacement);
  const receipt = {
    phase: first === undefined ? 'first' : 'reopen',
    candidateId,
    candidates,
    generation,
    registryQuickCheck: 'ok',
    base,
    active,
    preservedDesktopFileRows: original.entries.size,
    replacedFactorySample: replacement !== null,
    runtime: 'not-verified'
  };
  if (first !== undefined) checkWindowsReopen(first, receipt);
  return receipt;
}

const macProbeFolders = new Map([
  ['Native Isolation 20261205.txt', 'Desktop'],
  ['Update Rehearsal.txt', 'Documents']
]);

function hashBodies(root, prefix = '') {
  return readdirSync(root, { withFileTypes: true }).flatMap(entry => {
    const path = join(root, entry.name);
    const name = `${prefix}${entry.name}`;
    if (entry.isDirectory()) return hashBodies(path, `${name}/`);
    assert(entry.isFile(), 'Expected a regular file body.');
    return [[name, sha256(readFileSync(path))]];
  });
}

function homeDocumentQuery(data) {
  return data.prepare(`SELECT d.id, d.type, p.name AS parent, s.opfs_path AS body FROM "desktop$desktop_file" d
    LEFT JOIN "storage$storage_file_meta" s ON s.id=d.content_id
    JOIN "desktop$desktop_file" p ON p.id=d.parentId AND p.type='folder'
    JOIN "desktop$desktop_file" h ON h.id=p.parentId AND h.type='folder' AND h.name='stevejobs'
    JOIN "desktop$desktop_file" u ON u.id=h.parentId AND u.type='folder' AND u.name='Users' AND u.parentId IS NULL
    WHERE d.name=?`);
}

function macDocumentBody(query, bodyMap, name, folder) {
  const rows = query.all(name);
  assert.equal(rows.length, 1, `Expected a unique probe ${name} in the seeded home directory.`);
  const [{ id, type, parent, body }] = rows;
  assert(type === 'file' && parent === folder, `Unexpected probe ${name} type or directory.`);
  assert(bodyMap.has(body), `Missing regular body for probe ${name}.`);
  return { id, path: body, sha256: bodyMap.get(body) };
}

function desktopEntries(data) {
  const rows = data
    .prepare(
      `SELECT d.id, d.name, d.type, d.parentId, d.content_id AS contentId, s.opfs_path AS body
    FROM "desktop$desktop_file" d LEFT JOIN "storage$storage_file_meta" s ON s.id=d.content_id`
    )
    .all();
  return new Map(rows.map(({ id, ...entry }) => [id, entry]));
}

const byFirst = ([a], [b]) => (a < b ? -1 : Number(a > b));

function inspectFileInventory(data, root) {
  const bodies = hashBodies(root).sort(byFirst);
  return {
    bodyMap: new Map(bodies),
    bodyIndexSha256: sha256(JSON.stringify(bodies)),
    entries: desktopEntries(data)
  };
}

function inspectMacGeneration(workspace, generation) {
  const { databaseDir, filesDir } = layoutOf(workspace);
  const file = join(workspace, databaseDir, dbName(generation));
  using data = readOnly(file);
  quickCheck(data);
  const inventory = inspectFileInventory(data, join(workspace, filesDir, bodiesName(generation)));
  const { bodyMap, bodyIndexSha256 } = inventory;
  const query = homeDocumentQuery(data);
  const state = {
    schema: inspectSchema(data),
    appearance: inspectAppearance(data),
    databaseQuickCheck: 'ok',
    sha256: sha256(readFileSync(file)),
    bodyCount: bodyMap.size,
    bodyIndexSha256,
    probes: [...macProbeFolders].map(([name, parent]) => ({
      name,
      parent,
      sha256: macDocumentBody(query, bodyMap, name, parent).sha256
    }))
  };
  return { ...inventory, state, sample: macDocumentBody(query, bodyMap, 'lofi-loop.mp3', 'Music') };
}

function readMacHistoricalPin(bytes) {
  const {
    source,
    destinationCandidate: candidate,
    firstLaunchOnPriorWorkspace: historical,
    fileBodies
  } = JSON.parse(bytes);
  const sample = fileBodies?.replacedFactorySample;
  assert(
    source?.appVersion === '0.1.0' &&
      source.registryQuickCheck === 'ok' &&
      source.active === null &&
      source.base?.schema === 2026120101 &&
      source.base.appearance === 'light' &&
      candidate?.appVersion === '0.1.2' &&
      candidate.bundleIdentifier === candidateId &&
      isDigest(candidate.binarySha256) &&
      historical?.active?.schema === 2026120502 &&
      sample?.path === 'Music/lofi-loop.mp3' &&
      isDigest(sample.oldSha256) &&
      isDigest(sample.currentSha256) &&
      sample.oldSha256 !== sample.currentSha256,
    'Expected the historical Mac 0.1.0 to 0.1.2 candidate evidence.'
  );
  return {
    baseline: source.base,
    candidateBinarySha256: candidate.binarySha256,
    targetSchema: historical.active.schema,
    sample
  };
}

function verifyBodyPreservation(old, migrated, replacement) {
  const sample = replacement?.source;
  const shared = sample && [...old.entries].some(([id, entry]) => id !== sample.id && entry.body === sample.path);
  for (const [path, digest] of old.bodyMap) {
    if (path === sample?.path && !shared) continue;
    assert.equal(migrated.bodyMap.get(path), digest, 'An original file body is missing or changed after migration.');
  }
}

function verifyDesktopEntries(old, migrated, replacement) {
  if (replacement) {
    assert.equal(
      replacement.target.id,
      replacement.source.id,
      'The original desktop entry for the factory sample was replaced.'
    );
  }
  for (const [id, entry] of old.entries) {
    const actual = migrated.entries.get(id);
    const expected =
      id === replacement?.source.id ? { ...entry, contentId: actual.contentId, body: replacement.target.path } : entry;
    assert(isDeepStrictEqual(actual, expected), 'An original desktop entry is missing or changed after migration.');
  }
}

function checkMacReopen(active, first, stable) {
  assert(
    first?.phase === 'first' &&
      first.runtime === 'not-verified' &&
      first.historicalEvidenceSha256 === stable.historicalEvidenceSha256 &&
      first.candidateBinarySha256 === stable.candidateBinarySha256 &&
      first.base?.sha256 === stable.base.sha256 &&
      first.active?.schema === active.schema,
    'Provide the matching first receipt from the same migration run.'
  );
  assert.equal(active.generation, first.active.generation, 'Expected reopen to have stayed on the same generation.');
  assert.equal(
    active.bodyIndexSha256,
    first.active.bodyIndexSha256,
    'File bodies changed across the read-only reopen.'
  );
}

/** 核对已冻结的 Mac 真实旧库、迁移后两代和重开结果，不验证界面或正常退出。 */
export function verifyMacCrossSchema(path, evidence, phase, first) {
  assert(['before', 'first', 'reopen'].includes(phase), 'Expected before, first or reopen.');
  const { baseline, candidateBinarySha256, targetSchema, sample } = readMacHistoricalPin(evidence);
  const { workspace, rows } = readCrossSchemaWorkspace(path);
  if (phase === 'before') assert.equal(rows.length, 0, 'Expected the prior workspace registry to be empty.');
  const generation = phase === 'before' ? null : activeGeneration(rows, phase);
  assertGenerations(workspace, generation);
  const original = inspectMacGeneration(workspace, null);
  const base = original.state;
  assert.deepEqual(base, baseline, 'Old workspace differs from the historical baseline.');
  assert.equal(original.sample.sha256, sample.oldSha256, 'Unexpected original factory sample digest.');
  const stable = { historicalEvidenceSha256: sha256(evidence), candidateBinarySha256, base };
  if (!generation) return { phase, ...stable, active: null, registryQuickCheck: 'ok', runtime: 'not-verified' };
  const migrated = inspectMacGeneration(workspace, generation);
  const active = { generation, ...migrated.state };
  assert.equal(active.schema, targetSchema, 'Unexpected migrated schema.');
  assert.equal(active.appearance, base.appearance, 'Migrated appearance differs from the prior workspace.');
  assert.deepEqual(active.probes, base.probes, 'Migrated probe contents differ from the prior workspace.');
  assert.equal(migrated.sample.sha256, sample.currentSha256, 'Unexpected migrated factory sample digest.');
  const replacement = { source: original.sample, target: migrated.sample };
  verifyBodyPreservation(original, migrated, replacement);
  verifyDesktopEntries(original, migrated, replacement);
  if (phase === 'reopen') checkMacReopen(active, first, stable);
  return {
    phase,
    ...stable,
    active,
    preservedDesktopFileRows: original.entries.size,
    registryQuickCheck: 'ok',
    runtime: 'not-verified'
  };
}

function main([source, output, ...rest]) {
  if (source === 'verify-mac-cross-schema') {
    const [evidence, phase, first, ...extra] = rest;
    assert(
      output && evidence && phase && (phase === 'reopen' ? first : !first) && !extra.length,
      'Usage: migration-fixture.mjs verify-mac-cross-schema <workspace> <historical-evidence.json> <before|first|reopen> [first.json]'
    );
    const prior = first ? readFileSync(first) : null;
    const receipt = verifyMacCrossSchema(output, readFileSync(evidence), phase, prior && JSON.parse(prior));
    return prior ? { ...receipt, firstReceiptSha256: sha256(prior) } : receipt;
  }
  if (source === 'capture-cross-schema' || source === 'verify-cross-schema') {
    const [pinPath, baselinePath, firstPath, ...extra] = rest;
    const capture = source === 'capture-cross-schema';
    assert(
      output && pinPath && (capture ? !baselinePath && !firstPath : baselinePath) && !extra.length,
      'Usage: migration-fixture.mjs <capture-cross-schema|verify-cross-schema> <workspace> <installer-pair.json> [pre-upgrade.json [first.json]]'
    );
    const pinBytes = readFileSync(pinPath);
    const pin = JSON.parse(pinBytes);
    const installerPairSha256 = sha256(pinBytes);
    if (capture) return { installerPairSha256, ...captureCrossSchemaSource(output, pin) };
    const before = readFileSync(baselinePath);
    const baseline = JSON.parse(before);
    assert.equal(
      baseline.installerPairSha256,
      installerPairSha256,
      'The baseline points to a different installer-pair receipt.'
    );
    const baselineSha256 = sha256(before);
    const stable = { installerPairSha256, baselineSha256 };
    if (!firstPath) return { ...stable, ...verifyCrossSchemaUpgrade(output, pin, baseline) };
    const prior = readFileSync(firstPath);
    const first = JSON.parse(prior);
    assert(
      first?.installerPairSha256 === installerPairSha256 && first.baselineSha256 === baselineSha256,
      'The first receipt points to a different installer pair or pre-upgrade baseline.'
    );
    return { ...stable, firstReceiptSha256: sha256(prior), ...verifyCrossSchemaUpgrade(output, pin, baseline, first) };
  }
  if (source === 'verify') {
    const [fixture, phase, preRunDigest, ...extra] = rest;
    assert(
      output && fixture && phase && extra.length === 0,
      'Usage: migration-fixture.mjs verify <isolated workspace> <fixture.json> <phase> [pre-run base SHA-256]'
    );
    const bytes = readFileSync(fixture);
    return {
      fixtureReportSha256: sha256(bytes),
      ...verifyMigrationWorkspace(output, JSON.parse(bytes), phase, preRunDigest)
    };
  }
  assert(
    source && output && rest.length === 0,
    'Usage: migration-fixture.mjs <isolated workspace> <new output directory>'
  );
  return prepareMigrationFixtures(source, output);
}

if (import.meta.main) {
  try {
    console.log(JSON.stringify(main(process.argv.slice(2)), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
