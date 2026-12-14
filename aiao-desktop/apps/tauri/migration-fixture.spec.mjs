import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import windowsPair from '../../requirements/evidence/2026-12-06/windows-cross-schema-current-startup-handoff.json' with { type: 'json' };
import previousWindowsPair from '../../requirements/evidence/2026-12-06/windows-cross-schema-maps-streamline-handoff.json' with { type: 'json' };
import schemaSnapshot from '../web/src/app/data/schema-fingerprint.snapshot.json' with { type: 'json' };
import { lofiLoopBytes } from '../web/src/app/disk/formats/lofi-loop.ts';
import { stubFile } from '../web/src/app/disk/formats/stubs.ts';
import {
  captureCrossSchemaSource,
  prepareMigrationFixtures,
  verifyCrossSchemaUpgrade,
  verifyMacCrossSchema,
  verifyMigrationWorkspace
} from './migration-fixture.mjs';

const dbName = 'rx-data/aiao-desktop.sqlite';
const bodies = 'rx-files/aiao-desktop-files';
function fixture(t, { id = 'io.aiao.desktop.workspace-test', active = false, version = schemaSnapshot.version } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-migration-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const source = join(root, id, 'workspace');
  mkdirSync(join(source, 'rx-data'), { recursive: true });
  mkdirSync(join(source, bodies), { recursive: true });
  writeFileSync(join(source, bodies, 'fixture.bin'), 'Only synthetic content.');
  using registry = new DatabaseSync(join(source, 'workspace-state.sqlite'));
  registry.exec(`CREATE TABLE workspace_metadata(key TEXT PRIMARY KEY, value TEXT);
    CREATE TABLE retained_for_reinstall(id INTEGER PRIMARY KEY);`);
  if (active) registry.exec(`INSERT INTO workspace_metadata VALUES ('aiao-desktop:data-location', '{}');`);
  using db = new DatabaseSync(join(source, dbName));
  db.exec(`CREATE TABLE "desktop$system_preference" (key TEXT PRIMARY KEY, value TEXT);
    INSERT INTO "desktop$system_preference" VALUES ('schema:desktop', '{"version":${version},"build":"fixture","upgradedAt":1}'),
      ('windows:layout:finder', '{"home":"stevejobs"}'), ('system:settings', '{"appearance":"dark"}');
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

/** 改名前的产品版本写下的目录名（旧版现场，刻意保留旧名）。 */
const LEGACY_DATABASE_DIR = 'rxdb-data';
const LEGACY_FILES_DIR = 'rxdb-files';
const preRenameDirectories = [
  ['rx-data', LEGACY_DATABASE_DIR],
  ['rx-files', LEGACY_FILES_DIR]
];
/** 把工作区摆成改名前的产品版本退出后的样子。 */
const toPreRenameLayout = workspace => {
  for (const [current, legacy] of preRenameDirectories) renameSync(join(workspace, current), join(workspace, legacy));
};
/** 新版宿主首次打开工作区时做的那一步：旧目录名同级改名成现名（`src-tauri/src/workspace.rs`）。 */
const upgradeDirectories = workspace => {
  for (const [current, legacy] of preRenameDirectories) renameSync(join(workspace, legacy), join(workspace, current));
};

test('改名前候选的隔离工作区（旧目录名）照样生成夹具，夹具保留它原来的布局', t => {
  const { root, source } = fixture(t);
  toPreRenameLayout(source);
  const output = join(root, 'output');
  const report = prepareMigrationFixtures(source, output);
  assert.equal(report.fixtureVersion, 2026112101);
  for (const name of ['blocked', 'retry']) {
    using db = new DatabaseSync(join(output, name, LEGACY_DATABASE_DIR, 'aiao-desktop.sqlite'));
    assert.equal(migrationRecord(db), 2026112101);
    assert.equal(
      readFileSync(join(output, name, LEGACY_FILES_DIR, 'aiao-desktop-files/fixture.bin'), 'utf8'),
      'Only synthetic content.'
    );
  }
});

test('新旧两代目录并存的工作区拒绝取证，与宿主拒绝打开它一致', t => {
  const { root, source } = fixture(t);
  mkdirSync(join(source, LEGACY_FILES_DIR));
  assert.throws(() => prepareMigrationFixtures(source, join(root, 'output')), /pre-rename and current/u);
});

test('改名前的旧版退出后按旧目录名取基线，新版首次打开改名目录后照样核对', t => {
  const { source, pin } = crossSchemaFixture(t);
  toPreRenameLayout(source);
  const baseline = captureCrossSchemaSource(source, pin);
  upgradeDirectories(source);
  activate(source, 2026120502);
  const result = verifyCrossSchemaUpgrade(source, pin, baseline);
  assert.deepEqual(result.base, baseline.base);
  assert.equal(result.active.schema, 2026120502);
  assert.equal(result.active.probeBodySha256, result.base.probeBodySha256);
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

const generation = '0123456789ab';
const activeDb = `rx-data/aiao-desktop-${generation}.sqlite`;
const activeBodies = `rx-files/aiao-desktop-files-${generation}`;

function lifecycleFixture(t) {
  const { root, source } = fixture(t);
  const output = join(root, 'output');
  const report = prepareMigrationFixtures(source, output);
  const parent = join(root, 'scenario', report.candidateId);
  mkdirSync(parent, { recursive: true });
  return { report, output, workspace: join(parent, 'workspace') };
}

function activate(workspace, version) {
  cpSync(join(workspace, dbName), join(workspace, activeDb));
  cpSync(join(workspace, bodies), join(workspace, activeBodies), { recursive: true });
  using data = new DatabaseSync(join(workspace, activeDb));
  data.exec(`UPDATE "desktop$desktop_file" SET name='stevejobs' WHERE id='home'`);
  data
    .prepare(`UPDATE "desktop$system_preference" SET value=json_set(value, '$.version', ?) WHERE key='schema:desktop'`)
    .run(version);
  using registry = new DatabaseSync(join(workspace, 'workspace-state.sqlite'));
  registry
    .prepare('INSERT INTO workspace_metadata VALUES (?, ?)')
    .run('aiao-desktop:data-location', JSON.stringify({ version: 1, active: generation, previous: null }));
}

test('失败取证要求原库与文稿不变、登记为空、没有残留代际', t => {
  const { report, output, workspace } = lifecycleFixture(t);
  cpSync(join(output, 'blocked'), workspace, { recursive: true });
  const before = readFileSync(join(workspace, dbName));
  const evidence = verifyMigrationWorkspace(workspace, report, 'blocked');
  assert.equal(evidence.base.schema, report.fixtureVersion);
  assert.equal(evidence.base.dbSha256, report.blockedDbSha256);
  assert.equal(evidence.active, null);
  assert.equal(evidence.runtime, 'not-verified');
  assert.deepEqual(readFileSync(join(workspace, dbName)), before);
  writeFileSync(join(workspace, `${activeDb}-wal`), 'residual');
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'blocked'), /generation/u);
  rmSync(join(workspace, `${activeDb}-wal`));
  {
    using registry = new DatabaseSync(join(workspace, 'workspace-state.sqlite'));
    registry.exec(`INSERT INTO workspace_metadata VALUES ('aiao-desktop:restore-pending', '{}')`);
  }
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'blocked'), /registry/u);
});

test('成功取证要求登记切到唯一新代际，两个数据库与探针内容均符合预期', t => {
  const { report, output, workspace } = lifecycleFixture(t);
  cpSync(join(output, 'retry'), workspace, { recursive: true });
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'retry'), /registry/u);
  activate(workspace, report.fromVersion);
  const checked = verifyMigrationWorkspace(workspace, report, 'retry');
  assert.equal(checked.base.home, 'prasenjit');
  assert.equal(checked.active.home, 'stevejobs');
  assert.equal(checked.active.schema, report.fromVersion);
  assert.equal(checked.active.probeBodySha256, report.probeBodySha256);
  const body = join(workspace, activeBodies, 'fixture.bin');
  writeFileSync(body, 'Changed body.');
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'retry'), /probe body/u);
  rmSync(body);
  symlinkSync(join(workspace, bodies, 'fixture.bin'), body);
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'retry'), /regular/u);
});

test('原地移除触发器后，以重新启动前独立记录的基础库摘要为准', t => {
  const { report, output, workspace } = lifecycleFixture(t);
  cpSync(join(output, 'blocked'), workspace, { recursive: true });
  {
    using db = new DatabaseSync(join(workspace, dbName));
    db.exec('DROP TRIGGER aiao_qa_block_migration; PRAGMA wal_checkpoint(TRUNCATE)');
  }
  const afterRemoval = createHash('sha256')
    .update(readFileSync(join(workspace, dbName)))
    .digest('hex');
  activate(workspace, report.fromVersion);
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'same-workspace-retry'), /digest/u);
  assert.throws(
    () => verifyMigrationWorkspace(workspace, report, 'same-workspace-retry', report.blockedDbSha256),
    /digest/u
  );
  assert.equal(
    verifyMigrationWorkspace(workspace, report, 'same-workspace-retry', afterRemoval.toUpperCase()).base.dbSha256,
    afterRemoval
  );
  writeFileSync(join(workspace, `${dbName}-journal`), 'uncommitted');
  assert.throws(() => verifyMigrationWorkspace(workspace, report, 'same-workspace-retry', afterRemoval), /journal/u);
});

function crossSchemaFixture(t) {
  const { source } = fixture(t, { version: 2026120101 });
  const pin = {
    identity: 'io.aiao.desktop.workspace-test',
    candidates: [
      { version: '0.1.1', schema: 2026120101, installer: { sha256: 'a'.repeat(64) } },
      { version: '0.1.2', schema: 2026120502, installer: { sha256: 'b'.repeat(64) } }
    ]
  };
  return { source, pin };
}

test('真实跨库验收按旧版关机时基线取证，再核对新版的独立代际、文稿和外观', t => {
  const { source, pin } = crossSchemaFixture(t);
  const bytes = readFileSync(join(source, dbName));
  const baseline = captureCrossSchemaSource(source, pin);
  assert.equal(baseline.base.schema, 2026120101);
  assert.equal(baseline.base.appearance, 'dark');
  assert.equal(baseline.base.dbSha256, createHash('sha256').update(bytes).digest('hex'));
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /registry/u);
  activate(source, 2026120502);
  const result = verifyCrossSchemaUpgrade(source, pin, baseline);
  assert.deepEqual(result.base, baseline.base);
  assert.equal(result.active.schema, 2026120502);
  assert.equal(result.active.appearance, 'dark');
  assert.equal(result.active.probeBodySha256, result.base.probeBodySha256);
  assert.equal(result.generation, generation);
  assert.equal(result.runtime, 'not-verified');
  assert.deepEqual(readFileSync(join(source, dbName)), bytes);
  assert.throws(() => captureCrossSchemaSource(source, pin), /registry/u);
});

test('跨库验收允许已清空的备份暂存目录，拒绝残留归档、额外集合和链接', t => {
  const { source, pin } = crossSchemaFixture(t);
  const stage = join(source, 'rx-files', 'aiao-desktop-backup-export');
  mkdirSync(stage);
  const baseline = captureCrossSchemaSource(source, pin);
  const archive = join(stage, 'archive');
  writeFileSync(archive, 'Uncleared staged backup');
  assert.throws(() => captureCrossSchemaSource(source, pin), /backup export staging directory/u);
  rmSync(archive);
  activate(source, 2026120502);
  assert.equal(verifyCrossSchemaUpgrade(source, pin, baseline).generation, generation);
  writeFileSync(archive, 'Uncleared staged backup');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /backup export staging directory/u);
  rmSync(stage, { recursive: true });
  writeFileSync(stage, 'Not a directory');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /backup export staging directory/u);
  rmSync(stage);
  const stray = join(source, 'rx-files', 'unexpected-collection');
  mkdirSync(stray);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /Unexpected file body generation/u);
  rmSync(stray, { recursive: true });
  symlinkSync(join(source, bodies), stage, 'junction');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /regular files and directories/u);
});

test('真实跨库验收拒绝同 schema 套件、另一个安装器指纹、旧库变化、损坏正文和外观重置', t => {
  const { source, pin } = crossSchemaFixture(t);
  const baseline = captureCrossSchemaSource(source, pin);
  const base = join(source, dbName);
  const body = join(source, activeBodies, 'fixture.bin');
  const originalDb = readFileSync(base);
  const wrongPin = structuredClone(pin);
  wrongPin.candidates[1].schema = 2026120101;
  assert.throws(() => captureCrossSchemaSource(source, wrongPin), /schema/u);
  activate(source, 2026120502);
  wrongPin.candidates[1].schema = 2026120502;
  wrongPin.candidates[1].installer.sha256 = 'c'.repeat(64);
  assert.throws(() => verifyCrossSchemaUpgrade(source, wrongPin, baseline), /candidate/u);
  {
    using db = new DatabaseSync(base);
    db.exec(`UPDATE "desktop$system_preference" SET value='{}' WHERE key='windows:layout:finder'`);
  }
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /base.*digest/iu);
  writeFileSync(base, originalDb);
  const originalBody = readFileSync(body);
  writeFileSync(body, 'Changed probe');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /probe body/u);
  writeFileSync(body, originalBody);
  {
    using db = new DatabaseSync(join(source, activeDb));
    db.exec(`UPDATE "desktop$system_preference" SET value='{"appearance":"auto"}' WHERE key='system:settings'`);
  }
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /appearance/u);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, { ...baseline, base: undefined }), /baseline/u);
});

function addWindowsDocuments(source) {
  const extra = join(source, bodies, 'other.txt');
  writeFileSync(extra, 'Unrelated synthetic document');
  using db = new DatabaseSync(join(source, dbName));
  db.exec(`INSERT INTO "desktop$desktop_file" VALUES ('docs','Documents','folder','home',NULL),
    ('extra','Other.txt','file','docs','extra-body');
    INSERT INTO "storage$storage_file_meta" VALUES ('extra-body','other.txt');`);
  return extra;
}

test('Windows 升级拒绝基线之后两代同时遭篡改，以及非探针文件丢失或目录失联', t => {
  const { source, pin } = crossSchemaFixture(t);
  const original = addWindowsDocuments(source);
  const baseline = captureCrossSchemaSource(source, pin);
  assert.equal(baseline.base.bodyCount, 2);
  activate(source, 2026120502);
  const migrated = join(source, activeBodies, 'other.txt');
  const bytes = readFileSync(original);
  writeFileSync(original, 'Both generations changed after capture');
  writeFileSync(migrated, 'Both generations changed after capture');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /Base file body index/u);
  writeFileSync(original, bytes);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /original file body/u);
  rmSync(migrated);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /original file body/u);
  writeFileSync(migrated, bytes);
  using db = new DatabaseSync(join(source, activeDb));
  db.exec(`UPDATE "storage$storage_file_meta" SET opfs_path='fixture.bin' WHERE id='extra-body'`);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /original desktop entry/u);
  db.exec(`UPDATE "storage$storage_file_meta" SET opfs_path='other.txt' WHERE id='extra-body';
    DELETE FROM "desktop$desktop_file" WHERE id='docs'`);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline), /original desktop entry/u);
});

test('Windows 重开必须使用同一升级的首轮回执，代际、文件体和目录索引都不得漂移', t => {
  const { source, pin } = crossSchemaFixture(t);
  addWindowsDocuments(source);
  const baseline = captureCrossSchemaSource(source, pin);
  activate(source, 2026120502);
  const fresh = join(source, activeBodies, 'fresh.txt');
  writeFileSync(fresh, 'May be added during upgrade');
  using db = new DatabaseSync(join(source, activeDb));
  db.exec(`INSERT INTO "desktop$desktop_file" VALUES ('fresh','Fresh.txt','file','docs','fresh-body');
    INSERT INTO "storage$storage_file_meta" VALUES ('fresh-body','fresh.txt');`);
  const first = verifyCrossSchemaUpgrade(source, pin, baseline);
  assert.equal(first.phase, 'first');
  assert.equal(first.preservedDesktopFileRows, 5);
  const reopened = verifyCrossSchemaUpgrade(source, pin, baseline, first);
  assert.equal(reopened.phase, 'reopen');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline, reopened), /first receipt/u);
  assert.throws(
    () => verifyCrossSchemaUpgrade(source, pin, baseline, { ...first, generation: 'fedcba987654' }),
    /same generation/u
  );
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline, { ...first, base: {} }), /first receipt/u);
  writeFileSync(fresh, 'Changed after first receipt');
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline, first), /File bodies changed/u);
  writeFileSync(fresh, 'May be added during upgrade');
  db.exec(`UPDATE "desktop$desktop_file" SET name='RenamedFresh.txt' WHERE id='fresh'`);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, baseline, first), /Desktop entries changed/u);
});

test('Windows CLI 将首次和重开回执绑定到独立保存的基线及安装器对原始字节', t => {
  const { root, source } = fixture(t, { version: 2026120101 });
  const pinPath = join(root, 'pair.json');
  const beforePath = join(root, 'pre-upgrade.json');
  const firstPath = join(root, 'first.json');
  const run = (...args) =>
    spawnSync(process.execPath, [fileURLToPath(new URL('./migration-fixture.mjs', import.meta.url)), ...args], {
      encoding: 'utf8'
    });
  const writeReceipt = (path, runResult) => {
    assert.equal(runResult.status, 0, runResult.stderr);
    writeFileSync(path, runResult.stdout);
    return JSON.parse(runResult.stdout);
  };
  writeFileSync(pinPath, JSON.stringify(windowsPair));
  const before = writeReceipt(beforePath, run('capture-cross-schema', source, pinPath));
  activate(source, 2026120502);
  const verify = (...args) => run('verify-cross-schema', source, pinPath, beforePath, ...args);
  const first = writeReceipt(firstPath, verify());
  const reopened = verify(firstPath);
  assert.equal(reopened.status, 0, reopened.stderr);
  const receipt = JSON.parse(reopened.stdout);
  assert.equal(receipt.phase, 'reopen');
  assert.equal(receipt.firstReceiptSha256, sha256(readFileSync(firstPath)));
  writeFileSync(beforePath, JSON.stringify(before));
  assert.match(verify(firstPath).stderr, /different installer pair or pre-upgrade baseline/u);
  writeFileSync(pinPath, JSON.stringify(windowsPair, null, 2));
  assert.match(verify(firstPath).stderr, /different installer-pair receipt/u);
  assert.equal(first.runtime, 'not-verified');
});

function addWindowsFactorySample(source, edited) {
  const old = stubFile('mp3');
  if (edited) old[old.length - 1] ^= 1;
  writeFileSync(join(source, bodies, 'factory.mp3'), old);
  using db = new DatabaseSync(join(source, dbName));
  db.exec(`INSERT INTO "desktop$desktop_file" VALUES ('music','Music','folder','home',NULL),
    ('factory','lofi-loop.mp3','file','music','sample');
    INSERT INTO "storage$storage_file_meta" VALUES ('sample','factory.mp3');`);
}

function replaceWindowsFactorySample(source, bytes) {
  rmSync(join(source, activeBodies, 'factory.mp3'));
  writeFileSync(join(source, activeBodies, 'replacement.mp3'), bytes);
  using db = new DatabaseSync(join(source, activeDb));
  db.exec(`UPDATE "storage$storage_file_meta" SET opfs_path='replacement.mp3' WHERE id='sample'`);
}

function checkFactorySampleReplacement(t, approvedPair) {
  const { source, pin } = crossSchemaFixture(t);
  addWindowsFactorySample(source, false);
  const baseline = captureCrossSchemaSource(source, approvedPair);
  const otherBaseline = captureCrossSchemaSource(source, pin);
  activate(source, 2026120502);
  assert.throws(() => verifyCrossSchemaUpgrade(source, approvedPair, baseline), /factory sample digest/u);
  replaceWindowsFactorySample(source, Buffer.from('Not the official sample'));
  assert.throws(() => verifyCrossSchemaUpgrade(source, approvedPair, baseline), /factory sample digest/u);
  writeFileSync(join(source, activeBodies, 'replacement.mp3'), lofiLoopBytes());
  assert.equal(verifyCrossSchemaUpgrade(source, approvedPair, baseline).preservedDesktopFileRows, 5);
  assert.throws(() => verifyCrossSchemaUpgrade(source, pin, otherBaseline), /original file body/u);
  using db = new DatabaseSync(join(source, activeDb));
  db.exec(`UPDATE "desktop$desktop_file" SET id='different-factory' WHERE id='factory'`);
  assert.throws(() => verifyCrossSchemaUpgrade(source, approvedPair, baseline), /original desktop entry/u);
}

test('当前 Windows 仅为锁定安装器对允许 D-28 替换样例，内容和原目录身份必须正确', t => {
  checkFactorySampleReplacement(t, windowsPair);
});

test('保留历史 Windows 安装器对的 D-28 取证能力', t => {
  checkFactorySampleReplacement(t, previousWindowsPair);
});

test('当前 Windows D-28 不接纳单独替换任一安装器的组合', t => {
  const { source } = crossSchemaFixture(t);
  addWindowsFactorySample(source, false);
  const mismatched = windowsPair.candidates.map((_, index) => {
    const pair = structuredClone(windowsPair);
    pair.candidates[index].installer.sha256 = sha256(`different installer ${index}`);
    return { pair, baseline: captureCrossSchemaSource(source, pair) };
  });
  activate(source, schemaSnapshot.version);
  replaceWindowsFactorySample(source, lofiLoopBytes());
  for (const { pair, baseline } of mismatched) {
    assert.throws(() => verifyCrossSchemaUpgrade(source, pair, baseline), /original file body/u);
  }
});

test('Windows 不允许 D-28 覆盖同长度但已编辑的用户音乐', t => {
  const { source } = crossSchemaFixture(t);
  addWindowsFactorySample(source, true);
  const baseline = captureCrossSchemaSource(source, windowsPair);
  activate(source, 2026120502);
  assert.equal(verifyCrossSchemaUpgrade(source, windowsPair, baseline).preservedDesktopFileRows, 5);
  replaceWindowsFactorySample(source, lofiLoopBytes());
  assert.throws(() => verifyCrossSchemaUpgrade(source, windowsPair, baseline), /original file body/u);
});

const macProbes = [
  { name: 'Native Isolation 20261205.txt', parent: 'Desktop', sha256: null },
  { name: 'Update Rehearsal.txt', parent: 'Documents', sha256: null }
];
const sha256 = bytes => createHash('sha256').update(bytes).digest('hex');

function macCrossSchemaFixture(t) {
  const { source } = fixture(t, { version: 2026120101 });
  const bodyFiles = [
    ['desktop.txt', 'Desktop probe'],
    ['documents.txt', 'Documents probe'],
    ['factory.mp3', 'Old factory sample'],
    ['unrelated.txt', 'Other document']
  ];
  {
    using data = new DatabaseSync(join(source, dbName));
    data.exec(`DELETE FROM "desktop$desktop_file" WHERE id='probe'; DELETE FROM "storage$storage_file_meta";
      UPDATE "desktop$system_preference" SET value='{"appearance":"light"}' WHERE key='system:settings';
      INSERT INTO "desktop$desktop_file" VALUES ('desktop','Desktop','folder','home',NULL),
        ('documents','Documents','folder','home',NULL),
        ('music','Music','folder','home',NULL),
        ('factory','lofi-loop.mp3','file','music','sample'),
        ('probe1','Native Isolation 20261205.txt','file','desktop','body1'),
        ('probe2','Update Rehearsal.txt','file','documents','body2'),
        ('unrelated','Other.txt','file','documents','extra');
      INSERT INTO "storage$storage_file_meta" VALUES ('body1','desktop.txt'), ('body2','documents.txt'),
        ('sample','factory.mp3'), ('extra','unrelated.txt');`);
  }
  rmSync(join(source, bodies, 'fixture.bin'));
  for (const [name, text] of bodyFiles) writeFileSync(join(source, bodies, name), text);
  mkdirSync(join(source, 'rx-files/aiao-desktop-backup-export'));
  const bodyIndex = bodyFiles.map(([name, text]) => [name, sha256(text)]);
  const evidence = {
    source: {
      appVersion: '0.1.0',
      registryQuickCheck: 'ok',
      active: null,
      base: {
        schema: 2026120101,
        appearance: 'light',
        databaseQuickCheck: 'ok',
        sha256: sha256(readFileSync(join(source, dbName))),
        bodyCount: bodyIndex.length,
        bodyIndexSha256: sha256(JSON.stringify(bodyIndex)),
        probes: macProbes.map((probe, index) => ({ ...probe, sha256: bodyIndex[index][1] }))
      }
    },
    destinationCandidate: {
      appVersion: '0.1.2',
      bundleIdentifier: 'io.aiao.desktop.workspace-test',
      binarySha256: 'a'.repeat(64)
    },
    firstLaunchOnPriorWorkspace: { active: { schema: 2026120502 } },
    fileBodies: {
      replacedFactorySample: {
        path: 'Music/lofi-loop.mp3',
        oldSha256: sha256('Old factory sample'),
        currentSha256: sha256('New factory sample')
      }
    }
  };
  return { source, pin: Buffer.from(JSON.stringify(evidence)), evidence };
}

function activateMac(source) {
  activate(source, 2026120502);
  rmSync(join(source, activeBodies, 'factory.mp3'));
  writeFileSync(join(source, activeBodies, 'current-factory.mp3'), 'New factory sample');
  using data = new DatabaseSync(join(source, activeDb));
  data.exec(`UPDATE "storage$storage_file_meta" SET opfs_path='current-factory.mp3' WHERE id='sample'`);
}

test('Mac 真实旧库按独立回执核对空登记、迁移与重开，不依赖 Windows 夹具或暗色偏好', t => {
  const { source, pin, evidence } = macCrossSchemaFixture(t);
  const before = verifyMacCrossSchema(source, pin, 'before');
  assert.equal(before.active, null);
  assert.deepEqual(before.base, evidence.source.base);
  assert.equal(before.historicalEvidenceSha256, sha256(pin));
  assert.equal(before.runtime, 'not-verified');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /registry/u);
  activateMac(source);
  const first = verifyMacCrossSchema(source, pin, 'first');
  assert.equal(first.active.generation, generation);
  assert.equal(first.active.schema, 2026120502);
  assert.deepEqual(first.active.probes, before.base.probes);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'before'), /registry/u);
  {
    using data = new DatabaseSync(join(source, activeDb));
    data.exec(`UPDATE "desktop$system_preference" SET value='{}' WHERE key='windows:layout:finder'`);
  }
  const reopened = verifyMacCrossSchema(source, pin, 'reopen', first);
  assert.equal(reopened.active.generation, first.active.generation);
  assert.notEqual(reopened.active.sha256, first.active.sha256);
  assert.equal(reopened.active.bodyIndexSha256, first.active.bodyIndexSha256);
  assert.equal(reopened.runtime, 'not-verified');
});

test('Mac 迁移取证拒绝基准被改、错误目录、未落盘回滚和不同轮次基线', t => {
  const { source, pin } = macCrossSchemaFixture(t);
  const oldBody = join(source, bodies, 'desktop.txt');
  const original = readFileSync(oldBody);
  writeFileSync(oldBody, 'Changed probe');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'before'), /historical baseline/u);
  writeFileSync(oldBody, original);
  activateMac(source);
  const first = verifyMacCrossSchema(source, pin, 'first');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'reopen', { ...first, phase: 'before' }), /first receipt/u);
  assert.throws(
    () =>
      verifyMacCrossSchema(source, pin, 'reopen', {
        ...first,
        active: { ...first.active, generation: 'f'.repeat(12) }
      }),
    /stayed on the same generation/u
  );
  writeFileSync(join(source, activeBodies, 'extra.txt'), 'Different body index');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'reopen', first), /file bodies changed/iu);
  rmSync(join(source, activeBodies, 'extra.txt'));
  {
    using data = new DatabaseSync(join(source, activeDb));
    data.exec(`UPDATE "desktop$desktop_file" SET "parentId"='desktop' WHERE id='probe2'`);
  }
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /probe.*directory/u);
  writeFileSync(join(source, `${activeDb}-journal`), 'uncommitted');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /journal/u);
});

test('Mac 跨版本首次验收拒绝非探针文件体丢失或变化，允许指定的出厂样例换体', t => {
  const { source, pin } = macCrossSchemaFixture(t);
  activateMac(source);
  assert.equal(verifyMacCrossSchema(source, pin, 'first').active.schema, 2026120502);
  const body = join(source, activeBodies, 'unrelated.txt');
  writeFileSync(body, 'Changed other document');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original file body/u);
  rmSync(body);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original file body/u);
});

test('Mac 跨版本取证拒绝错误的出厂样例字节或将样例放错目录', t => {
  const { source, pin } = macCrossSchemaFixture(t);
  activateMac(source);
  const sample = join(source, activeBodies, 'current-factory.mp3');
  writeFileSync(sample, 'Wrong factory sample');
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /factory sample digest/u);
  writeFileSync(sample, 'New factory sample');
  {
    using data = new DatabaseSync(join(source, activeDb));
    data.exec(`UPDATE "desktop$desktop_file" SET parentId='documents' WHERE id='factory'`);
  }
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /lofi-loop.mp3 type or directory/u);
});

test('Mac 旧文件体都在时仍拒绝改名、错误内容引用或丢失的非探针目录项', t => {
  const { source, pin } = macCrossSchemaFixture(t);
  activateMac(source);
  assert.equal(verifyMacCrossSchema(source, pin, 'first').preservedDesktopFileRows, 9);
  const edit = sql => {
    using data = new DatabaseSync(join(source, activeDb));
    data.exec(sql);
  };
  edit(`UPDATE "desktop$desktop_file" SET name='Renamed.txt' WHERE id='unrelated'`);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original desktop entry/u);
  edit(`UPDATE "desktop$desktop_file" SET name='Other.txt', content_id='body2' WHERE id='unrelated'`);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original desktop entry/u);
  edit(`UPDATE "desktop$desktop_file" SET content_id='extra' WHERE id='unrelated';
    UPDATE "storage$storage_file_meta" SET opfs_path='documents.txt' WHERE id='extra'`);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original desktop entry/u);
  edit(`DELETE FROM "desktop$desktop_file" WHERE id='unrelated'`);
  assert.throws(() => verifyMacCrossSchema(source, pin, 'first'), /original desktop entry/u);
});
