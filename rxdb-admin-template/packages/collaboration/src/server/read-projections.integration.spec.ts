import {
  checkCommitExchangeBatch,
  computeCommitExchangeRecordFingerprint,
  serializeCommitExchangeRecord,
  type CommitExchangeRecord
} from '@aiao/rxdb-plugin-working-tree/exchange';
import { execFile } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { promisify } from 'node:util';
import pg from 'pg';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { withFingerprint } from '../commit.js';
import { taskCommit, unitsOf } from '../commit.testing.js';
import type { Command, Commit, Identity, Records } from '../model.js';
import { CollaborationReader, type ExchangeBranch } from '../reader.js';
import { recordKeys } from '../schema.js';
import { assetSchema, diffAssets } from '../schema.testing.js';
import { mergeMessage } from './governance.js';
import { applyMigrations } from './migrate.js';
import { pgReadSource } from './pg-read.js';
import { PgCommitStore } from './pg-store.js';
import { emptyState, PgWorkspaceWriter } from './pg-workspace.js';
import { noEffects } from './plan.js';
import { installRealtime } from './realtime-fixture.js';
import { CollaborationRepository } from './repository.js';
import { stateChanges } from './state-changes.js';

/**
 * ADMIN-US-219 的数据库边界：public 下的只读投影与读取函数按成员资格裁决可见范围（跨团队、跨应用、被撤成员、匿名一律读不到，
 * 通知与回执只读本人的，邀请只对管理者可见），任何写入都被拒绝，敏感列不出现在投影里；私有频道的 realtime.messages 策略
 * 只让可读成员接收广播与在线状态、只能上报在线状态；命令事务提交后才有广播，回滚则没有，载荷只含修订号、类别与标识。
 * 身份按 PostgREST 与 Realtime 的做法注入：`SET LOCAL ROLE` 加 `request.jwt.claims`。
 */
const run = promisify(execFile);
const container = `admin-projections-${randomUUID()}`;
let pool: pg.Pool;
let repository: CollaborationRepository;
let started = false;

const person = (name: string): Identity => ({ id: randomUUID(), email: `${name}@example.test`, verified: true });
const admin = person('matrix-admin');
const reviewer = person('matrix-reviewer');
const revoked = person('matrix-revoked');
const outsider = person('matrix-outsider');
const sideApp = person('matrix-side-app');
const teamId = randomUUID();
const own = { teamId, appId: 'assets' };
const otherTeam = { teamId: randomUUID(), appId: 'assets' };
const otherApp = { teamId, appId: 'other-app' };
const topic = (workspace: { teamId: string; appId: string }) => `collab:${workspace.teamId}:${workspace.appId}`;
const command = (data: Record<string, unknown>) => ({ operationId: randomUUID(), ...data }) as Command;
const op = (actor: Identity, data: Record<string, unknown>, workspace = own) =>
  repository.operation(actor, workspace.teamId, workspace.appId, command(data));

/**
 * 写下一个升级前形状的合并版本（ADMIN-US-275 AC#6 的旧数据）：与压缩合并之前的合并命令写下的一样——种类 merge，第一父是主干头、
 * 第二父是分支头，带合并预览，单元是合并结果相对主干头的增量；共享记录、键索引与共享头随之推进。现行的合并命令只写压缩合并版本，
 * 所以经提交存储直接写入；主干位置序号由共享头前进的触发器编上，侧枝版本经迁移的回填函数归组（与升级时的存量回填同一个函数）。
 */
async function legacyMerge(
  workspace: { teamId: string; appId: string },
  input: { head: string; source: string; candidateId: string; title: string; before: Records; after: Records }
): Promise<string> {
  const id = randomUUID();
  const changes = diffAssets(input.before, input.after);
  const record = withFingerprint({
    commitId: id,
    parentIds: [input.head, input.source],
    kind: 'merge',
    message: mergeMessage(input.title),
    authorId: admin.id,
    createdAt: new Date().toISOString(),
    units: unitsOf(changes, id)
  });
  const touched = new Set(changes.map(change => change.entityId));
  const upsert = Object.fromEntries(Object.entries(input.after).filter(([recordId]) => touched.has(recordId)));
  const scope = [workspace.teamId, workspace.appId, id];
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const store = new PgCommitStore(client, workspace.teamId, workspace.appId);
    await store.append([{ record, candidateId: input.candidateId }]);
    await store.apply({
      upsert,
      remove: [],
      keys: Object.entries(upsert).flatMap(([recordId, row]) =>
        recordKeys(assetSchema, row).map(key => ({ ...key, recordId }))
      )
    });
    await client.query(
      "UPDATE admin_private.refs SET head = $3, revision = revision + 1 WHERE team_id = $1 AND app_id = $2 AND ref = 'shared'",
      scope
    );
    await client.query('UPDATE public.admin_shared SET head = $3 WHERE team_id = $1 AND app_id = $2', scope);
    // 升级前的数据由迁移 202612070249 回填主干位置序号并为侧枝版本归组（ADMIN-US-248）：这里写下的旧数据同样经那个回填函数归组
    await client.query('SELECT admin_private.backfill_mainline($1, $2)', [workspace.teamId, workspace.appId]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  return id;
}

/**
 * 以 PostgREST 的方式在一个只读事务里扮演某个身份：登录用户为 authenticated 角色加 JWT 声明，未登录为 anon。
 * PostgREST v14 与 Realtime 设置 `request.jwt.claims`，Supabase 现行的 `auth.uid()` 读它；裸镜像自带的旧版 `auth.uid()`
 * 只读 `request.jwt.claim.sub`，两个都设上，矩阵就不依赖装的是哪一版。
 */
async function as<T>(who: Identity | 'anon', work: (client: pg.PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    if (who === 'anon') await client.query('SET LOCAL ROLE anon');
    else {
      await client.query('SET LOCAL ROLE authenticated');
      await client.query(
        "SELECT set_config('request.jwt.claims', $1, true), set_config('request.jwt.claim.sub', $2, true)",
        [JSON.stringify({ sub: who.id, role: 'authenticated', aud: 'authenticated' }), who.id]
      );
    }
    return await work(client);
  } finally {
    await client.query('ROLLBACK');
    client.release();
  }
}
/** 单独一个事务里执行一条语句：成功返回 'ok'，失败返回错误消息（失败会中止事务，所以每条单独执行）。 */
const attempt = (who: Identity | 'anon', sql: string, params: unknown[] = []) =>
  as(who, async client => {
    try {
      await client.query(sql, params);
      return 'ok';
    } catch (error) {
      return (error as Error).message;
    }
  });
/** 某个身份能看到的、属于 `workspace` 的行数。 */
const visible = (who: Identity | 'anon', relation: string, workspace = own) =>
  as(who, async client => {
    const result = await client.query<{ count: number }>(
      `SELECT count(*)::int AS count FROM public.${relation} WHERE team_id = $1 AND app_id = $2`,
      [workspace.teamId, workspace.appId]
    );
    return result.rows[0].count;
  });

/** 客户端读取的全部 public 关系：本故事新增的只读视图，以及此前已有的带 RLS 的公开表。 */
const projections = [
  'admin_workspaces',
  'admin_members',
  'admin_invitations',
  'admin_tasks',
  'admin_prs',
  'admin_candidates',
  'admin_reviews',
  'admin_threads',
  'admin_comments',
  'admin_notifications',
  'admin_receipts',
  'admin_commits',
  'admin_schemas',
  // 审计事件（热表与归档表合在一起，ADMIN-US-217 AC#6）：审计分页与最近一窗读它
  'admin_audit_events',
  'shared_records',
  'admin_shared',
  'admin_audit',
  'admin_changes',
  'admin_workspace_versions'
];
/** 读取函数与调用方式（参数之外的部分由用例补上团队与应用）。 */
const functions: [name: string, args: (head: string) => string][] = [
  ['admin_shared_records', () => 'NULL'],
  ['admin_commit_path', head => `'${head}', NULL`],
  ['admin_commit_lineage', () => `'commit-2'`],
  ['admin_commit_history', head => `'${head}', NULL, 10`],
  ['admin_commit_changes', () => `ARRAY['commit-1', 'commit-2']`],
  ['admin_commit_exchange', () => `'shared', NULL, 10`],
  // 每个版本改了几条记录（迁移 202612030258，ADMIN-US-258）
  ['admin_commit_change_counts', head => `ARRAY['commit-1', '${head}']`],
  // 分支页每行的概览（迁移 202612040253，ADMIN-US-253）
  ['admin_branch_overview', () => `ARRAY['task']`],
  // 审计分页（迁移 202612060259，ADMIN-US-217 AC#6、ADMIN-US-259）：热表与归档表各自带上限地取再合并；按动作、按操作者与两者同时
  // 筛选时，非成员、别的应用与被撤成员同样只拿到 NULL
  ['admin_audit_page', () => 'NULL, 10'],
  ['admin_audit_page', () => `NULL, 10, NULL, NULL, ARRAY['invite', 'accept_invite']`],
  ['admin_audit_page', () => `NULL, 10, NULL, NULL, NULL, '${admin.id}'`],
  ['admin_audit_page', () => `NULL, 10, NULL, NULL, ARRAY['policy'], '${admin.id}'`]
];
let sharedHead = '';
/** 共享分支的根（初始化时写下的 baseline 提交）。 */
let root = '';
/** 上传的两个任务提交（JSON 形态），用来核对下发接口原样交回。 */
const uploaded: Record<string, Commit> = {};

beforeAll(async () => {
  const password = randomUUID();
  await run('docker', [
    'run',
    '--rm',
    '-d',
    '--name',
    container,
    '-e',
    `POSTGRES_PASSWORD=${password}`,
    '-p',
    '127.0.0.1::5432',
    'supabase/postgres:17.6.1.136'
  ]);
  started = true;
  const { stdout } = await run('docker', ['port', container, '5432']);
  const connection = {
    host: '127.0.0.1',
    port: Number(stdout.trim().split(':').at(-1)),
    password,
    database: 'postgres',
    connectionTimeoutMillis: 2000
  };
  pool = new pg.Pool({ ...connection, user: 'postgres', max: 6 });
  await vi.waitFor(
    async () => {
      await pool.query('SELECT 1');
    },
    { timeout: 45000, interval: 500 }
  );
  const superuser = new pg.Client({ ...connection, user: 'supabase_admin' });
  await superuser.connect();
  try {
    await installRealtime(superuser);
  } finally {
    await superuser.end();
  }
  await applyMigrations(pool);
  repository = new CollaborationRepository(pool);
  const seed = (workspace: { teamId: string; appId: string }, owner: Identity, name: string) =>
    repository.initialize({ ...workspace, name, bootstrapKey: randomUUID(), admin: owner, schema: assetSchema });
  await seed(own, admin, 'Matrix');
  await seed(otherTeam, outsider, 'Other team');
  await seed(otherApp, sideApp, 'Other app');
  await op(admin, { type: 'policy', stages: [], expectedVersion: 1 });
  const invite = (id: string, who: Identity, permissions: string[]) =>
    op(admin, {
      type: 'invite',
      id,
      email: who.email,
      permissions,
      tokenHash: `token-hash-${id}`,
      expiresAt: Date.now() + 3600000,
      expectedVersion: 0
    });
  await invite('reviewer', reviewer, ['read', 'comment', 'review']);
  await op(reviewer, { type: 'accept_invite', id: 'reviewer', tokenHash: 'token-hash-reviewer' });
  await invite('revoked', revoked, ['read']);
  await op(revoked, { type: 'accept_invite', id: 'revoked', tokenHash: 'token-hash-revoked' });
  await invite('pending', person('matrix-pending'), ['read']);
  const category: Records = { category: { entity: 'AssetCategory', fields: { name: 'Computers' } } };
  root = (
    await pool.query<{ id: string }>(
      "SELECT id FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND kind = 'baseline'",
      [own.teamId, own.appId]
    )
  ).rows[0].id;
  await op(admin, { type: 'task', id: 'task', name: 'Task', expectedHead: root });
  uploaded['commit-1'] = taskCommit({
    id: 'commit-1',
    parent: root,
    authorId: admin.id,
    message: 'First',
    changes: diffAssets({}, category)
  });
  await op(admin, {
    type: 'upload',
    register: null,
    taskId: 'task',
    expectedHead: root,
    commits: [uploaded['commit-1']]
  });
  await op(admin, { type: 'pr', id: 'pr', taskId: 'task', title: 'First', description: '', target: 'shared' });
  await op(admin, { type: 'pr_state', prId: 'pr', status: 'review', expectedRevision: 0 });
  const first = await op(admin, { type: 'candidate', prId: 'pr', expectedRevision: 1, resolutions: [] });
  const merged = await op(admin, {
    type: 'merge',
    prId: 'pr',
    candidateId: first['candidateId'],
    expectedSource: 'commit-1',
    expectedTarget: root
  });
  sharedHead = String(merged['head']);
  await op(admin, { type: 'task', id: 'task-2', name: 'Second', expectedHead: sharedHead });
  uploaded['commit-2'] = taskCommit({
    id: 'commit-2',
    parent: sharedHead,
    authorId: admin.id,
    message: 'Second',
    changes: diffAssets(category, { category: { entity: 'AssetCategory', fields: { name: 'Laptops' } } })
  });
  await op(admin, {
    type: 'upload',
    register: null,
    taskId: 'task-2',
    expectedHead: sharedHead,
    commits: [uploaded['commit-2']]
  });
  await op(admin, { type: 'pr', id: 'pr-2', taskId: 'task-2', title: 'Second', description: '', target: 'shared' });
  await op(admin, { type: 'pr_state', prId: 'pr-2', status: 'review', expectedRevision: 0 });
  const second = await op(admin, { type: 'candidate', prId: 'pr-2', expectedRevision: 1, resolutions: [] });
  await op(reviewer, {
    type: 'review',
    prId: 'pr-2',
    candidateId: second['candidateId'],
    expectedSource: 'commit-2',
    decision: 'approve',
    reason: '',
    expectedRevision: 0
  });
  // 管理员提及审核者、审核者回复：两人各收到一条通知
  await op(admin, {
    type: 'thread',
    id: 'thread',
    prId: 'pr-2',
    candidateId: null,
    recordId: null,
    field: null,
    body: 'Matrix discussion',
    required: false,
    mentions: [reviewer.id]
  });
  await op(reviewer, { type: 'reply', threadId: 'thread', body: 'Matrix reply', mentions: [] });
  await op(admin, { type: 'member', userId: revoked.id, permissions: [], active: false, expectedGeneration: 1 });
}, 90000);
afterAll(async () => {
  await pool?.end();
  if (started) await run('docker', ['stop', container]);
}, 20000);

describe('ADMIN-US-219 public read projections and private channel authorization', () => {
  it('shows every projection to a readable member of the team and application, and nothing to anyone else', async () => {
    for (const relation of projections) {
      expect(await visible(admin, relation), `${relation} for a member`).toBeGreaterThan(0);
      for (const [who, label] of [
        [outsider, 'another team'],
        [sideApp, 'another application'],
        [revoked, 'a revoked member']
      ] as const)
        expect(await visible(who, relation), `${relation} for ${label}`).toBe(0);
      expect(await attempt('anon', `SELECT 1 FROM public.${relation} LIMIT 1`), `${relation} for anon`).toMatch(
        /permission denied/
      );
    }
    // 跨团队、跨应用的身份本身有效：它们看得到自己的工作区
    expect(await visible(outsider, 'admin_workspaces', otherTeam)).toBe(1);
    expect(await visible(sideApp, 'admin_workspaces', otherApp)).toBe(1);
    expect(await visible(admin, 'admin_workspaces', otherTeam)).toBe(0);
    expect(await visible(admin, 'admin_workspaces', otherApp)).toBe(0);
  });

  it('limits notifications and receipts to their owner and invitations to managers', async () => {
    const owners = (who: Identity, relation: string, column: string) =>
      as(who, async client =>
        (
          await client.query<{ owner: string }>(
            `SELECT DISTINCT ${column} AS owner FROM public.${relation} WHERE team_id = $1 AND app_id = $2`,
            [teamId, 'assets']
          )
        ).rows.map(row => row.owner)
      );
    expect(await owners(admin, 'admin_notifications', 'user_id')).toEqual([admin.id]);
    expect(await owners(reviewer, 'admin_notifications', 'user_id')).toEqual([reviewer.id]);
    // 回执投影不含操作者：按操作 ID 与私有表核对，每个人只读到自己发起的操作
    const receipts = async (who: Identity) =>
      as(who, async client =>
        (
          await client.query<{ operation_id: string }>(
            'SELECT operation_id FROM public.admin_receipts WHERE team_id = $1 AND app_id = $2',
            [teamId, 'assets']
          )
        ).rows.map(row => row.operation_id)
      );
    const actors = async (ids: string[]) =>
      (
        await pool.query<{ actor_id: string }>(
          'SELECT DISTINCT actor_id FROM admin_private.operations WHERE team_id = $1 AND operation_id = ANY($2::text[])',
          [teamId, ids]
        )
      ).rows.map(row => row.actor_id);
    expect(await actors(await receipts(admin))).toEqual([admin.id]);
    expect(await actors(await receipts(reviewer))).toEqual([reviewer.id]);
    expect(await visible(admin, 'admin_invitations')).toBe(3);
    expect(await visible(reviewer, 'admin_invitations')).toBe(0);
  });

  it('hides receipts past the retention period, like the server does', async () => {
    const [{ operation_id: id }] = (
      await pool.query<{ operation_id: string }>(
        'SELECT operation_id FROM admin_private.operations WHERE team_id = $1 AND actor_id = $2 LIMIT 1',
        [teamId, reviewer.id]
      )
    ).rows;
    const seen = () =>
      as(
        reviewer,
        async client =>
          (await client.query('SELECT 1 FROM public.admin_receipts WHERE operation_id = $1', [id])).rows.length
      );
    expect(await seen()).toBe(1);
    const at = (
      await pool.query<{ at: string }>('SELECT at FROM admin_private.operations WHERE operation_id = $1', [id])
    ).rows[0].at;
    try {
      await pool.query('UPDATE admin_private.operations SET at = $2 WHERE operation_id = $1', [
        id,
        Date.now() - 30 * 86_400_000 - 60_000
      ]);
      expect(await seen()).toBe(0);
    } finally {
      await pool.query('UPDATE admin_private.operations SET at = $2 WHERE operation_id = $1', [id, at]);
    }
  });

  it('never exposes token hashes, request fingerprints, bootstrap keys or commit fingerprints', async () => {
    const columns = await pool.query<{ table_name: string; column_name: string }>(
      `SELECT table_name, column_name FROM information_schema.columns
       WHERE table_schema = 'public' AND table_name = ANY($1::text[])`,
      [projections]
    );
    const exposed = columns.rows.map(row => `${row.table_name}.${row.column_name}`);
    expect(exposed.length).toBeGreaterThan(projections.length);
    for (const secret of ['token_hash', 'fingerprint', 'content_fingerprint', 'bootstrap_key', 'initial_admin_id'])
      expect(
        exposed.filter(name => name.endsWith(`.${secret}`)),
        secret
      ).toEqual([]);
    // 回执只给本人看，投影里连操作者与请求指纹都没有
    expect(exposed.filter(name => name.startsWith('admin_receipts.')).sort()).toEqual([
      'admin_receipts.app_id',
      'admin_receipts.operation_id',
      'admin_receipts.result',
      'admin_receipts.team_id'
    ]);
    const text = await as(admin, async client => {
      const rows = [];
      for (const relation of projections)
        rows.push(
          ...(
            await client.query(`SELECT * FROM public.${relation} WHERE team_id = $1 AND app_id = $2`, [
              teamId,
              'assets'
            ])
          ).rows
        );
      return JSON.stringify(rows);
    });
    expect(text).not.toContain('token-hash-');
    for (const fingerprint of (
      await pool.query<{ fingerprint: string }>('SELECT fingerprint FROM admin_private.operations WHERE team_id = $1', [
        teamId
      ])
    ).rows)
      expect(text).not.toContain(fingerprint.fingerprint);
    // 提交的内容指纹不在投影里：它只随下发接口（admin_commit_exchange）交出，供导入方复算核对
    for (const commit of Object.values(uploaded)) expect(text).not.toContain(commit.contentFingerprint);
  });

  it('ADMIN-US-259 AC#9 的服务端部分：经命令入口写下的审计按白名单收录——评论类没有正文，邀请与成员只有写入时算出的脱敏邮箱；热表、投影与读取函数三处读到的一样，都没有评论正文、完整邮箱与令牌摘要', async () => {
    type Stored = { id: string; action: string; details: Record<string, unknown> };
    const read = (who: Identity) =>
      as(who, async client => {
        const scope = [teamId, 'assets'];
        const hot = await client.query<{ details: Stored }>(
          'SELECT details FROM public.admin_audit WHERE team_id = $1 AND app_id = $2 ORDER BY seq',
          scope
        );
        const view = await client.query<{ details: Stored }>(
          'SELECT details FROM public.admin_audit_events WHERE team_id = $1 AND app_id = $2 ORDER BY seq',
          scope
        );
        const page = await client.query<{ value: { details: Stored }[] }>(
          'SELECT public.admin_audit_page(p_team_id => $1, p_app_id => $2, p_before => NULL, p_limit => 100) AS value',
          scope
        );
        return {
          hot: hot.rows.map(row => row.details),
          view: view.rows.map(row => row.details),
          page: page.rows[0].value.map(row => row.details).reverse()
        };
      });
    for (const who of [admin, reviewer]) {
      const { hot, view, page } = await read(who);
      expect(hot.length).toBeGreaterThan(10);
      expect(view).toEqual(hot);
      expect(page).toEqual(hot);
      const serialized = JSON.stringify(hot);
      for (const secret of [
        'Matrix discussion',
        'Matrix reply',
        'token-hash-',
        admin.email,
        reviewer.email,
        revoked.email,
        'matrix-pending@example.test',
        '"body"',
        '"email"',
        '"tokenHash"',
        '"commits"'
      ])
        expect(serialized, `${secret} for ${who.email}`).not.toContain(secret);
      const event = (action: string, id: string) =>
        hot.find(item => item.action === action && [item.details['id'], item.details['threadId']].includes(id))!;
      expect(event('thread', 'thread').details).toEqual({
        type: 'thread',
        operationId: expect.any(String),
        id: 'thread',
        prId: 'pr-2',
        required: false,
        mentions: [reviewer.id],
        result: { threadId: 'thread' },
        snapshot: { actor: 'm***@example.test', request: 'Second' }
      });
      expect(event('reply', 'thread').details).toMatchObject({
        threadId: 'thread',
        snapshot: { actor: 'm***@example.test', request: 'Second' }
      });
      expect(event('invite', 'pending').details).toMatchObject({
        permissions: ['read'],
        snapshot: { actor: 'm***@example.test', invitee: 'm***@example.test', role: 'viewer' }
      });
      expect(hot.filter(item => item.action === 'member').at(-1)!.details).toMatchObject({
        userId: revoked.id,
        active: false,
        snapshot: { actor: 'm***@example.test', member: 'm***@example.test' }
      });
    }
  });

  it('denies every write to the projections, even to a manager of the team', async () => {
    for (const relation of projections) {
      for (const privilege of ['INSERT', 'UPDATE', 'DELETE', 'TRUNCATE'])
        expect(
          (
            await pool.query<{ allowed: boolean }>('SELECT has_table_privilege($1, $2, $3) AS allowed', [
              'authenticated',
              `public.${relation}`,
              privilege
            ])
          ).rows[0].allowed,
          `${privilege} on ${relation}`
        ).toBe(false);
      for (const sql of [`DELETE FROM public.${relation}`, `UPDATE public.${relation} SET team_id = team_id`])
        expect(await attempt(admin, sql), sql).toMatch(/permission denied|cannot (delete from|update) view/);
    }
    expect(
      await attempt(
        admin,
        `INSERT INTO public.admin_members(team_id, app_id, user_id, email, permissions, generation)
        VALUES ('${teamId}', 'assets', '${randomUUID()}', 'forged@example.test', '{read,manage}', 1)`
      )
    ).toMatch(/permission denied/);
    expect(
      await attempt(
        admin,
        `INSERT INTO public.admin_receipts(team_id, app_id, operation_id, result)
        VALUES ('${teamId}', 'assets', 'forged', '{}')`
      )
    ).toMatch(/permission denied/);
  });

  it('answers the read functions for members only: NULL for other teams, applications and revoked members, denied to anon', async () => {
    for (const [name, args] of functions) {
      const sql = (workspace: { teamId: string; appId: string }) =>
        `SELECT public.${name}('${workspace.teamId}', '${workspace.appId}', ${args(sharedHead)}) AS value`;
      const value = (who: Identity) =>
        as(who, async client => (await client.query<{ value: unknown }>(sql(own))).rows[0].value);
      expect(await value(admin), `${name} for a member`).not.toBeNull();
      for (const who of [outsider, sideApp, revoked]) expect(await value(who), `${name} for ${who.email}`).toBeNull();
      expect(await attempt('anon', sql(own)), `${name} for anon`).toMatch(/permission denied/);
    }
    const records = await as(
      admin,
      async client =>
        (
          await client.query<{ value: { head: string; records: unknown[] } }>(
            'SELECT public.admin_shared_records($1, $2) AS value',
            [teamId, 'assets']
          )
        ).rows[0].value
    );
    expect(records).toEqual({
      head: sharedHead,
      records: [{ record_id: 'category', entity: 'AssetCategory', fields: { name: 'Computers' } }]
    });
  });

  it('downloads exchange records that pass the platform batch rules and fingerprints, in bounded pages, for members only', async () => {
    const entry = { ...own, name: 'Matrix' };
    const download = (who: Identity, branch: ExchangeBranch, known: readonly string[], limit?: number) =>
      new CollaborationReader(() => pgReadSource(pool, who.id)).exchange(entry, branch, known, limit);
    /** 一页能原样交给平台导入：批次形状合格（父先于子、最后一个是头、都是头的祖先），每个提交的内容指纹复算一致。 */
    const importable = (commits: readonly CommitExchangeRecord[]) => {
      expect(checkCommitExchangeBatch(commits)).toBeUndefined();
      for (const commit of commits)
        expect(computeCommitExchangeRecordFingerprint(commit), commit.commitId).toBe(commit.contentFingerprint);
      return commits.map(commit => commit.commitId);
    };
    // 共享分支从零下发：根与压缩合并版本（ADMIN-US-275：合并版本单父，分支上的版本不进主干的祖先链，不再随它下发）
    const shared = await download(admin, { branch: 'shared' }, []);
    // 还要下发的版本数（ADMIN-US-239）：含本页
    expect(shared).toMatchObject({ head: sharedHead, more: false, remaining: 2 });
    expect(importable(shared.commits)).toEqual([root, sharedHead]);
    expect(shared.commits.map(commit => commit.kind)).toEqual(['baseline', 'normal']);
    expect(shared.commits[1].parentIds).toEqual([root]);
    // 上传的任务提交按它所在的分支原样交回：时间、作者、单元九列与指纹都是上传时的那一份
    const merged = await download(admin, { taskId: 'task' }, []);
    expect(importable(merged.commits)).toEqual([root, 'commit-1']);
    expect(serializeCommitExchangeRecord(merged.commits[1])).toEqual(uploaded['commit-1']);
    // 已知的提交连同祖先都不再下发；不认识的已知提交忽略（只可能是客户端还没上传的）
    expect(importable((await download(admin, { branch: 'shared' }, [root])).commits)).toEqual([sharedHead]);
    expect((await download(admin, { branch: 'shared' }, [sharedHead])).commits).toEqual([]);
    expect(importable((await download(admin, { branch: 'shared' }, ['unknown'])).commits)).toEqual(
      importable(shared.commits)
    );
    // 任务分支：从共享头之后到任务头；从零下发时带上整条共享历史
    const task = await download(admin, { taskId: 'task-2' }, [sharedHead]);
    expect(task).toMatchObject({ head: 'commit-2', more: false });
    expect(importable(task.commits)).toEqual(['commit-2']);
    expect(serializeCommitExchangeRecord(task.commits[0])).toEqual(uploaded['commit-2']);
    expect(importable((await download(admin, { taskId: 'task-2' }, [])).commits)).toEqual([
      root,
      sharedHead,
      'commit-2'
    ]);
    // 分页：只在第一父链上的版本处断开；压缩合并版本自成一组（升级前合并版本连同侧枝成组，见下一条用例）
    const first = await download(admin, { branch: 'shared' }, [], 1);
    expect(first.more).toBe(true);
    expect(importable(first.commits)).toEqual([root]);
    const rest = await download(admin, { branch: 'shared' }, importable(first.commits), 1);
    expect(rest.more).toBe(false);
    expect(importable(rest.commits)).toEqual([sharedHead]);
    // 页大小越界、不存在的任务、非成员与被撤成员
    for (const limit of [0, 101, 1.5])
      await expect(download(admin, { branch: 'shared' }, [], limit), String(limit)).rejects.toMatchObject({
        code: 'invalid'
      });
    await expect(download(admin, { taskId: 'missing' }, [])).rejects.toMatchObject({ code: 'not_found' });
    for (const who of [outsider, sideApp, revoked])
      await expect(download(who, { branch: 'shared' }, []), who.email).rejects.toMatchObject({ code: 'forbidden' });
  });

  it('pages exchange records by whole merge groups on a chain mixing upgrade-era merges and squash merges: every limit downloads each commit once, parents first', async () => {
    // 独立的工作区：根之后三次合并。前两次是升级前形状的双父合并版本（ADMIN-US-275 AC#6 的旧数据），侧枝分别有 3、2 个任务提交；
    // 第三次是现行的压缩合并，单父、不带侧枝。分组是 [根]、[a1 a2 a3 mA]、[b1 b2 mB]、[mC]：旧合并版本与它的侧枝不拆开，
    // 压缩合并版本自成一组，c 分支上的版本不下发
    const chain = { teamId: randomUUID(), appId: 'assets' };
    await repository.initialize({ ...chain, name: 'Chain', bootstrapKey: randomUUID(), admin, schema: assetSchema });
    await op(admin, { type: 'policy', stages: [], expectedVersion: 1 }, chain);
    const start = (
      await pool.query<{ id: string }>(
        "SELECT id FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND kind = 'baseline'",
        [chain.teamId, chain.appId]
      )
    ).rows[0].id;
    const groups: string[][] = [[start]];
    let head = start;
    let records: Records = {};
    for (const [task, size] of [
      ['a', 3],
      ['b', 2],
      ['c', 1]
    ] as const) {
      const before = records;
      await op(admin, { type: 'task', id: task, name: task, expectedHead: head }, chain);
      const group: string[] = [];
      let parent = head;
      for (let index = 1; index <= size; index++) {
        const after: Records = {
          ...records,
          [`${task}${index}`]: { entity: 'AssetCategory', fields: { name: `${task} ${index}` } }
        };
        const next = taskCommit({
          id: `${task}${index}`,
          parent,
          authorId: admin.id,
          message: `${task}${index}`,
          changes: diffAssets(records, after)
        });
        await op(admin, { type: 'upload', register: null, taskId: task, expectedHead: parent, commits: [next] }, chain);
        records = after;
        parent = next.commitId;
        group.push(next.commitId);
      }
      await op(admin, { type: 'pr', id: task, taskId: task, title: task, description: '', target: 'shared' }, chain);
      await op(admin, { type: 'pr_state', prId: task, status: 'review', expectedRevision: 0 }, chain);
      const candidate = await op(admin, { type: 'candidate', prId: task, expectedRevision: 1, resolutions: [] }, chain);
      const legacy = task !== 'c';
      const merge = { type: 'merge', prId: task, candidateId: candidate['candidateId'], expectedSource: parent };
      head =
        legacy ?
          await legacyMerge(chain, {
            head,
            source: parent,
            candidateId: String(candidate['candidateId']),
            title: task,
            before,
            after: records
          })
        : String((await op(admin, { ...merge, expectedTarget: head }, chain))['head']);
      groups.push(legacy ? [...group, head] : [head]);
    }
    // 压缩合并版本单父，c 分支上的版本不在主干的祖先链里
    expect(
      (
        await pool.query<{ parent_ids: string[] }>(
          'SELECT parent_ids FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND id = $3',
          [chain.teamId, chain.appId, head]
        )
      ).rows[0].parent_ids
    ).toEqual([groups[2].at(-1)]);
    const entry = { ...chain, name: 'Chain' };
    const reader = new CollaborationReader(() => pgReadSource(pool, admin.id));
    const everything = groups.flat();
    const whole = await reader.exchange(entry, { branch: 'shared' }, [], 100);
    expect(whole.more).toBe(false);
    expect(whole.commits.map(commit => commit.commitId)).toEqual(everything);
    expect(checkCommitExchangeBatch(whole.commits)).toBeUndefined();
    /** 预期的分页：整组整组地装，累计不超过上限；第一组本身超过上限时这一页就是这一组。 */
    const expectedPages = (limit: number) => {
      const pages: string[][] = [];
      for (const group of groups) {
        const last = pages.at(-1);
        if (last && last.length + group.length <= limit) last.push(...group);
        else pages.push([...group]);
      }
      return pages;
    };
    for (const limit of [1, 2, 3, 4, 5, 6, 7, 9, 10]) {
      const pages: string[][] = [];
      const known: string[] = [];
      for (let more = true; more;) {
        const page = await reader.exchange(entry, { branch: 'shared' }, known, limit);
        expect(checkCommitExchangeBatch(page.commits), `limit ${limit}`).toBeUndefined();
        // 还要下发的版本数（ADMIN-US-239）：含本页、含旧合并版本带进来的侧枝，与之后各页实际下发的版本数之和一致
        expect(page.remaining, `limit ${limit}`).toBe(everything.length - known.length);
        pages.push(page.commits.map(commit => commit.commitId));
        known.push(...pages.at(-1)!);
        more = page.more;
        expect(pages.length, `limit ${limit}`).toBeLessThanOrEqual(groups.length);
      }
      expect(pages, `limit ${limit}`).toEqual(expectedPages(limit));
      expect(known, `limit ${limit}`).toEqual(everything);
    }
  });

  it('lets only readable members receive broadcasts and presence, and only report presence, on their private channel', async () => {
    const channels = [own, otherTeam, otherApp].map(topic);
    // 与 Realtime 的鉴权方式相同：先以服务端身份写入试探行，再以登录用户身份读；写入则直接以登录用户身份试插
    const readable = (who: Identity | 'anon') =>
      as(who, async client => {
        await client.query('RESET ROLE');
        const inserted = await client.query<{ id: string; topic: string; extension: string }>(
          `INSERT INTO realtime.messages(topic, extension, payload, event, private)
           SELECT t, e, '{}'::jsonb, 'probe', true FROM unnest($1::text[]) t, unnest(ARRAY['broadcast', 'presence']) e
           RETURNING id, topic, extension`,
          [channels]
        );
        await client.query(who === 'anon' ? 'SET LOCAL ROLE anon' : 'SET LOCAL ROLE authenticated');
        const seen = await client.query<{ topic: string; extension: string }>(
          'SELECT topic, extension FROM realtime.messages WHERE id = ANY($1::uuid[]) ORDER BY topic, extension',
          [inserted.rows.map(row => row.id)]
        );
        return seen.rows.map(row => `${row.topic}/${row.extension}`);
      });
    const both = (workspace: { teamId: string; appId: string }) => [
      `${topic(workspace)}/broadcast`,
      `${topic(workspace)}/presence`
    ];
    expect(await readable(admin)).toEqual(both(own));
    expect(await readable(reviewer)).toEqual(both(own));
    expect(await readable(outsider)).toEqual(both(otherTeam));
    expect(await readable(sideApp)).toEqual(both(otherApp));
    expect(await readable(revoked)).toEqual([]);
    expect(await readable('anon')).toEqual([]);
    const report = (who: Identity | 'anon', channel: string, extension: string) =>
      attempt(
        who,
        `INSERT INTO realtime.messages(topic, extension, payload, event, private) VALUES ($1, $2, '{}'::jsonb, 'probe', true)`,
        [channel, extension]
      );
    expect(await report(admin, topic(own), 'presence')).toBe('ok');
    expect(await report(reviewer, topic(own), 'presence')).toBe('ok');
    for (const [who, channel, extension] of [
      [admin, topic(own), 'broadcast'],
      [reviewer, topic(own), 'broadcast'],
      [outsider, topic(own), 'presence'],
      [sideApp, topic(own), 'presence'],
      [revoked, topic(own), 'presence'],
      ['anon', topic(own), 'presence'],
      [admin, topic(otherTeam), 'presence']
    ] as const)
      expect(await report(who, channel, extension), `${channel}/${extension}`).toMatch(/row-level security/);
  });
});

describe('ADMIN-US-219 broadcast invalidation in the command transaction', () => {
  /** 某个频道上全部广播的事件名与载荷，按写入顺序。 */
  /** 工作区频道上的广播（按写入顺序）。每一条都必须是私有消息：公开频道不经 RLS 鉴权，任何人都能订阅同名频道。 */
  const messages = async (workspace: { teamId: string; appId: string }) => {
    const { rows } = await pool.query<{ event: string; payload: Record<string, unknown>; private: boolean }>(
      `SELECT event, payload, private FROM realtime.messages
       WHERE topic = $1 AND extension = 'broadcast' AND event <> 'probe' ORDER BY inserted_at, id`,
      [topic(workspace)]
    );
    expect(rows.filter(row => !row.private)).toEqual([]);
    return rows.map(({ event, payload }) => ({ event, payload }));
  };
  const revision = async () =>
    Number(
      (
        await pool.query<{ revision: string }>(
          'SELECT revision FROM public.admin_workspace_versions WHERE team_id = $1 AND app_id = $2',
          [teamId, 'assets']
        )
      ).rows[0].revision
    );
  const allowedKinds = ['members', 'policy', 'schema', 'tasks', 'prs', 'details', 'shared', 'notices', 'audit'];
  /** 失效通知的白名单：Realtime 自动加的消息 ID，加上修订号、类别与标识，别的什么都没有。 */
  const assertSignal = (payload: Record<string, unknown>) => {
    expect(Object.keys(payload).sort()).toEqual(['id', 'kinds', 'noticeUserIds', 'prIds', 'revision']);
    expect(Number.isSafeInteger(payload['revision'])).toBe(true);
    expect((payload['kinds'] as string[]).every(kind => allowedKinds.includes(kind))).toBe(true);
    for (const key of ['prIds', 'noticeUserIds'])
      expect((payload[key] as unknown[]).every(value => typeof value === 'string')).toBe(true);
  };

  it('sends one invalidation per committed command carrying the new revision, the kinds and the ids only', async () => {
    const before = (await messages(own)).length;
    await op(admin, {
      type: 'reply',
      threadId: 'thread',
      body: 'A body that must not travel',
      mentions: [reviewer.id]
    });
    const sent = (await messages(own)).slice(before);
    expect(sent.map(message => message.event)).toEqual(['changed']);
    const [{ payload }] = sent;
    assertSignal(payload);
    expect(payload).toMatchObject({
      revision: await revision(),
      kinds: ['details', 'notices', 'audit'],
      prIds: ['pr-2'],
      noticeUserIds: [reviewer.id]
    });
    expect(JSON.stringify(sent)).not.toContain('A body that must not travel');
    // 其他工作区的频道上没有任何东西
    expect(await messages(otherTeam)).toEqual([]);
  });

  it('marks shared, task and member changes with their kinds', async () => {
    const before = (await messages(own)).length;
    await op(admin, { type: 'task', id: 'task-3', name: 'Third', expectedHead: sharedHead });
    await op(admin, { type: 'subscribe', prId: 'pr-2', subscribed: false });
    await op(admin, { type: 'policy', stages: [], expectedVersion: 2 });
    const sent = (await messages(own)).slice(before).map(message => message.payload);
    sent.forEach(assertSignal);
    // 修改主干保护会通知其他成员（ADMIN-US-243 AC#9），这一条带上 notices；订阅不再写审计（ADMIN-US-259），它的广播没有 audit
    expect(sent.map(payload => payload['kinds'])).toEqual([
      ['tasks', 'audit'],
      ['prs'],
      ['policy', 'notices', 'audit']
    ]);
    const revisions = sent.map(payload => Number(payload['revision']));
    expect(revisions).toEqual([revisions[0], revisions[0] + 1, revisions[0] + 2]);
  });

  it('broadcasts a revocation event in the same transaction that removes the read permission', async () => {
    const member = person('matrix-short-lived');
    await op(admin, {
      type: 'invite',
      id: 'short-lived',
      email: member.email,
      permissions: ['read'],
      tokenHash: 'token-hash-short-lived',
      expiresAt: Date.now() + 3600000,
      expectedVersion: 0
    });
    await op(member, { type: 'accept_invite', id: 'short-lived', tokenHash: 'token-hash-short-lived' });
    const before = (await messages(own)).length;
    await op(admin, { type: 'member', userId: member.id, permissions: [], active: false, expectedGeneration: 1 });
    // 两条消息由同一条语句写入、属于同一个事务（插入时间相同），Realtime 提交后按写入顺序一并广播
    const sent = (await messages(own)).slice(before);
    expect(sent.map(message => message.event).sort()).toEqual(['changed', 'revoked']);
    const changed = sent.find(message => message.event === 'changed')!.payload;
    assertSignal(changed);
    expect(changed).toMatchObject({ revision: await revision(), kinds: ['members', 'audit'] });
    expect(sent.find(message => message.event === 'revoked')!.payload).toEqual({
      id: expect.any(String),
      revision: await revision(),
      userIds: [member.id]
    });
  });

  it('sends nothing for a rejected command, a replayed receipt, or a transaction that rolls back', async () => {
    const before = await messages(own);
    const replay = command({ type: 'subscribe', prId: 'pr-2', subscribed: true });
    await repository.operation(admin, teamId, 'assets', replay);
    const once = await messages(own);
    expect(once).toHaveLength(before.length + 1);
    await repository.operation(admin, teamId, 'assets', replay);
    await expect(op(reviewer, { type: 'policy', stages: [], expectedVersion: 3 })).rejects.toMatchObject({
      code: 'forbidden'
    });
    expect(await messages(own)).toHaveLength(once.length);
    // 写回到一半回滚：版本行与广播一起消失
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      const state = emptyState(teamId, 'assets');
      const after = structuredClone(state);
      after.revision = 1;
      after.audit.push({
        id: randomUUID(),
        actorId: admin.id,
        action: 'probe',
        operationId: 'probe',
        at: 1,
        details: {}
      });
      await new PgWorkspaceWriter(client, teamId, 'assets').save(stateChanges(state, after), noEffects(), Date.now());
      const pending = await pool.query(`SELECT 1 FROM realtime.messages WHERE topic = $1 AND payload ? 'revision'`, [
        topic(own)
      ]);
      expect(pending.rows.length).toBe(once.length);
      await client.query('ROLLBACK');
    } finally {
      client.release();
    }
    expect(await messages(own)).toHaveLength(once.length);
  });
});

describe('ADMIN-US-218 AC#6 / ADMIN-US-219 AC#1: the team page does not grow with collaboration activity', () => {
  const reader = (who: Identity) => new CollaborationReader(() => pgReadSource(pool, who.id));
  const window = { prs: 50, tasks: 50, notices: 50, taskIds: [], prIds: [] };
  const entry = { ...own, name: 'Matrix' };
  /** 团队页的字节数：去掉随命令数增长的计数（修订号、审计总数、未读数）之后序列化。 */
  const bytes = async () => {
    const team = await reader(admin).team(entry, admin.id, window);
    return {
      size: Buffer.byteLength(
        JSON.stringify({ ...team, revision: 0, auditCount: 0, notices: { ...team.notices, unread: 0 } })
      ),
      text: JSON.stringify(team),
      team
    };
  };
  const chatter = async (rounds: number) => {
    for (let index = 0; index < rounds; index++) {
      await op(reviewer, {
        type: 'reply',
        threadId: 'thread',
        body: `Chatter ${index} `.repeat(20),
        mentions: [admin.id]
      });
      if (index % 10 === 0)
        await op(reviewer, {
          type: 'review',
          prId: 'pr-2',
          candidateId: null,
          expectedSource: 'commit-2',
          decision: 'request_changes',
          reason: `Round ${index}`,
          expectedRevision: (
            await pool.query<{ revision: number }>(
              `SELECT coalesce(max(revision), 0)::int AS revision FROM admin_private.reviews
               WHERE team_id = $1 AND app_id = $2 AND pr_id = 'pr-2' AND reviewer_id = $3`,
              [teamId, 'assets', reviewer.id]
            )
          ).rows[0].revision
        });
    }
  };

  it('reads only members, policy, refs, the PR and task windows and the notice window, whatever the discussion holds', async () => {
    await chatter(60);
    const before = await bytes();
    await chatter(120);
    const after = await bytes();
    // 讨论、审核与通知的条数又涨了一大截，团队页的体积不变：通知只读最近一窗，讨论与审核不在团队页里
    expect(after.size).toBe(before.size);
    expect(after.team.notices.notices).toHaveLength(50);
    expect(after.team.notices.earlier).toBe(true);
    expect(after.team.notices.unread).toBeGreaterThanOrEqual(after.team.notices.notices.filter(n => !n.read).length);
    expect(after.text).not.toContain('Chatter');
    expect(after.text).not.toContain('Round');
    expect(after.size).toBeLessThan(50_000);
    // PR 详情才带讨论与审核：打开这个 PR 时读，体积随它自己的讨论增长
    const detail = await reader(admin).prDetail(
      entry,
      after.team.prs.find(pr => pr.id === 'pr-2')!,
      after.team
    );
    expect(detail.threads[0].comments.length).toBeGreaterThan(180);
    expect(detail.reviews.filter(review => review.decision === 'request_changes').length).toBeGreaterThan(15);
  }, 120000);
});

describe('ADMIN-US-258 version history reads: records per version, origin branch, every branch, net difference', () => {
  const reader = (who: Identity) => new CollaborationReader(() => pgReadSource(pool, who.id));
  const entry = { ...own, name: 'Matrix' };

  it('counts the distinct records each version changed for readable members only (read-only members included), nothing across workspaces', async () => {
    // 一个分支版本：同一条记录改了两次、另新增一条，计 2
    await op(admin, { type: 'task', id: 'task-counts', name: 'Counts', expectedHead: sharedHead });
    const twice = taskCommit({
      id: 'commit-counts',
      parent: sharedHead,
      authorId: admin.id,
      message: 'Counts',
      changes: [
        {
          namespace: 'assets',
          entity: 'AssetCategory',
          entityId: 'category',
          operation: 'update',
          patch: { name: 'Desktops' },
          inversePatch: { name: 'Computers' }
        },
        {
          namespace: 'assets',
          entity: 'AssetCategory',
          entityId: 'category',
          operation: 'update',
          patch: { name: 'Workstations' },
          inversePatch: { name: 'Desktops' }
        },
        ...diffAssets({}, { tablets: { entity: 'AssetCategory', fields: { name: 'Tablets' } } })
      ]
    });
    await op(admin, {
      type: 'upload',
      register: null,
      taskId: 'task-counts',
      expectedHead: sharedHead,
      commits: [twice]
    });
    const ids = ['commit-counts', 'commit-1', sharedHead, root, 'missing'];
    const expected = { 'commit-counts': 2, 'commit-1': 1, [sharedHead]: 1 };
    expect(Object.fromEntries(await reader(admin).changeCounts(entry, ids))).toEqual(expected);
    // 只读成员（没有编辑权）照样读得到；被移出的成员、别的团队与别的应用的成员读不到
    expect(Object.fromEntries(await reader(reviewer).changeCounts(entry, ids))).toEqual(expected);
    for (const who of [revoked, outsider, sideApp])
      await expect(reader(who).changeCounts(entry, ids), who.email).rejects.toMatchObject({ code: 'forbidden' });
    // 跨工作区：拿这个工作区的版本标识去问自己的工作区，读到的是空
    expect(await reader(outsider).changeCounts({ ...otherTeam, name: 'Other team' }, ids)).toEqual(new Map());
    // 一次最多数前 100 个标识
    const many = await as(
      admin,
      async client =>
        (
          await client.query<{ value: Record<string, number> }>(
            'SELECT public.admin_commit_change_counts($1, $2, $3) AS value',
            [teamId, 'assets', [...Array.from({ length: 100 }, (_, index) => `filler-${index}`), 'commit-1']]
          )
        ).rows[0].value
    );
    expect(many).toEqual({});
  });

  it('traces a trunk version to its change request and source branch, and lists every branch whoever owns it', async () => {
    const candidate = (
      await pool.query<{ candidate_id: string }>(
        'SELECT candidate_id FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND id = $3',
        [teamId, 'assets', sharedHead]
      )
    ).rows[0].candidate_id;
    for (const who of [admin, reviewer])
      expect(Object.fromEntries(await reader(who).versionOrigins(entry, [candidate]))).toEqual({
        [candidate]: { candidateId: candidate, prId: 'pr', title: 'First', taskId: 'task', branch: 'Task' }
      });
    // 审核者不是这些分支的所有者，照样列出（位置选择器不按所有者过滤）
    const branches = await reader(reviewer).branches(entry, { limit: 50, ids: [] });
    expect(branches.tasks.map(task => task.id)).toEqual(expect.arrayContaining(['task', 'task-2', 'task-counts']));
    expect(branches.tasks.every(task => task.ownerId === admin.id)).toBe(true);
    await expect(reader(revoked).versionOrigins(entry, [candidate])).resolves.toEqual(new Map());
  });

  it('derives the net difference between two versions of a branch from the real version chain, for read-only members too', async () => {
    const base = sharedHead;
    const diff = await reader(reviewer).compare(
      entry,
      { head: sharedHead, root },
      { older: base, newer: 'commit-counts', base }
    );
    expect(diff).toEqual({
      before: { category: { entity: 'AssetCategory', fields: { name: 'Computers' } } },
      after: {
        category: { entity: 'AssetCategory', fields: { name: 'Workstations' } },
        tablets: { entity: 'AssetCategory', fields: { name: 'Tablets' } }
      },
      changed: 2
    });
    await expect(
      reader(outsider).compare(entry, { head: sharedHead, root }, { older: base, newer: 'commit-counts', base })
    ).rejects.toMatchObject({ code: 'forbidden' });
  });
});

describe('ADMIN-US-256 branch succession on the branch projection', () => {
  const reader = (who: Identity) => new CollaborationReader(() => pgReadSource(pool, who.id));
  const entry = { ...own, name: 'Matrix' };
  /** 某个身份经投影读到的、这个工作区里这几条分支的接替三列。 */
  const succession = (who: Identity, workspace: { teamId: string; appId: string }, ids: string[]) =>
    as(
      who,
      async client =>
        (
          await client.query(
            `SELECT id, succeeded_from, origin_base, succeeded_by FROM public.admin_tasks
             WHERE team_id = $1 AND app_id = $2 AND id = ANY($3::text[]) ORDER BY id`,
            [workspace.teamId, workspace.appId, ids]
          )
        ).rows
    );

  it('admin_tasks 的接替列：成员与只读成员可见，被移出成员与其他工作台不可见', async () => {
    await op(admin, { type: 'task', id: 'succession-old', name: 'Succession', expectedHead: sharedHead });
    await op(admin, {
      type: 'succeed',
      id: 'succession-new',
      taskId: 'succession-old',
      expectedHead: sharedHead,
      base: sharedHead,
      commits: []
    });
    // 同一团队的另一个应用里有同名分支也被接替了：「被谁接替」按工作区反查，不会串到这边
    const sideRoot = (
      await pool.query<{ id: string }>(
        "SELECT id FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND kind = 'baseline'",
        [otherApp.teamId, otherApp.appId]
      )
    ).rows[0].id;
    await op(sideApp, { type: 'task', id: 'succession-old', name: 'Side', expectedHead: sideRoot }, otherApp);
    await op(
      sideApp,
      {
        type: 'succeed',
        id: 'side-new',
        taskId: 'succession-old',
        expectedHead: sideRoot,
        base: sideRoot,
        commits: []
      },
      otherApp
    );
    const ids = ['succession-new', 'succession-old', 'task'];
    const expected = [
      { id: 'succession-new', succeeded_from: 'succession-old', origin_base: sharedHead, succeeded_by: null },
      { id: 'succession-old', succeeded_from: null, origin_base: null, succeeded_by: 'succession-new' },
      { id: 'task', succeeded_from: null, origin_base: null, succeeded_by: null }
    ];
    // 管理员与只读成员（审核者没有编辑权）读到同样的三列，分支列表经同一个投影带出
    for (const who of [admin, reviewer]) {
      expect(await succession(who, own, ids), who.email).toEqual(expected);
      const { tasks } = await reader(who).branches(entry, { limit: 50, ids: [] });
      expect(
        tasks.filter(task => task.id.startsWith('succession-')),
        who.email
      ).toEqual([
        expect.objectContaining({
          id: 'succession-old',
          succeededFrom: null,
          originBase: null,
          succeededBy: 'succession-new'
        }),
        expect.objectContaining({
          id: 'succession-new',
          succeededFrom: 'succession-old',
          originBase: sharedHead,
          succeededBy: null
        })
      ]);
    }
    // 被移出的成员、别的团队与别的应用的成员一行都读不到；匿名角色连投影都读不了
    for (const who of [revoked, outsider, sideApp]) expect(await succession(who, own, ids), who.email).toEqual([]);
    expect(await attempt('anon', 'SELECT succeeded_by FROM public.admin_tasks')).toMatch(/permission denied/);
    // 另一个应用的成员只看到自己那边的接替
    expect(await succession(sideApp, otherApp, ['succession-old', 'side-new'])).toEqual([
      { id: 'side-new', succeeded_from: 'succession-old', origin_base: sideRoot, succeeded_by: null },
      { id: 'succession-old', succeeded_from: null, origin_base: null, succeeded_by: 'side-new' }
    ]);
  });
});

describe('ADMIN-US-253 branch management reads: the per-branch overview and the mutable state on the branch projection', () => {
  const reader = (who: Identity) => new CollaborationReader(() => pgReadSource(pool, who.id));
  const entry = { ...own, name: 'Matrix' };
  /** 当前的主干头（直接读私有表）。 */
  const trunk = async () =>
    (
      await pool.query<{ head: string }>(
        "SELECT head FROM admin_private.refs WHERE team_id = $1 AND app_id = $2 AND ref = 'shared'",
        [teamId, 'assets']
      )
    ).rows[0].head;
  /** 版本在作者设备上存成的时间（toISOString() 的写法）。 */
  const createdAt = async (id: string) =>
    (
      await pool.query<{ created_at: Date }>(
        'SELECT created_at FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND id = $3',
        [teamId, 'assets', id]
      )
    ).rows[0].created_at.toISOString();
  /** 从 `head` 沿第一父链走到 `base` 经过的版本数（不含 `base`）：独立于读取函数的数法，用来核对落后数。 */
  async function walk(head: string, base: string) {
    let count = 0;
    for (let at: string | null = head; at !== null && at !== base; count++) {
      const found: pg.QueryResult<{ first_parent: string | null }> = await pool.query(
        'SELECT first_parent FROM admin_private.commits WHERE team_id = $1 AND app_id = $2 AND id = $3',
        [teamId, 'assets', at]
      );
      at = found.rows[0].first_parent;
    }
    return count;
  }
  /** 在 `parent` 之后接 `count` 个版本（每个新增一条记录），每批 100 个上传到分支 `taskId`，返回最后一个版本。 */
  async function chain(taskId: string, parent: string, count: number) {
    const commits: Commit[] = [];
    let content: Records = {};
    for (let index = 0; index < count; index++) {
      const after: Records = {
        ...content,
        [`${taskId}-${index}`]: { entity: 'AssetCategory', fields: { name: `${taskId} ${index}` } }
      };
      commits.push(
        taskCommit({
          id: `${taskId}-${index}`,
          parent: commits.at(-1)?.commitId ?? parent,
          authorId: admin.id,
          message: `${taskId} ${index}`,
          changes: diffAssets(content, after)
        })
      );
      content = after;
    }
    let head = parent;
    for (let offset = 0; offset < commits.length; offset += 100) {
      const batch = commits.slice(offset, offset + 100);
      await op(admin, { type: 'upload', register: null, taskId, expectedHead: head, commits: batch });
      head = batch[batch.length - 1].commitId;
    }
    return head;
  }

  it('分支概览（admin_branch_overview）：成员与只读成员读到领先、落后、最近推送与最近一条变更请求，领先数封顶 101；被移出成员与其他工作台读到 NULL（读取层报 forbidden），别的工作区与不认识的标识不在结果里；一次只看前 50 个标识，读取层按每批 50 个分批', async () => {
    const start = await trunk();
    await op(admin, { type: 'task', id: 'overview-new', name: 'Overview new', expectedHead: start });
    await op(admin, { type: 'task', id: 'overview-long', name: 'Overview long', expectedHead: start });
    const long = await chain('overview-long', start, 102);
    const ids = ['task', 'overview-new', 'overview-long', 'missing'];
    const expected = {
      // 已合并的分支：领先 1（commit-1），落后数是主干从现在的头走回根的版本数，最近一条变更请求是已合并的 pr
      task: {
        ahead: 1,
        behind: await walk(start, root),
        pushedAt: await createdAt('commit-1'),
        request: { id: 'pr', title: 'First', status: 'merged' }
      },
      // 刚建、还没推送：分支头等于起点，领先与落后都是 0，最近推送为 null
      'overview-new': { ahead: 0, behind: 0, pushedAt: null, request: null },
      // 102 个版本：领先数数到 101 为止（界面显示「100+」）
      'overview-long': { ahead: 101, behind: 0, pushedAt: await createdAt(long), request: null }
    };
    for (const who of [admin, reviewer])
      expect(Object.fromEntries(await reader(who).branchOverview(entry, ids)), who.email).toEqual(expected);
    for (const who of [revoked, outsider, sideApp])
      await expect(reader(who).branchOverview(entry, ids), who.email).rejects.toMatchObject({ code: 'forbidden' });
    // 跨工作区：拿这个工作区的分支标识去问自己的工作区（同团队的另一个应用、另一个团队），读到的是空
    expect(await reader(sideApp).branchOverview({ ...otherApp, name: 'Other app' }, ids)).toEqual(new Map());
    expect(await reader(outsider).branchOverview({ ...otherTeam, name: 'Other team' }, ids)).toEqual(new Map());
    // 读取函数一次只看前 50 个标识；读取层把 51 个标识分成两批，第 51 个照样读到
    const fillers = Array.from({ length: 50 }, (_, index) => `filler-${index}`);
    const direct = await as(
      admin,
      async client =>
        (
          await client.query<{ value: Record<string, unknown> }>(
            'SELECT public.admin_branch_overview($1, $2, $3) AS value',
            [teamId, 'assets', [...fillers, 'overview-new']]
          )
        ).rows[0].value
    );
    expect(direct).toEqual({});
    expect(Object.fromEntries(await reader(admin).branchOverview(entry, [...fillers, 'overview-new']))).toEqual({
      'overview-new': expected['overview-new']
    });
  }, 60000);

  it('admin_tasks 的可变状态列：成员与只读成员读到当前名称、归档与删除时间、状态修订号与最后变更，已删除的行照常返回；in_archive 对已归档、名下有已合并变更请求、已被接替的为真；被移出成员与其他工作台不可见', async () => {
    const start = await trunk();
    for (const id of ['state-renamed', 'state-archived', 'state-deleted', 'state-old'])
      await op(admin, { type: 'task', id, name: id, expectedHead: start });
    const owning = (await reader(admin).ownedWork(entry, admin.id)).branches;
    await op(admin, { type: 'rename_task', taskId: 'state-renamed', name: '新名称', expectedRevision: 0 });
    await op(admin, { type: 'archive_task', taskId: 'state-archived', expectedRevision: 0 });
    await op(admin, { type: 'delete_task', taskId: 'state-deleted', expectedRevision: 0 });
    await op(admin, {
      type: 'succeed',
      id: 'state-new',
      taskId: 'state-old',
      expectedHead: start,
      base: start,
      commits: []
    });
    const ids = ['state-archived', 'state-deleted', 'state-new', 'state-old', 'state-renamed', 'task'];
    const rows = (who: Identity, workspace: { teamId: string; appId: string } = own) =>
      as(
        who,
        async client =>
          (
            await client.query(
              `SELECT id, name, archived_at IS NOT NULL AS archived, deleted_at IS NOT NULL AS deleted_time, deleted,
                 in_archive, state_revision, state_changed_at IS NOT NULL AS changed, state_changed_by
               FROM public.admin_tasks WHERE team_id = $1 AND app_id = $2 AND id = ANY($3::text[]) ORDER BY id`,
              [workspace.teamId, workspace.appId, ids]
            )
          ).rows
      );
    const initial = { archived: false, deleted_time: false, deleted: false, state_revision: 0, changed: false };
    const changed = { state_revision: 1, changed: true, state_changed_by: admin.id };
    const expected = [
      { id: 'state-archived', name: 'state-archived', ...initial, archived: true, in_archive: true, ...changed },
      // 已删除的行照常返回（历史与审计按标识读名称），列表查询自己按 deleted 过滤
      {
        id: 'state-deleted',
        name: 'state-deleted',
        ...initial,
        deleted_time: true,
        deleted: true,
        in_archive: false,
        ...changed
      },
      { id: 'state-new', name: 'state-old', ...initial, in_archive: false, state_changed_by: null },
      // 已被接替的进「已归档」分区
      { id: 'state-old', name: 'state-old', ...initial, in_archive: true, state_changed_by: null },
      { id: 'state-renamed', name: '新名称', ...initial, in_archive: false, ...changed },
      // 名下有已合并变更请求的进「已归档」分区
      { id: 'task', name: 'Task', ...initial, in_archive: true, state_changed_by: null }
    ];
    for (const who of [admin, reviewer]) expect(await rows(who), who.email).toEqual(expected);
    for (const who of [revoked, outsider, sideApp]) expect(await rows(who), who.email).toEqual([]);
    expect(await attempt('anon', 'SELECT in_archive FROM public.admin_tasks')).toMatch(/permission denied/);
    // 读取层的分支投影带出同样的状态（毫秒数）；退出时名下进行中的分支不计已归档、已删除与已被接替的
    const { tasks } = await reader(reviewer).branches(entry, { limit: 50, ids: [] });
    expect(tasks.find(task => task.id === 'state-archived')).toMatchObject({
      archivedAt: expect.any(Number),
      deletedAt: null,
      stateRevision: 1,
      stateChangedAt: expect.any(Number),
      stateChangedBy: admin.id
    });
    // 改名的照计；归档、删除各少一条；被接替的不计、接替分支计入，相抵（C09 的数量口径，与服务端退出时相同）
    expect((await reader(admin).ownedWork(entry, admin.id)).branches).toBe(owning - 2);
  }, 60000);
});
