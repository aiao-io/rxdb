import { describe, expect, it } from 'vitest';
import { emptyState, PgWorkspaceLoader, PgWorkspaceWriter, type Queryable } from './pg-workspace.js';
import { noEffects } from './plan.js';
import { stateChanges } from './state-changes.js';

/**
 * 数据损坏时的防线（真实读写路径见 `repository.integration.spec.ts`）：初始化随工作区写入的行缺失时，命令按带标识的内部错误失败，
 * 不让 null 流进引擎，也不静默空转。这里用按 SQL 片段应答的连接模拟缺行，没有登记的语句按「没有行」应答。
 */
type Answer = { rows: unknown[]; rowCount: number };
function connection(answers: [fragment: string, answer: Answer][]): Queryable {
  const empty: Answer = { rows: [], rowCount: 0 };
  return {
    query: async (sql: string) => answers.find(([fragment]) => sql.includes(fragment))?.[1] ?? empty
  } as unknown as Queryable;
}
const one = (row: unknown = {}): Answer => ({ rows: [row], rowCount: 1 });

describe('命令路径读取治理行', () => {
  const governance = one({ name: 'Team', initial_admin_id: 'admin', schema_version: 1, policy_version: 2 });
  const rest = (overrides: Record<string, unknown>) =>
    one({ stages: [], schema: { schemaVersion: 1, entities: [] }, head: 'c1', root: 'c0', members: [], ...overrides });

  it('治理行指向的审批策略版本缺失时按内部错误失败，不把 null 交给引擎', async () => {
    const loader = new PgWorkspaceLoader(
      connection([
        ['AS stages', rest({ stages: null })],
        ['FROM admin_private.workspaces', governance]
      ]),
      'team',
      'app'
    );
    await expect(loader.governance('none')).rejects.toThrow('The policy 2 of team/app is missing');
  });
});

describe('命令写回的最后两步', () => {
  const before = { ...emptyState('team', 'app'), head: 'c1', revision: 4 };
  const present: [string, Answer][] = [
    ['UPDATE admin_private.refs', one({ revision: 2 })],
    ['UPDATE public.admin_shared', one()],
    ['WITH version AS', one()]
  ];
  const save = (answers: [string, Answer][], after: typeof before) =>
    new PgWorkspaceWriter(connection(answers), 'team', 'app').save(stateChanges(before, after), noEffects(), 0);

  it('行都在时照常写回', async () => {
    await expect(save(present, { ...before, head: 'c2', revision: 5 })).resolves.toBeUndefined();
  });
  it('版本行缺失时按内部错误失败：不能提交了业务行却不前进修订号、也不广播失效通知', async () => {
    const answers = present.filter(([fragment]) => fragment !== 'WITH version AS');
    await expect(save(answers, { ...before, revision: 5 })).rejects.toThrow(
      'The workspace version of team/app is missing'
    );
  });
  it('公开的共享头投影缺失时按内部错误失败，不让浏览器读到的共享头停在旧值', async () => {
    const answers = present.filter(([fragment]) => fragment !== 'UPDATE public.admin_shared');
    await expect(save(answers, { ...before, head: 'c2', revision: 5 })).rejects.toThrow(
      'The shared head projection of team/app is missing'
    );
  });
});

describe('命令路径读写分支的接替关系（ADMIN-US-256）', () => {
  /** 记下每条语句与参数的连接，按 SQL 片段应答。 */
  function recording(answers: [fragment: string, answer: Answer][]) {
    const statements: { sql: string; params: unknown[] }[] = [];
    const client = {
      query: async (sql: string, params: unknown[] = []) => {
        statements.push({ sql, params });
        return answers.find(([fragment]) => sql.includes(fragment))?.[1] ?? { rows: [], rowCount: 0 };
      }
    } as unknown as Queryable;
    return { client, statements };
  }
  const row = {
    id: 't',
    name: '调价',
    owner_id: 'u',
    base: 'b',
    origin_task_id: null,
    succeeded_from: null,
    origin_base: 'o',
    head: 'h'
  };

  it('读分支先按锁读登记行与引用（带接替自与原起点），再另发一条不加锁的查询读被谁接替：等在行锁上的命令看得到锁释放之前刚提交的接替', async () => {
    const { client, statements } = recording([
      ['FOR UPDATE OF r', one(row)],
      ['succeeded_from = ANY', one({ id: 's', succeeded_from: 't' })]
    ]);
    const loader = new PgWorkspaceLoader(client, 'team', 'app');
    await loader.task('t', 'update');
    expect(statements).toHaveLength(2);
    const [locking, successors] = statements;
    expect(locking.sql).toContain('t.succeeded_from, t.origin_base');
    expect(locking.sql).toContain('FOR UPDATE OF r');
    expect(locking.sql).not.toContain('succeeded_by');
    expect(successors.sql).not.toMatch(/FOR (UPDATE|SHARE)/);
    expect(successors.params).toEqual(['team', 'app', ['t']]);
    expect(loader.state.tasks.t).toEqual({
      id: 't',
      name: '调价',
      ownerId: 'u',
      base: 'b',
      head: 'h',
      originTaskId: null,
      succeededFrom: null,
      originBase: 'o',
      succeededBy: 's'
    });
  });

  it('没有接替者时被谁接替为 null；分支不存在时不另发查询', async () => {
    const found = recording([['FOR SHARE OF r', one(row)]]);
    const loader = new PgWorkspaceLoader(found.client, 'team', 'app');
    await loader.task('t', 'share');
    expect(found.statements).toHaveLength(2);
    expect(loader.state.tasks.t.succeededBy).toBeNull();
    const missing = recording([]);
    const empty = new PgWorkspaceLoader(missing.client, 'team', 'app');
    await empty.task('gone', 'update');
    expect(missing.statements).toHaveLength(1);
    expect(empty.state.tasks).toEqual({});
  });

  it('来源链仍是一条递归查询读完（RV-01a239c809df74599b501219fa5b274d），沿另存来源与接替自走（接替分支继承退回修改，默认做法，待产品确认）', async () => {
    const { client, statements } = recording([['WITH RECURSIVE chain', { rows: [row], rowCount: 1 }]]);
    const loader = new PgWorkspaceLoader(client, 'team', 'app');
    expect(await loader.taskLineage('t')).toEqual(['t']);
    expect(statements).toHaveLength(1);
    expect(statements[0].sql).toContain('coalesce(t.origin_task_id, t.succeeded_from)');
    expect(loader.state.tasks.t).toMatchObject({ succeededFrom: null, originBase: 'o' });
  });

  it('写回新分支的登记行时带上接替自与原起点（插入时写定，表仍只追加）', async () => {
    const { client, statements } = recording([]);
    const before = emptyState('team', 'app');
    const after = {
      ...before,
      tasks: {
        next: {
          id: 'next',
          name: '调价',
          ownerId: 'u',
          base: 'm2',
          head: 'm2',
          originTaskId: null,
          succeededFrom: 't',
          originBase: 'b'
        }
      }
    };
    await new PgWorkspaceWriter(client, 'team', 'app').save(stateChanges(before, after), noEffects(), 0);
    const insert = statements.find(statement => statement.sql.includes('INSERT INTO admin_private.tasks'));
    expect(insert?.sql).toContain('succeeded_from text');
    expect(insert?.sql).toContain('origin_base text');
    expect(JSON.parse(String(insert?.params[2]))).toEqual([
      {
        id: 'next',
        name: '调价',
        owner_id: 'u',
        base: 'm2',
        origin_task_id: null,
        succeeded_from: 't',
        origin_base: 'b'
      }
    ]);
    expect(statements.some(statement => /UPDATE admin_private\.tasks/.test(statement.sql))).toBe(false);
  });
});
