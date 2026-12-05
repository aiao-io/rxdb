import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { test } from 'node:test';
import { assertDisconnected, readOfflineWorkspace } from './offline-acceptance.mjs';

const marker = 'Aiao Desktop native offline persistence probe.';
const dataPath = 'rxdb-data/aiao-desktop.sqlite';
const registryPath = 'workspace-state.sqlite';
const bodiesPath = 'rxdb-files/aiao-desktop-files';

function fixture(
  t,
  { body = marker, markerPath = 'probe.txt', duplicate = false, registrySql = '', markerParent = 'documents' } = {}
) {
  const root = mkdtempSync(join(tmpdir(), 'adesk-offline-test-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  mkdirSync(join(root, 'rxdb-data'));
  mkdirSync(join(root, bodiesPath), { recursive: true });
  writeFileSync(join(root, bodiesPath, 'probe.txt'), body);
  const registry = new DatabaseSync(join(root, registryPath));
  registry.exec(`CREATE TABLE workspace_metadata (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE retained_for_reinstall (id INTEGER PRIMARY KEY CHECK (id = 1));`);
  registry.exec(registrySql);
  registry.close();
  const data = new DatabaseSync(join(root, dataPath));
  data.exec(`CREATE TABLE "desktop$system_preference" (key TEXT, value TEXT);
    INSERT INTO "desktop$system_preference" VALUES ('seed:disk', '{"version":1,"seededAt":1}');
    CREATE TABLE "desktop$desktop_file" (id TEXT PRIMARY KEY, name TEXT, type TEXT, parentId TEXT, content_id TEXT);
    INSERT INTO "desktop$desktop_file" VALUES
      ('users', 'Users', 'folder', NULL, NULL),
      ('home', 'stevejobs', 'folder', 'users', NULL),
      ('documents', 'Documents', 'folder', 'home', NULL),
      ('desktop', 'Desktop', 'folder', 'home', NULL),
      ('other', 'notes.txt', 'file', 'desktop', NULL);
    CREATE TABLE "storage$storage_file_meta" (id TEXT, opfs_path TEXT);`);
  data
    .prepare(`INSERT INTO "desktop$desktop_file" VALUES ('marker', 'Native-Offline-Probe.txt', 'file', ?, 'body')`)
    .run(markerParent);
  data.prepare('INSERT INTO "storage$storage_file_meta" VALUES (?, ?)').run('body', markerPath);
  if (duplicate)
    data.exec(
      `INSERT INTO "desktop$desktop_file" VALUES ('clone', 'Native-Offline-Probe.txt', 'file', 'desktop', 'body')`
    );
  data.close();
  return root;
}

test('没有 IPv4、IPv6 默认路由或活跃接口才允许记录断网状态', () => {
  assert.doesNotThrow(() => assertDisconnected([1, 1], 'Network interfaces:\n'));
  assert.doesNotThrow(() => assertDisconnected([1, 1], 'No network information\n'));
  for (const statuses of [
    [0, 1],
    [1, 0],
    [1, null],
    [1, 2]
  ]) {
    assert.throws(() => assertDisconnected(statuses, 'Network interfaces:\n'), /route/);
  }
  assert.throws(() => assertDisconnected([1, 1], 'Network interfaces: en0 utun3\n'), /interfaces/);
  assert.throws(() => assertDisconnected([1, 1], ''), /interfaces/);
});

test('两库可只读快检，从精确标记正文和文件索引生成可重复快照', t => {
  const root = fixture(t);
  const state = readOfflineWorkspace(root);
  assert.deepEqual(state.sqliteQuickCheck, { database: 'ok', registry: 'ok' });
  assert.deepEqual(state.diskSeed, { version: 1, seededAt: 1 });
  assert.equal(state.offlineMarker.sha256, createHash('sha256').update(marker).digest('hex'));
  assert.deepEqual(readOfflineWorkspace(root), state);
  assert.equal(state.fileRows, 6);
  assert.equal(state.bodies, 1);
});

test('不接受未退出、路径越界、重复或正文不符的标记', t => {
  const cases = [
    [{ body: `${marker} extra` }, /exact/],
    [{ markerPath: '../../outside' }, /outside/],
    [{ duplicate: true }, /unique/]
  ];
  for (const [options, pattern] of cases) assert.throws(() => readOfflineWorkspace(fixture(t, options)), pattern);
  for (const path of [dataPath, registryPath]) {
    const open = fixture(t);
    writeFileSync(join(open, `${path}-wal`), 'pending');
    assert.throws(() => readOfflineWorkspace(open), /Quit/);
  }
});

test('两库有未提交的 SQLite 回滚日志时拒绝离线快照，回滚关闭后可重新取证', t => {
  for (const name of [dataPath, registryPath]) {
    const root = fixture(t);
    const path = join(root, name);
    const before = readOfflineWorkspace(root);
    {
      using writer = new DatabaseSync(path);
      writer.exec('PRAGMA journal_mode=DELETE; BEGIN IMMEDIATE; PRAGMA user_version=1');
      assert.ok(statSync(`${path}-journal`).size > 0, 'Expected a real rollback journal.');
      assert.throws(() => readOfflineWorkspace(root), /Quit/u);
      writer.exec('ROLLBACK');
    }
    assert.deepEqual(readOfflineWorkspace(root), before);
  }
});

test('真实登记库有活动代际、待恢复、待抹除或保留数据时不能作为空白首启', t => {
  const pendingStates = [
    ['aiao-desktop:data-location', '{"version":1,"active":"123456789abc","previous":null}'],
    ['aiao-desktop:restore-pending', '{"version":1,"generation":"123456789abc"}'],
    ['aiao-desktop:erase-pending', '{"version":1}']
  ];
  for (const [key, value] of pendingStates) {
    const registrySql = `INSERT INTO workspace_metadata VALUES ('${key}', '${value}')`;
    assert.throws(() => readOfflineWorkspace(fixture(t, { registrySql })), /untouched/);
  }
  const registrySql = 'INSERT INTO retained_for_reinstall VALUES (1)';
  assert.throws(() => readOfflineWorkspace(fixture(t, { registrySql })), /untouched/);
});

test('拒绝位置不符的标记，即使文件名、内容和两库状态正确', t => {
  const root = fixture(t, { markerParent: 'desktop' });
  assert.throws(() => readOfflineWorkspace(root), /Documents/u);
});

test('快照检测非标记文件移动，文件内容不变也不能报告工作区一致', t => {
  const root = fixture(t);
  const before = readOfflineWorkspace(root);
  {
    using db = new DatabaseSync(join(root, dataPath));
    db.exec(`UPDATE "desktop$desktop_file" SET parentId = 'documents' WHERE id = 'other'`);
  }
  const after = readOfflineWorkspace(root);
  assert.equal(after.bodyIndexSha256, before.bodyIndexSha256);
  assert.notEqual(after.fileRowsSha256, before.fileRowsSha256);
});
