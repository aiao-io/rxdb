import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import schemaSnapshot from '../web/src/app/data/schema-fingerprint.snapshot.json' with { type: 'json' };

const candidateId = 'io.aiao.desktop.workspace-test';
const databaseDir = 'rxdb-data';
const filesDir = 'rxdb-files';
const dbName = generation => `aiao-desktop${generation ? `-${generation}` : ''}.sqlite`;
const bodiesName = generation => `aiao-desktop-files${generation ? `-${generation}` : ''}`;
const databasePath = join(databaseDir, dbName());
const registryPath = 'workspace-state.sqlite';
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
  using data = readOnly(join(source, databasePath));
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
  const path = join(root, databasePath);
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
  assert.deepEqual(readdirSync(join(workspace, filesDir)).sort(), bodyNames.sort(), 'Unexpected file body generation.');
}

function inspectGeneration(workspace, generation, home, expectedSchema, pinned, blocked = false) {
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
  const body = probePath(data, join(workspace, filesDir, bodiesName(generation)));
  assert(lstatSync(body).isFile(), 'Expected a regular probe body.');
  const probeBodySha256 = sha256(readFileSync(body));
  assert.equal(probeBodySha256, pinned.probeBodySha256, 'The probe body no longer matches the original.');
  return { schema, home, quickCheck: 'ok', dbSha256: sha256(readFileSync(path)), probeBodySha256 };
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
  const base = inspectGeneration(workspace, null, 'prasenjit', legacyVersion, pinned, phase === 'blocked');
  assert.equal(base.dbSha256, expected, 'Base database digest changed after the run.');
  const active = generation ? inspectGeneration(workspace, generation, 'stevejobs', pinned.fromVersion, pinned) : null;
  return { phase, registryQuickCheck: 'ok', base, active, runtime: 'not-verified' };
}

function main([source, output, ...rest]) {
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
