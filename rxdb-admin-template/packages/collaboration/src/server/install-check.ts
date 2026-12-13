import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { InstallConnection } from './install.js';

/**
 * 安装集核对（ADMIN-US-281 AC#2、AC#5、AC#6、AC#9），取代原来「public 里 RxDB 的对象只有授权函数」的核对。
 *
 * 把库里的 `public` 与登记的基线（`supabase/install-baseline.json`，由一次干净的安装生成）逐项比对：
 * - 平台对象齐全、没有多出来的表与函数（测试夹具、demo 的 SQL 都会多出对象）；
 * - 授权函数 `rxdb_caller_grants()`、分区函数 `rxdb_caller_buckets()` 与变更历史的编辑判定 `rxdb_caller_can_edit()` 是产品迁移的版本；
 * - 访客、登录账号与专用角色能执行的函数、对每张表与视图的权限与基线一致；
 * - 每张表与视图上的触发器（含产品挂在平台日志表上的 `admin_reject_branch_log`、`admin_guard_pushed_log`）在、生效、调用的函数
 *   与触发时机不变；
 * - 每张表的行级安全开关与策略（含 Realtime 消息表上的频道策略）与基线一致。
 * 有偏差时逐表、逐函数、逐角色指出；空列表才算通过。
 *
 * 基线随安装集变化（新增迁移或平台 SQL 升级）：重新生成见协作包 README（集成用例 `install.integration.spec.ts`
 * 带 `ADMIN_UPDATE_INSTALL_BASELINE=1` 运行），评审时逐行看差异。
 */

/** 核对的角色：访客、登录账号与协作专用角色。 */
export const checkedRoles = Object.freeze(['anon', 'authenticated', 'admin_collaboration']);
/** 产品迁移覆盖的平台函数：核对它们的定义是产品的版本（授权函数、分区函数与变更历史的编辑判定）。 */
export const productOverrides = Object.freeze([
  'rxdb_caller_grants()',
  'rxdb_caller_buckets()',
  'rxdb_caller_can_edit(p_namespace text, p_entity text, p_row jsonb)'
]);

const tablePrivileges = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'TRUNCATE', 'REFERENCES', 'TRIGGER'];
const sequencePrivileges = ['USAGE', 'SELECT', 'UPDATE'];

/** 一个函数：哪些核对角色能执行，是否定义者权限。 */
export interface FunctionEntry {
  executableBy: string[];
  securityDefiner: boolean;
}
/** 一张表、视图或序列：类型、行级安全开关与各核对角色的权限。 */
export interface RelationEntry {
  kind: string;
  rls: boolean;
  privileges: Record<string, string[]>;
}
/** 一个触发器：调用的函数、触发时机（`pg_trigger.tgtype`）与是否生效。 */
export interface TriggerEntry {
  function: string;
  type: number;
  enabled: boolean;
}
/** 一条策略：命令、角色与条件的摘要。 */
export interface PolicyEntry {
  command: string;
  roles: string[];
  using: string | null;
  check: string | null;
}
/** 安装集的快照（基线与实际用同一个形状）。 */
export interface InstallSnapshot {
  functions: Record<string, FunctionEntry>;
  relations: Record<string, RelationEntry>;
  /** `public` 里表与视图上的触发器，键是「表.触发器」。 */
  triggers: Record<string, TriggerEntry>;
  policies: Record<string, PolicyEntry>;
  /** 产品覆盖的三个函数的定义摘要（md5）。 */
  overrides: Record<string, string>;
}
/** 登记的基线：快照加一段说明。 */
export interface InstallBaseline extends InstallSnapshot {
  $comment: string;
}

const sorted = (values: Iterable<string>) => [...values].sort();

/** 读取库里 `public` 的安装集快照（以迁移所有者连接执行，只读目录）。 */
export async function captureInstallSet(connection: InstallConnection): Promise<InstallSnapshot> {
  const roles = (
    await connection.query(
      `SELECT rolname FROM pg_catalog.pg_roles WHERE rolname IN (${checkedRoles.map(role => `'${role}'`).join(', ')})`
    )
  ).rows.map(row => String(row['rolname']));
  const functions: Record<string, FunctionEntry> = {};
  const functionRows = await connection.query(`
    SELECT p.oid, p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' AS signature,
      p.prosecdef AS definer,
      ${roles.map(role => `pg_catalog.has_function_privilege('${role}', p.oid, 'EXECUTE') AS "${role}"`).join(', ')}
    FROM pg_catalog.pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_depend d WHERE d.classid = 'pg_proc'::regclass AND d.objid = p.oid AND d.deptype = 'e')`);
  for (const row of functionRows.rows)
    functions[String(row['signature'])] = {
      executableBy: roles.filter(role => row[role] === true).sort(),
      securityDefiner: row['definer'] === true
    };
  const relations: Record<string, RelationEntry> = {};
  const relationRows = await connection.query(`
    SELECT c.oid, c.relname, c.relkind::text AS kind, c.relrowsecurity AS rls
    FROM pg_catalog.pg_class c
    WHERE c.relnamespace = 'public'::regnamespace AND c.relkind IN ('r', 'v', 'p', 'm', 'S', 'f')
      AND NOT EXISTS (SELECT 1 FROM pg_catalog.pg_depend d WHERE d.classid = 'pg_class'::regclass AND d.objid = c.oid AND d.deptype = 'e')`);
  for (const row of relationRows.rows) {
    const kind = String(row['kind']);
    const names = kind === 'S' ? sequencePrivileges : tablePrivileges;
    const check = kind === 'S' ? 'has_sequence_privilege' : 'has_table_privilege';
    const privileges: Record<string, string[]> = {};
    for (const role of roles) {
      const { rows } = await connection.query(
        `SELECT ${names.map(name => `pg_catalog.${check}('${role}', ${Number(row['oid'])}::oid, '${name}') AS "${name}"`).join(', ')}`
      );
      privileges[role] = names.filter(name => rows[0]?.[name] === true);
    }
    relations[String(row['relname'])] = { kind, rls: row['rls'] === true, privileges };
  }
  const triggers: Record<string, TriggerEntry> = {};
  const triggerRows = await connection.query(`
    SELECT c.relname || '.' || t.tgname AS key, t.tgfoid::regprocedure::text AS function, t.tgtype AS type,
      t.tgenabled <> 'D' AS enabled
    FROM pg_catalog.pg_trigger t JOIN pg_catalog.pg_class c ON c.oid = t.tgrelid
    WHERE c.relnamespace = 'public'::regnamespace AND NOT t.tgisinternal`);
  for (const row of triggerRows.rows)
    triggers[String(row['key'])] = {
      function: String(row['function']),
      type: Number(row['type']),
      enabled: row['enabled'] === true
    };
  const policies: Record<string, PolicyEntry> = {};
  const policyRows = await connection.query(`
    SELECT schemaname || '.' || tablename || ':' || policyname AS key, cmd, roles::text[] AS roles,
      CASE WHEN qual IS NULL THEN NULL ELSE pg_catalog.md5(qual) END AS using,
      CASE WHEN with_check IS NULL THEN NULL ELSE pg_catalog.md5(with_check) END AS "check"
    FROM pg_catalog.pg_policies
    WHERE schemaname = 'public' OR (schemaname = 'realtime' AND tablename = 'messages')`);
  for (const row of policyRows.rows)
    policies[String(row['key'])] = {
      command: String(row['cmd']),
      roles: sorted(row['roles'] as string[]),
      using: (row['using'] as string | null) ?? null,
      check: (row['check'] as string | null) ?? null
    };
  const overrides: Record<string, string> = {};
  const overrideRows = await connection.query(`
    SELECT p.proname || '(' || pg_catalog.pg_get_function_identity_arguments(p.oid) || ')' AS signature,
      pg_catalog.md5(pg_catalog.pg_get_functiondef(p.oid)) AS digest
    FROM pg_catalog.pg_proc p
    WHERE p.pronamespace = 'public'::regnamespace
      AND p.proname IN ('rxdb_caller_grants', 'rxdb_caller_buckets', 'rxdb_caller_can_edit')`);
  for (const row of overrideRows.rows) overrides[String(row['signature'])] = String(row['digest']);
  return {
    functions: sortKeys(functions),
    relations: sortKeys(relations),
    triggers: sortKeys(triggers),
    policies: sortKeys(policies),
    overrides
  };
}

function sortKeys<T>(record: Record<string, T>): Record<string, T> {
  return Object.fromEntries(
    Object.entries(record).sort(([a], [b]) =>
      a < b ? -1
      : a > b ? 1
      : 0
    )
  );
}

const missing = (expected: readonly string[], actual: readonly string[]) =>
  expected.filter(item => !actual.includes(item));

function compareFunctions(baseline: InstallSnapshot, actual: InstallSnapshot, out: string[]): void {
  for (const [signature, expected] of Object.entries(baseline.functions)) {
    const found = actual.functions[signature];
    if (!found) {
      out.push(`missing function ${signature}`);
      continue;
    }
    for (const role of missing(found.executableBy, expected.executableBy))
      out.push(`function ${signature} gained execute for ${role}`);
    for (const role of missing(expected.executableBy, found.executableBy))
      out.push(`function ${signature} lost execute for ${role}`);
    if (found.securityDefiner !== expected.securityDefiner)
      out.push(`function ${signature} is now security ${found.securityDefiner ? 'definer' : 'invoker'}`);
  }
  for (const signature of Object.keys(actual.functions))
    if (!baseline.functions[signature])
      out.push(`extra function ${signature} (not in the install set: test fixtures, demo SQL or made by hand)`);
  for (const signature of productOverrides) {
    const expected = baseline.overrides[signature];
    if (expected !== undefined && actual.overrides[signature] !== expected)
      out.push(
        `${signature} is not the product migration version (platform SQL ran again without the product migrations?)`
      );
  }
}

function compareRelations(baseline: InstallSnapshot, actual: InstallSnapshot, out: string[]): void {
  for (const [name, expected] of Object.entries(baseline.relations)) {
    const found = actual.relations[name];
    if (!found) {
      out.push(`missing table or view ${name}`);
      continue;
    }
    if (expected.rls && !found.rls) out.push(`row level security disabled on ${name}`);
    if (!expected.rls && found.rls) out.push(`row level security enabled on ${name}`);
    for (const role of Object.keys(expected.privileges)) {
      const have = found.privileges[role] ?? [];
      const want = expected.privileges[role] ?? [];
      const extra = missing(have, want);
      const lost = missing(want, have);
      if (extra.length) out.push(`${role} gained ${extra.join(', ')} on ${name}`);
      if (lost.length) out.push(`${role} lost ${lost.join(', ')} on ${name}`);
    }
  }
  for (const name of Object.keys(actual.relations))
    if (!baseline.relations[name])
      out.push(`extra table or view ${name} (not in the install set: test fixtures, demo SQL or made by hand)`);
}

function compareTriggers(baseline: InstallSnapshot, actual: InstallSnapshot, out: string[]): void {
  for (const [key, expected] of Object.entries(baseline.triggers)) {
    const found = actual.triggers[key];
    if (!found) out.push(`missing trigger ${key}`);
    else if (expected.enabled && !found.enabled) out.push(`trigger ${key} is disabled`);
    else if (JSON.stringify(found) !== JSON.stringify(expected)) out.push(`trigger ${key} differs from the baseline`);
  }
  for (const key of Object.keys(actual.triggers))
    if (!baseline.triggers[key])
      out.push(`extra trigger ${key} (not in the install set: test fixtures, demo SQL or made by hand)`);
}

function comparePolicies(baseline: InstallSnapshot, actual: InstallSnapshot, out: string[]): void {
  for (const [key, expected] of Object.entries(baseline.policies)) {
    const found = actual.policies[key];
    if (!found) out.push(`missing policy ${key}`);
    else if (JSON.stringify(found) !== JSON.stringify(expected)) out.push(`policy ${key} differs from the baseline`);
  }
  for (const key of Object.keys(actual.policies)) if (!baseline.policies[key]) out.push(`extra policy ${key}`);
}

/** 比对快照与基线，返回逐条偏差；空数组表示通过。 */
export function compareInstallSet(baseline: InstallSnapshot, actual: InstallSnapshot): string[] {
  const out: string[] = [];
  compareFunctions(baseline, actual, out);
  compareRelations(baseline, actual, out);
  compareTriggers(baseline, actual, out);
  comparePolicies(baseline, actual, out);
  return out;
}

/** 基线文件 `supabase/install-baseline.json`：从本模块所在目录向上逐级查找（源码与编译产物都能找到）。 */
export async function installBaselineFile(
  from: string = path.dirname(fileURLToPath(import.meta.url))
): Promise<string> {
  for (let current = from; ; current = path.dirname(current)) {
    const candidate = path.join(current, 'supabase', 'install-baseline.json');
    try {
      if ((await stat(candidate)).isFile()) return candidate;
    } catch {
      // 继续向上找
    }
    if (path.dirname(current) === current) throw new Error(`Cannot find supabase/install-baseline.json above ${from}`);
  }
}

/** 读取登记的基线。 */
export async function readInstallBaseline(file?: string): Promise<InstallBaseline> {
  return JSON.parse(await readFile(file ?? (await installBaselineFile()), 'utf8')) as InstallBaseline;
}

/** 安装集核对：按登记的基线比对库里的安装集，返回逐条偏差（空数组表示通过）。 */
export async function verifyInstallSet(connection: InstallConnection, baseline?: InstallBaseline): Promise<string[]> {
  return compareInstallSet(baseline ?? (await readInstallBaseline()), await captureInstallSet(connection));
}
