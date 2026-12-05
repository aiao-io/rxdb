import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { cpSync, lstatSync, mkdirSync, readFileSync, readdirSync, realpathSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { pathToFileURL } from 'node:url';
import schemaSnapshot from '../web/src/app/data/schema-fingerprint.snapshot.json' with { type: 'json' };

const candidateId = 'io.aiao.desktop.workspace-test';
const databasePath = join('rxdb-data', 'aiao-desktop.sqlite');
const supportedSourceVersions = new Set([schemaSnapshot.version, 2026120101]);
const legacyVersion = 2026112101;
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function regularTree(path) {
  const entry = lstatSync(path);
  assert(entry.isFile() || entry.isDirectory(), 'Expected regular files and directories only.');
  if (entry.isDirectory()) for (const name of readdirSync(path)) regularTree(join(path, name));
}

function readOnly(path) {
  assert(!lstatSync(`${path}-wal`, { throwIfNoEntry: false })?.size, 'Quit the app normally; WAL must be empty.');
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

function inspectSource(source) {
  using registry = readOnly(join(source, 'workspace-state.sqlite'));
  quickCheck(registry);
  assert(
    !registry.prepare('SELECT 1 FROM workspace_metadata UNION ALL SELECT 1 FROM retained_for_reinstall LIMIT 1').get(),
    'The registry must be empty: use a fresh isolated workspace.'
  );
  using data = readOnly(join(source, databasePath));
  quickCheck(data);
  const records = data.prepare(`SELECT value FROM "desktop$system_preference" WHERE key='schema:desktop'`).all();
  assert.equal(records.length, 1, 'Expected exactly one schema record in the isolated candidate.');
  const record = JSON.parse(records[0].value);
  assert(
    record &&
      supportedSourceVersions.has(record.version) &&
      typeof record.build === 'string' &&
      Number.isFinite(record.upgradedAt),
    'Expected a complete schema record from the current or archived isolated candidate.'
  );
  const probe = data
    .prepare(
      `SELECT s.opfs_path AS path FROM "desktop$desktop_file" d
    JOIN "storage$storage_file_meta" s ON s.id=d.content_id WHERE d.name='Native-Only.txt' AND d.type='file'`
    )
    .all();
  assert.equal(probe.length, 1, 'Save exactly one synthetic Native-Only.txt probe before preparing a fixture.');
  const body = resolve(source, 'rxdb-files/aiao-desktop-files', probe[0].path);
  assert(inside(join(source, 'rxdb-files/aiao-desktop-files'), body), 'Probe file body is outside the workspace.');
  return { fromVersion: record.version, probeBody: relative(source, body) };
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
  assert.equal(basename(source), 'workspace', 'Expected an isolated workspace directory.');
  assert.equal(basename(dirname(source)), candidateId, 'Use only the isolated native candidate workspace.');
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

if (import.meta.main) {
  try {
    const [source, output, ...rest] = process.argv.slice(2);
    assert(
      source && output && !rest.length,
      'Usage: migration-fixture.mjs <isolated workspace> <new output directory>'
    );
    console.log(JSON.stringify(prepareMigrationFixtures(source, output), null, 2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
