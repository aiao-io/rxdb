import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import schemaSnapshot from '../web/src/app/data/schema-fingerprint.snapshot.json' with { type: 'json' };
import { prepareMigrationFixtures } from './migration-fixture.mjs';

const dbName = 'rxdb-data/aiao-desktop.sqlite';
const bodies = 'rxdb-files/aiao-desktop-files';
function fixture(
  t,
  { id = 'io.aiao.desktop.workspace-test', active = false, version = schemaSnapshot.version } = {}
) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-migration-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, id, 'workspace');
  mkdirSync(join(source, 'rxdb-data'), { recursive: true });
  mkdirSync(join(source, bodies), { recursive: true });
  writeFileSync(join(source, bodies, 'fixture.bin'), 'Only synthetic content.');
  using registry = new DatabaseSync(join(source, 'workspace-state.sqlite'));
  registry.exec(`CREATE TABLE workspace_metadata(key TEXT PRIMARY KEY, value TEXT);
    CREATE TABLE retained_for_reinstall(id INTEGER PRIMARY KEY);`);
  if (active) registry.exec(`INSERT INTO workspace_metadata VALUES ('aiao-desktop:data-location', '{}');`);
  using db = new DatabaseSync(join(source, dbName));
  db.exec(`CREATE TABLE "desktop$system_preference" (key TEXT PRIMARY KEY, value TEXT);
    INSERT INTO "desktop$system_preference" VALUES ('schema:desktop', '{"version":${version},"build":"fixture","upgradedAt":1}'),
      ('windows:layout:finder', '{"home":"stevejobs"}');
    CREATE TABLE "desktop$desktop_file" (id TEXT PRIMARY KEY,name TEXT,type TEXT,parentId TEXT,content_id TEXT);
    INSERT INTO "desktop$desktop_file" VALUES ('users','Users','folder',NULL,NULL),
      ('home','stevejobs','folder','users',NULL),('probe','Native-Only.txt','file','home','body');
    CREATE TABLE "storage$storage_file_meta" (id TEXT PRIMARY KEY,opfs_path TEXT);
    INSERT INTO "storage$storage_file_meta" VALUES ('body','fixture.bin');`);
  return { source, root };
}

function migrationRecord(db) {
  return db
    .prepare(
      `SELECT json_extract(value, '$.version') AS version
    FROM "desktop$system_preference" WHERE key='schema:desktop'`
    )
    .get().version;
}

function checkFixtures(t, version) {
  const { root, source } = fixture(t, { version });
  const before = readFileSync(join(source, dbName));
  const output = join(root, 'output');
  const report = prepareMigrationFixtures(source, output);
  assert.deepEqual(readFileSync(join(source, dbName)), before);
  assert.equal(report.fromVersion, version);
  assert.equal(report.fixtureVersion, 2026112101);
  assert.equal(report.windowsRuntime, 'not-run');
  assert.notEqual(report.blockedDbSha256, report.retryDbSha256);
  for (const name of ['blocked', 'retry']) {
    using db = new DatabaseSync(join(output, name, dbName));
    assert.equal(migrationRecord(db), 2026112101);
    assert.equal(db.prepare(`SELECT name FROM "desktop$desktop_file" WHERE id='home'`).get().name, 'prasenjit');
    assert.equal(readFileSync(join(output, name, bodies, 'fixture.bin'), 'utf8'), 'Only synthetic content.');
    const bump = () =>
      db
        .prepare(
          `UPDATE "desktop$system_preference" SET value=json_set(value, '$.version', ?)
      WHERE key='schema:desktop'`
        )
        .run(version);
    if (name === 'blocked') assert.throws(bump, /block migration record/u);
    else assert.doesNotThrow(bump);
  }
  assert.throws(() => prepareMigrationFixtures(source, output), /exist/u);
}

test('当前 schema 生成两个旧库，不改原库且只有失败夹具阻断迁移记录', t => {
  checkFixtures(t, schemaSnapshot.version);
});

test('已归档候选的历史 schema 仍可复现', t => {
  checkFixtures(t, 2026120101);
});

test('即使版本号匹配也拒绝不完整的版本记录', t => {
  const { source, root } = fixture(t, { version: 2026120101 });
  {
    using db = new DatabaseSync(join(source, dbName));
    db.exec(`UPDATE "desktop$system_preference" SET value='{"version":2026120101}' WHERE key='schema:desktop'`);
  }
  assert.throws(() => prepareMigrationFixtures(source, join(root, 'output')), /schema/u);
});

test('拒绝正式标识、已迁移源、残留 WAL、目录链接以及把夹具写回源', t => {
  const { root, source } = fixture(t);
  const output = join(root, 'output');
  assert.throws(() => prepareMigrationFixtures(fixture(t, { id: 'io.aiao.desktop' }).source, output), /isolated/u);
  assert.throws(() => prepareMigrationFixtures(fixture(t, { active: true }).source, output), /registry/u);
  assert.throws(() => prepareMigrationFixtures(fixture(t, { version: 123 }).source, output), /schema/u);
  assert.throws(() => prepareMigrationFixtures(source, join(source, 'nested')), /outside/u);
  const wal = join(source, `${dbName}-wal`);
  writeFileSync(wal, 'pending');
  assert.throws(() => prepareMigrationFixtures(source, output), /WAL/u);
  rmSync(wal);
  symlinkSync(join(source, bodies, 'fixture.bin'), join(source, bodies, 'link.bin'));
  assert.throws(() => prepareMigrationFixtures(source, output), /regular/u);
});
