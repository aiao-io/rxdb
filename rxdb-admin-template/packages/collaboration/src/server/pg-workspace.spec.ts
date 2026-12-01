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
