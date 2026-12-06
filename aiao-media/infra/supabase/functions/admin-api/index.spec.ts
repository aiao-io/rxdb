import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAdminApiExecutor } from './index.ts';

const env = {
  SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_ANON_KEY: 'anon-key',
  SUPABASE_SERVICE_ROLE_KEY: 'service-role-key'
};
const operationId = '10000000-0000-4000-8000-000000000001';
const userId = '20000000-0000-4000-8000-000000000001';

function response(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
}

function requestBody(call: ReturnType<typeof vi.fn>): Record<string, unknown> {
  const init = call.mock.calls.at(-1)?.[1] as RequestInit | undefined;
  return JSON.parse(String(init?.body)) as Record<string, unknown>;
}

afterEach(() => vi.restoreAllMocks());

describe('admin-api privileged executor', () => {
  it('按登录管理员和提交查询回滚回执，支持工作树的 UUIDv7', async () => {
    const commitId = '10000000-0000-7000-8000-000000000002';
    const fetchMock = vi.fn(async () => response([{ target_id: commitId }]));
    vi.stubGlobal('fetch', fetchMock);
    const query = (commitIds: string[]) =>
      createAdminApiExecutor(env)({
        actorId: userId,
        requestId: operationId,
        path: 'audit/config-rollbacks',
        method: 'POST',
        payload: { commitIds }
      });
    await expect(query([])).rejects.toMatchObject({ status: 400 });
    await expect(query(Array(101).fill(commitId))).rejects.toMatchObject({ status: 400 });
    await expect(query(['invalid'])).rejects.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(query([commitId])).resolves.toEqual([commitId]);
    expect(fetchMock).toHaveBeenCalledWith(
      `${env.SUPABASE_URL}/rest/v1/media_admin_audit?select=target_id&actor_id=eq.${userId}&action=eq.config-commit-rollback&target_id=in.(${commitId})`,
      expect.anything()
    );
  });

  it('routes content save through the privileged RPC with an operation id', async () => {
    const fetchMock = vi.fn(async () => response({ id: 'template-one', revision: 2 }));
    vi.stubGlobal('fetch', fetchMock);
    const execute = createAdminApiExecutor(env);
    const result = await execute({
      actorId: userId,
      path: 'content/template/template-one',
      method: 'PUT',
      requestId: operationId,
      payload: {
        revision: 1,
        requestId: operationId,
        payload: { id: 'template-one', title: '模板' }
      }
    });
    expect(result).toEqual({ content: { id: 'template-one', revision: 2 }, state: 'draft' });
    expect(fetchMock).toHaveBeenCalledOnce();
    expect(requestBody(fetchMock)).toMatchObject({
      p_actor: userId,
      p_kind: 'template',
      p_key: 'template-one',
      p_action: 'save',
      p_revision: 1,
      p_request_id: operationId
    });
  });

  it('checks the draft revision before publishing content', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(response([{ payload: { id: 'template-one' }, revision: 4 }]))
      .mockResolvedValueOnce(response({ id: 'template-one', revision: 5 }));
    vi.stubGlobal('fetch', fetchMock);
    const result = await createAdminApiExecutor(env)({
      actorId: userId,
      path: 'content/template/template-one/publish',
      method: 'POST',
      requestId: operationId,
      payload: { revision: 4, requestId: operationId }
    });
    expect(result).toEqual({ content: { id: 'template-one', revision: 5 }, state: 'active' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(requestBody(fetchMock)).toMatchObject({ p_action: 'publish', p_payload: null });
  });

  it('keeps task and usage reports on the privileged read path', async () => {
    const fetchMock = vi.fn(async () => response([]));
    vi.stubGlobal('fetch', fetchMock);
    const execute = createAdminApiExecutor(env);
    const tasks = await execute({
      actorId: userId,
      path: 'tasks?status=completed&page=2',
      method: 'GET',
      requestId: operationId
    });
    const usage = await execute({
      actorId: userId,
      path: 'usage?status=completed',
      method: 'GET',
      requestId: operationId
    });
    expect(tasks).toEqual({ reports: [], limit: 100 });
    expect(usage).toMatchObject({ sources: {}, partial: false, receivedRecords: 0 });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(
      fetchMock.mock.calls.every(([url]) => String(url).startsWith(`${env.SUPABASE_URL}/rest/v1/media_task_reports`))
    ).toBe(true);
  });

  it.each([10000, 10001])('兼容用量入口按实际总数 %i 判断截断并保留费用', async count => {
    const payload = { source: 'verified', requestCount: 1, providerUnits: 2, verifiedCost: 3, currency: 'CNY' };
    vi.stubGlobal('fetch', async (url: string) => {
      const query = new URL(url).searchParams;
      return response(
        Array(Math.min(Number(query.get('limit')), count - Number(query.get('offset')))).fill({ payload })
      );
    });
    const result = await createAdminApiExecutor(env)({
      actorId: userId,
      path: 'usage',
      method: 'GET',
      requestId: operationId
    });
    expect(result).toMatchObject({
      receivedRecords: 10000,
      partial: count > 10000,
      sources: { verified: { verifiedCost: 30000 } }
    });
  });

  it('rejects invalid credit mutations before calling Supabase', async () => {
    const fetchMock = vi.fn(async () => response({}));
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      createAdminApiExecutor(env)({
        actorId: userId,
        path: `users/${userId}/credits`,
        method: 'POST',
        requestId: operationId,
        payload: { delta: 1, reason: '补发', requestId: 'bad-request-id' }
      })
    ).rejects.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('积分账本游标回归', () => {
  it('更早流水使用稳定的 id 上界并仍返回最新余额', async () => {
    const fetchMock = vi.fn(async (url: string) =>
      response(url.includes('media_credit_accounts') ? [{ balance: 30, reserved: 5 }] : [{ id: 80 }])
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await createAdminApiExecutor(env)({
      actorId: userId,
      path: `users/${userId}/credits?before=81`,
      method: 'GET',
      requestId: operationId
    });
    expect(result).toEqual({ account: { balance: 30, reserved: 5, available: 25 }, entries: [{ id: 80 }] });
    const ledger = new URL(fetchMock.mock.calls.find(([url]) => url.includes('media_credit_ledger'))![0]);
    expect(ledger.searchParams.get('id')).toBe('lt.81');
    expect(ledger.searchParams.get('order')).toBe('id.desc');
    expect(ledger.searchParams.get('limit')).toBe('50');
  });

  it.each(['0', '-1', '1.5', '1e3', 'bad', '9007199254740992'])('拒绝非法流水游标 %s', async before => {
    const fetchMock = vi.fn(async () => response([]));
    vi.stubGlobal('fetch', fetchMock);
    await expect(
      createAdminApiExecutor(env)({
        actorId: userId,
        path: `users/${userId}/credits?before=${before}`,
        method: 'GET',
        requestId: operationId
      })
    ).rejects.toMatchObject({ status: 400 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('当前管理员 Auth 身份白名单', () => {
  it('只读取当前操作者身份，不回传认证与权限 metadata', async () => {
    const fetchMock = vi.fn(async () =>
      response({
        id: userId,
        email: 'admin@example.test',
        created_at: '2026-01-01T00:00:00Z',
        last_sign_in_at: null,
        encrypted_password: 'sensitive-sentinel',
        user_metadata: { role: 'admin' },
        app_metadata: { secret: 'hidden' }
      })
    );
    vi.stubGlobal('fetch', fetchMock);
    const result = await createAdminApiExecutor(env)({
      actorId: userId,
      path: 'account?userId=other',
      method: 'GET',
      requestId: operationId
    });
    expect(result).toEqual({
      userId,
      email: 'admin@example.test',
      createdAt: '2026-01-01T00:00:00Z',
      lastSignInAt: null
    });
    expect(fetchMock.mock.calls[0][0]).toBe(`${env.SUPABASE_URL}/auth/v1/admin/users/${userId}`);
  });
});
