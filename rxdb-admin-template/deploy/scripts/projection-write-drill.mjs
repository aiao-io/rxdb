/**
 * 只读投影的误授权演练（ADMIN-US-279 AC#1～AC#3），Nx 目标 `rxdb-admin-template:projection-write-drill`：
 * 在本地预演栈上以真实账号、经网关的 PostgREST 验证 `public` 里的 `admin_*` 投影在结构上只读，不取决于表权限。
 *
 * 1. 执行产品迁移（与发布流水线第 1 步同一个命令），让拒写触发器在库上；
 * 2. 管理员（预演栈的初始账号）邀请一个只读成员，只读成员以真实验证码会话接受邀请；
 * 3. 以迁移所有者记下 `admin_private` 全部表与五张产品表的行数和内容摘要，再**模拟误授权**：与平台系统表脚本
 *    `docker/sql/01-rxdb-system-tables.sql` 末尾相同的整库 `GRANT ALL`（只发这几条授权，不在 Admin 库上执行平台脚本本身）；
 * 4. AC#1：只读成员经 REST 把自己的成员行改成六项权限、把管理员改成只读 → 两次都是权限错误（42501，原因写明投影只读），
 *    两人的成员行与成员类审计不变，只读成员调用 `rxdb_caller_grants()` 仍只有 read；
 * 5. AC#2：只读成员与访客对每个 `admin_*` 视图各发一次插入、更新、删除 → 插入一律被拒；更新与删除在调用者看得到行时被拒，
 *    看不到的行不会被命中（0 行）；
 * 6. AC#3：对五张产品表各发一次插入、更新、删除 → 插入被行级安全拒绝，更新与删除命中 0 行；
 * 7. 数据摘要前后相同；
 * 8. 不论成败，最后重跑产品迁移收回误授权（部署手册写的恢复办法），并核对 `anon`、`authenticated` 对投影与产品表都没有写权限。
 * 结果写到 `.state/acceptance/projection-write-<时刻>.json`，不含令牌与密钥。
 */
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import pg from 'pg';
import { command, signIn } from './lib/clients.mjs';
import { loadEnv, ownerDatabaseUrl } from './lib/env.mjs';
import { deployedWorkspace, local, ownerEmail, stateRoot } from './lib/paths.mjs';
import { nx } from './lib/process.mjs';

const permissions = ['read', 'edit', 'comment', 'review', 'merge', 'manage'];
const productTables = ['shared_records', 'admin_shared', 'admin_changes', 'admin_audit', 'admin_workspace_versions'];
const scope = `team_id=eq.${encodeURIComponent(deployedWorkspace.teamId)}&app_id=eq.${deployedWorkspace.appId}`;

/** 与平台系统表脚本末尾相同的整库授权。 */
const misgrant = `
  GRANT ALL ON ALL TABLES IN SCHEMA public TO anon;
  GRANT ALL ON ALL TABLES IN SCHEMA public TO authenticated;
  GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon;
  GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO authenticated;`;

/** 经网关的 PostgREST 发一次请求；`token` 为空即访客（只带公开 key）。 */
async function rest(secrets, token, pathname, init = {}) {
  const response = await fetch(`${local.supabaseUrl}/rest/v1/${pathname}`, {
    method: init.method ?? 'GET',
    headers: {
      apikey: secrets.ANON_KEY,
      authorization: `Bearer ${token ?? secrets.ANON_KEY}`,
      'content-type': 'application/json',
      prefer: 'return=representation'
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body)
  });
  const text = await response.text();
  return { status: response.status, body: parsed(text) };
}

/** PostgREST 的响应体：JSON 照常解析，空串为 null，不是 JSON 的（网关的纯文本报错）原样保留。 */
function parsed(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}

/** 被拒：401（访客）或 403（登录用户），SQLSTATE 42501，消息匹配给定的原因。 */
const rejected = (response, reason) =>
  [401, 403].includes(response.status) && response.body?.code === '42501' && reason.test(response.body?.message ?? '');
/** 没有命中任何行：200 且返回空数组。 */
const untouched = response => response.status === 200 && Array.isArray(response.body) && response.body.length === 0;

/** `admin_private` 的全部表与五张产品表：行数与内容摘要（同迁移核对）。 */
async function dataDigest(owner) {
  const { rows: tables } = await owner.query(
    `SELECT n.nspname AS schema, c.relname AS name FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
     WHERE c.relkind IN ('r', 'p') AND (n.nspname = 'admin_private' OR (n.nspname = 'public' AND c.relname = ANY($1)))
     ORDER BY 1, 2`,
    [productTables]
  );
  const digest = {};
  for (const { schema, name } of tables) {
    const { rows } = await owner.query(
      `SELECT count(*)::int AS rows, coalesce(md5(string_agg(t::text, ',' ORDER BY t::text)), '') AS md5 FROM ${schema}.${name} t`
    );
    digest[`${schema}.${name}`] = rows[0];
  }
  return digest;
}

/** `anon`、`authenticated` 对投影与产品表还有的写权限（重跑迁移之后应为空）。 */
async function writeGrants(owner) {
  const { rows } = await owner.query(
    `SELECT c.relname AS relation, g.grantee, p.privilege FROM pg_class c,
       (VALUES ('anon'), ('authenticated')) AS g(grantee), (VALUES ('INSERT'), ('UPDATE'), ('DELETE'), ('TRUNCATE')) AS p(privilege)
     WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'v', 'p')
       AND (c.relname LIKE 'admin\\_%' OR c.relname = 'shared_records') AND has_table_privilege(g.grantee, c.oid, p.privilege)
     ORDER BY 1, 2, 3`
  );
  return rows.map(row => `${row.grantee} ${row.privilege} ${row.relation}`);
}

const membersOf = async (owner, ids) =>
  (
    await owner.query(
      `SELECT user_id, permissions, generation, active FROM admin_private.memberships
       WHERE team_id = $1 AND app_id = $2 AND user_id::text = ANY($3::text[]) ORDER BY user_id`,
      [deployedWorkspace.teamId, deployedWorkspace.appId, ids]
    )
  ).rows;
const memberAudits = async owner =>
  (
    await owner.query(
      "SELECT count(*)::int AS count FROM public.admin_audit WHERE team_id = $1 AND app_id = $2 AND action = 'member'",
      [deployedWorkspace.teamId, deployedWorkspace.appId]
    )
  ).rows[0].count;

/** 管理员经投影看得到的一行，作为插入的样本；产品表去掉 `GENERATED ALWAYS` 的 seq，让插入走到行级安全。 */
async function sample(secrets, adminToken, relation) {
  const response = await rest(secrets, adminToken, `${relation}?${scope}&limit=1`);
  const row = Array.isArray(response.body) && response.body[0] ? { ...response.body[0] } : {};
  if (productTables.includes(relation)) delete row.seq;
  return row;
}

async function main() {
  const secrets = await loadEnv();
  const ownerUrl = ownerDatabaseUrl(secrets);
  const ownerEnv = { ADMIN_OWNER_DATABASE_URL: ownerUrl };
  const owner = new pg.Pool({ connectionString: ownerUrl, max: 2 });
  const result = { kind: 'projection-write', at: new Date().toISOString(), workspace: deployedWorkspace };
  try {
    console.info('执行产品迁移（装上拒写触发器）');
    await nx(['run', 'admin-collaboration:migrate'], ownerEnv);
    const { rows: unguarded } = await owner.query('SELECT name FROM admin_private.unguarded_projections() AS name');
    const views = (
      await owner.query(
        `SELECT relname AS name FROM pg_class
         WHERE relnamespace = 'public'::regnamespace AND relkind = 'v' AND relname LIKE 'admin\\_%' ORDER BY 1`
      )
    ).rows.map(row => row.name);

    console.info('准备只读成员');
    const admin = await signIn(secrets, ownerEmail);
    const readerEmail = `projection-reader-${randomUUID().slice(0, 8)}@example.com`;
    const inviteId = `projection-drill-${randomUUID().slice(0, 8)}`;
    const inviteToken = `${randomUUID()}${randomUUID()}`;
    const invited = await command(admin.token, deployedWorkspace, {
      type: 'invite',
      id: inviteId,
      email: readerEmail,
      permissions: ['read'],
      tokenHash: inviteToken,
      expiresAt: Date.now() + 3600000,
      expectedVersion: 0,
      operationId: randomUUID()
    });
    if (invited.status !== 200) throw new Error(`邀请没有建成：${invited.status} ${JSON.stringify(invited.body)}`);
    const reader = await signIn(secrets, readerEmail);
    const accepted = await command(reader.token, deployedWorkspace, {
      type: 'accept_invite',
      id: inviteId,
      tokenHash: inviteToken,
      operationId: randomUUID()
    });
    if (accepted.status !== 200) throw new Error(`接受邀请失败：${accepted.status} ${JSON.stringify(accepted.body)}`);

    const samples = {};
    for (const relation of [...views, ...productTables])
      samples[relation] = await sample(secrets, admin.token, relation);
    const ids = [admin.userId, reader.userId];
    const membersBefore = await membersOf(owner, ids);
    const auditsBefore = await memberAudits(owner);
    const before = await dataDigest(owner);

    console.info('模拟误授权：public 的全部表与视图整库授给 anon 与 authenticated');
    await owner.query(misgrant);
    try {
      // AC#1：只读成员给自己提权、把管理员降成只读
      const promote = await rest(secrets, reader.token, `admin_members?${scope}&user_id=eq.${reader.userId}`, {
        method: 'PATCH',
        body: { permissions }
      });
      const demote = await rest(secrets, reader.token, `admin_members?${scope}&user_id=eq.${admin.userId}`, {
        method: 'PATCH',
        body: { permissions: ['read'] }
      });
      const grants = await rest(secrets, reader.token, 'rpc/rxdb_caller_grants');
      const readerScope = `team:${deployedWorkspace.teamId}:app:${deployedWorkspace.appId}`;
      result.ac1 = { promote, demote, grants: grants.body };

      // AC#2：每个 admin_* 视图，只读成员与访客各发插入、更新、删除
      const ac2 = {};
      for (const relation of views) {
        const seen = await rest(secrets, reader.token, `${relation}?${scope}&select=team_id`);
        const visible = Array.isArray(seen.body) && seen.body.length > 0;
        for (const [who, token] of [
          ['reader', reader.token],
          ['anon', null]
        ]) {
          const insert = await rest(secrets, token, relation, { method: 'POST', body: samples[relation] });
          const update = await rest(secrets, token, `${relation}?${scope}`, {
            method: 'PATCH',
            body: { team_id: deployedWorkspace.teamId }
          });
          const remove = await rest(secrets, token, `${relation}?${scope}`, { method: 'DELETE' });
          const guarded = response => rejected(response, /admin projections are read-only/);
          const hits = who === 'reader' && visible;
          ac2[`${relation} ${who}`] = {
            visible: who === 'reader' ? visible : false,
            insert: insert.status,
            update: update.status,
            delete: remove.status,
            passed:
              guarded(insert) && (hits ? guarded(update) && guarded(remove) : untouched(update) && untouched(remove)),
            sample: guarded(insert) ? undefined : insert.body
          };
        }
      }
      result.ac2 = ac2;

      // AC#3：五张产品表
      const ac3 = {};
      for (const relation of productTables)
        for (const [who, token] of [
          ['reader', reader.token],
          ['anon', null]
        ]) {
          const insert = await rest(secrets, token, relation, { method: 'POST', body: samples[relation] });
          const update = await rest(secrets, token, `${relation}?${scope}`, {
            method: 'PATCH',
            body: { team_id: deployedWorkspace.teamId }
          });
          const remove = await rest(secrets, token, `${relation}?${scope}`, { method: 'DELETE' });
          ac3[`${relation} ${who}`] = {
            insert: insert.status,
            update: update.status,
            delete: remove.status,
            passed: rejected(insert, /row-level security/) && untouched(update) && untouched(remove),
            detail: rejected(insert, /row-level security/) ? undefined : insert.body
          };
        }
      result.ac3 = ac3;

      const after = await dataDigest(owner);
      const visibleViews = Object.entries(ac2)
        .filter(([key, item]) => key.endsWith(' reader') && item.visible)
        .map(([key]) => key.split(' ')[0]);
      result.visibleToReader = visibleViews;
      result.checks = {
        everyViewGuarded: unguarded.length === 0 && views.length >= 15,
        promoteRejected: rejected(promote, /admin projections are read-only/),
        demoteRejected: rejected(demote, /admin projections are read-only/),
        membersUnchanged: JSON.stringify(await membersOf(owner, ids)) === JSON.stringify(membersBefore),
        memberAuditsUnchanged: (await memberAudits(owner)) === auditsBefore,
        readerStillReadOnly:
          grants.status === 200 &&
          JSON.stringify(grants.body.filter(row => row.scope === readerScope).map(row => row.permissions)) ===
            JSON.stringify([['read']]),
        viewsRejectWrites: Object.values(ac2).every(item => item.passed),
        readerSeesMembers: visibleViews.includes('admin_members'),
        productTablesRejectWrites: Object.values(ac3).every(item => item.passed),
        dataUnchanged: JSON.stringify(after) === JSON.stringify(before)
      };
    } finally {
      console.info('重跑产品迁移，收回误授权');
      await nx(['run', 'admin-collaboration:migrate'], ownerEnv);
      result.remainingWriteGrants = await writeGrants(owner);
      result.checks = { ...result.checks, grantsRevokedByRerun: result.remainingWriteGrants.length === 0 };
    }
  } finally {
    await owner.end();
  }
  await mkdir(path.join(stateRoot, 'acceptance'), { recursive: true });
  const file = path.join(
    stateRoot,
    'acceptance',
    `projection-write-${result.at.replace(/[-:.]/g, '').slice(0, 15)}.json`
  );
  // 验收报告只写入本机私有状态目录，内容用于离线取证；不含令牌与密钥。
  // codeql[js/http-to-file-access]
  await writeFile(file, `${JSON.stringify(result, null, 2)}\n`, { mode: 0o600 });
  for (const [name, passed] of Object.entries(result.checks)) console.info(`${passed ? '✅' : '❌'} ${name}`);
  console.info(`结果：${path.relative(process.cwd(), file)}`);
  if (!Object.values(result.checks).every(Boolean)) process.exitCode = 1;
}

await main();
