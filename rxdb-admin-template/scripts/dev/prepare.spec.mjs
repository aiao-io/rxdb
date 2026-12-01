import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { deployedWorkspace, directPushWorkspace, ownerEmail } from '../../deploy/scripts/lib/paths.mjs';
import { memberAccounts } from './accounts.mjs';
import { clearApprovalStages, developmentSpaces, prepareDevelopment } from './prepare.mjs';

const secrets = {
  ANON_KEY: 'anon',
  SERVICE_ROLE_KEY: 'service',
  ADMIN_SERVICE_PASSWORD: 'pw',
  ADMIN_BOOTSTRAP_KEY: 'key'
};
const owner = { id: 'owner-id', email: ownerEmail, verified: true };

/** 每一步都只记录调用顺序与参数的替身。 */
function steps(overrides = {}) {
  const calls = [];
  const record =
    (name, value) =>
    async (...args) => {
      calls.push([name, ...args]);
      return value;
    };
  return {
    calls,
    steps: {
      assertDocker: record('docker'),
      startStack: record('stack'),
      loadEnv: record('env', secrets),
      readOwner: record('owner', owner),
      migrate: record('migrate', ['0001.sql']),
      setServicePassword: record('servicePassword'),
      waitForProjections: record('projections'),
      initialize: record('initialize'),
      clearStages: record('clearStages', true),
      ensureAuthUsers: record(
        'authUsers',
        new Map(memberAccounts.map(account => [account.email, `${account.key}-id`]))
      ),
      activeMembers: async workspace => {
        calls.push(['members', workspace]);
        return new Set(['owner-id']);
      },
      ensureMemberships: async input => {
        calls.push(['memberships', input]);
        return input.workspace.teamId === deployedWorkspace.teamId ? ['editor@admin-template.local'] : [];
      },
      ...overrides
    }
  };
}

describe('nx dev 的本地栈准备', () => {
  it('依次起栈、迁移、设专用角色口令、等只读投影、初始化团队、准备账号与成员', async () => {
    const { calls, steps: injected } = steps();
    await prepareDevelopment(injected);
    assert.deepEqual(
      calls.map(([name]) => name),
      [
        'docker',
        'stack',
        'env',
        'owner',
        'migrate',
        'servicePassword',
        'projections',
        'initialize',
        'initialize',
        'clearStages',
        'authUsers',
        'members',
        'memberships',
        'members',
        'memberships'
      ]
    );
    assert.deepEqual(calls.find(([name]) => name === 'servicePassword').slice(1), ['pw']);
    assert.deepEqual(calls.find(([name]) => name === 'projections').slice(1), ['anon']);
  });

  it('两个空间都按稳定键初始化，初始管理员取自本地栈；直接推送空间随后清空审批阶段（ADMIN-US-225）', async () => {
    const { calls, steps: injected } = steps();
    await prepareDevelopment(injected);
    assert.deepEqual(developmentSpaces, [deployedWorkspace, directPushWorkspace]);
    assert.notEqual(directPushWorkspace.teamId, deployedWorkspace.teamId);
    assert.deepEqual(
      calls.filter(([name]) => name === 'initialize').map(([, input]) => input),
      developmentSpaces.map(space => ({
        teamId: space.teamId,
        appId: space.appId,
        name: space.name,
        bootstrapKey: secrets.ADMIN_BOOTSTRAP_KEY,
        admin: owner
      }))
    );
    assert.deepEqual(calls.find(([name]) => name === 'clearStages').slice(1), [
      { teamId: directPushWorkspace.teamId, appId: directPushWorkspace.appId },
      owner
    ]);
  });

  it('管理员以外的测试账号先在 Auth 里备好，再按账号 ID 与定义的权限交给成员准备', async () => {
    const { calls, steps: injected } = steps();
    const summary = await prepareDevelopment(injected);
    const [, emails, auth] = calls.find(([name]) => name === 'authUsers');
    assert.deepEqual(
      emails,
      memberAccounts.map(account => account.email)
    );
    assert.equal(auth.serviceKey, secrets.SERVICE_ROLE_KEY);
    const inputs = calls.filter(([name]) => name === 'memberships').map(([, input]) => input);
    assert.deepEqual(
      inputs.map(input => input.workspace),
      developmentSpaces.map(space => ({ teamId: space.teamId, appId: space.appId }))
    );
    assert.deepEqual(
      calls.filter(([name]) => name === 'members').map(([, workspace]) => workspace),
      developmentSpaces.map(space => ({ teamId: space.teamId, appId: space.appId }))
    );
    for (const input of inputs) {
      assert.deepEqual(input.owner, owner);
      assert.deepEqual(input.activeMembers, new Set(['owner-id']));
      assert.deepEqual(
        input.members,
        memberAccounts.map(account => ({
          id: `${account.key}-id`,
          email: account.email,
          permissions: account.permissions
        }))
      );
    }
    assert.deepEqual(summary, {
      migrations: ['0001.sql'],
      added: [{ workspace: deployedWorkspace.name, emails: ['editor@admin-template.local'] }]
    });
  });

  it('任一步失败即停止，后面的步骤不执行', async () => {
    const { calls, steps: injected } = steps({
      migrate: async () => {
        throw new Error('迁移失败');
      }
    });
    await assert.rejects(prepareDevelopment(injected), /迁移失败/);
    assert.deepEqual(
      calls.map(([name]) => name),
      ['docker', 'stack', 'env', 'owner']
    );
  });
});

describe('直接推送空间清空审批阶段', () => {
  const workspace = { teamId: directPushWorkspace.teamId, appId: directPushWorkspace.appId };
  const failure = code => Object.assign(new Error(code), { code });

  it('以管理员发一条只在第一版策略上生效的 policy 命令：stages 为空、expectedVersion 为 1', async () => {
    const sent = [];
    const cleared = await clearApprovalStages({
      operation: async (...args) => void sent.push(args),
      workspace,
      owner
    });
    assert.equal(cleared, true);
    assert.equal(sent.length, 1);
    const [user, teamId, appId, command] = sent[0];
    assert.deepEqual([user, teamId, appId], [owner, workspace.teamId, workspace.appId]);
    assert.equal(command.type, 'policy');
    assert.deepEqual(command.stages, []);
    assert.equal(command.expectedVersion, 1);
    assert.match(command.operationId, /^[0-9a-f-]{36}$/);
  });

  it('策略已被改过（stale）视为已处理，不当作错误，也不覆盖改过的策略', async () => {
    const cleared = await clearApprovalStages({
      operation: async () => {
        throw failure('stale');
      },
      workspace,
      owner
    });
    assert.equal(cleared, false);
  });

  it('其他错误照常报出', async () => {
    await assert.rejects(
      clearApprovalStages({
        operation: async () => {
          throw failure('forbidden');
        },
        workspace,
        owner
      }),
      /forbidden/
    );
  });
});
