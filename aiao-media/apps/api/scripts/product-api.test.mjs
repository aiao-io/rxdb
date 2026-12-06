import { createRelayTaskToken } from '@aiao-media/api-contracts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleAdmin } from '../src/admin-api.ts';
import { RelayTask } from '../src/relay-task.ts';
import { durableObjectNamespace, r2Bucket } from './cloudflare-stand-ins.mjs';
import { fixtureModel, platformFixture } from './fixtures/platform-fixture.ts';

const userId = '00000000-0000-4000-8000-000000000001';
const env = {
  MEDIA_SUPABASE_URL: 'http://127.0.0.1:54321',
  MEDIA_SUPABASE_ANON_KEY: 'fixture-public',
  MEDIA_SUPABASE_SERVICE_ROLE_KEY: 'fixture-server-private',
  ALLOWED_PROVIDER_BASE_URLS: '["https://provider.example.test/v1"]'
};
const request = (path, init = {}) =>
  new Request(`https://app.example.test/api/admin/${path}`, {
    ...init,
    headers: {
      authorization: 'Bearer fixture-user',
      origin: 'https://app.example.test',
      'content-type': 'application/json',
      ...init.headers
    }
  });
test('管理员 API 在服务端确认用户和实时角色前不调用管理接口', async () => {
  const previous = globalThis.fetch,
    called = [];
  globalThis.fetch = async input => {
    const path = new URL(input).pathname;
    called.push(path);
    if (path === '/auth/v1/user') return Response.json({ id: userId, user_metadata: { role: 'admin' } });
    if (path === '/rest/v1/rpc/media_admin_authorized') return Response.json(false);
    throw new Error('Privileged endpoint must not be called');
  };
  try {
    assert.equal((await handleAdmin(request('users'), env)).status, 403);
    assert.deepEqual(called, ['/auth/v1/user', '/rest/v1/rpc/media_admin_authorized']);
  } finally {
    globalThis.fetch = previous;
  }
});
test('旧管理路径返回明确弃用标记，继续保留迁移兼容', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async input => {
    const path = new URL(input).pathname;
    if (path === '/auth/v1/user') return Response.json({ id: userId });
    if (path === '/rest/v1/rpc/media_admin_authorized') return Response.json(false);
    throw new Error('No privileged call expected');
  };
  try {
    const response = await handleAdmin(request('session'), env);
    assert.equal(response.status, 403);
    assert.equal(response.headers.get('deprecation'), 'true');
    assert.equal(response.headers.get('x-aiao-admin-route'), 'deprecated-use-supabase-auth-and-admin-api');
    assert.match(response.headers.get('link') ?? '', /functions\/v1\/admin-api/);
  } finally {
    globalThis.fetch = previous;
  }
});
test('用户列表只返回白名单字段，不返回凭据和任意 metadata', async () => {
  const previous = globalThis.fetch;
  globalThis.fetch = async input => {
    const path = new URL(input).pathname;
    if (path === '/auth/v1/user') return Response.json({ id: userId });
    if (path === '/rest/v1/rpc/media_admin_authorized') return Response.json(true);
    if (path === '/auth/v1/admin/users')
      return Response.json({
        users: [
          {
            id: userId,
            email: 'fixture@example.test',
            encrypted_password: 'private',
            user_metadata: { token: 'private' }
          }
        ],
        total: 1
      });
    if (path === '/rest/v1/media_accounts') return Response.json([]);
    throw new Error('Unexpected request');
  };
  try {
    const response = await handleAdmin(request('users'), env);
    assert.equal(response.status, 200);
    const data = await response.json();
    assert.equal(data.users[0].id, userId);
    assert.ok(!JSON.stringify(data).includes('private'));
    assert.equal(response.headers.get('cache-control'), 'no-store');
  } finally {
    globalThis.fetch = previous;
  }
});
test('角色撤销后下一次调用立即被拒绝，错误不显示服务端响应', async () => {
  const previous = globalThis.fetch;
  let enabled = true;
  globalThis.fetch = async input => {
    const path = new URL(input).pathname;
    if (path === '/auth/v1/user') return Response.json({ id: userId });
    if (path === '/rest/v1/rpc/media_admin_authorized') return Response.json(enabled);
    throw new Error('fixture-server-private');
  };
  try {
    assert.equal((await handleAdmin(request('session'), env)).status, 200);
    enabled = false;
    const denied = await handleAdmin(request('session'), env);
    assert.equal(denied.status, 403);
    assert.ok(!(await denied.text()).includes('fixture-server-private'));
  } finally {
    globalThis.fetch = previous;
  }
});
test('跨 origin 管理写入被拒绝', async () => {
  const response = await handleAdmin(
    request(`users/${userId}`, { method: 'PATCH', headers: { origin: 'https://other.example.test' }, body: '{}' }),
    env
  );
  assert.equal(response.status, 403);
});

test('已发布运行策略限制平台模型启停、型号和画幅，策略不可读时拒绝接单', async () => {
  const { default: worker } = await import('../src/local-first-worker.ts');
  const previous = globalThis.fetch;
  const fixture = platformFixture();
  const target = 'https://provider.example.test/v1';
  let enabled = false,
    available = true,
    providerCalls = 0;
  globalThis.fetch = async (input, init) => {
    const url = new URL(input);
    if (url.pathname === '/rest/v1/media_public_content') {
      if (!available) return Response.json({ code: 'unavailable' }, { status: 503 });
      return Response.json([
        {
          revision: 7,
          payload: {
            version: 1,
            providers: [
              {
                id: userId,
                name: 'Fixture',
                baseUrl: target,
                models: ['private-image-model'],
                sizes: ['1024x1024'],
                direct: false,
                proxy: true,
                enabled
              }
            ]
          }
        }
      ]);
    }
    if (url.origin !== new URL(target).origin) return fixture.backendFetch(input, init);
    providerCalls++;
    return Response.json({ data: [] });
  };
  const environment = { ...fixture.env, RELAY_RESULTS: r2Bucket() };
  environment.RELAY_TASKS = durableObjectNamespace(ctx => new RelayTask(ctx, environment));
  const relay = model =>
    worker.fetch(
      new Request(`https://app.example.test/api/relay/tasks/${crypto.randomUUID()}`, {
        method: 'PUT',
        headers: {
          origin: 'https://app.example.test',
          authorization: 'Bearer fixture-session',
          'content-type': 'application/json',
          'x-relay-task-token': createRelayTaskToken()
        },
        body: JSON.stringify({ model, prompt: 'fixture', n: 1, size: '1024x1024' })
      }),
      environment
    );
  try {
    assert.equal((await relay(fixtureModel.id)).status, 403);
    assert.equal(providerCalls, 0);
    enabled = true;
    const allowed = await relay(fixtureModel.id);
    assert.equal(allowed.status, 202);
    await allowed.text();
    assert.equal(providerCalls, 1);
    assert.equal((await relay('other')).status, 400);
    assert.equal(providerCalls, 1);
    available = false;
    assert.notEqual((await relay(fixtureModel.id)).status, 200);
    assert.equal(providerCalls, 1);
  } finally {
    globalThis.fetch = previous;
  }
});

test('用量汇总保留已知小计和每个指标的未知条数', async () => {
  const { reports } = await import('../src/product-reports.ts');
  const rows = [
    { payload: { source: 'application', requestCount: 1, providerUnits: null, verifiedCost: null, currency: null } },
    { payload: { source: 'application', requestCount: null, providerUnits: null, verifiedCost: null, currency: null } }
  ];
  const result = await reports({ call: async () => rows }, new URL('https://app.example.test/api/admin/usage'), true);
  assert.deepEqual(result.sources.application, {
    records: 2,
    requestCount: 1,
    providerUnits: null,
    verifiedCost: null,
    currencies: {},
    unknown: { requestCount: 1, providerUnits: 2, verifiedCost: 2 }
  });
  assert.equal(result.partial, false);
});

test('旧后台用量达到一万条时核对下一条，保留已汇总的单币种费用', async () => {
  const { reports } = await import('../src/product-reports.ts');
  const payload = { source: 'verified', requestCount: 1, providerUnits: 2, verifiedCost: 3, currency: 'CNY' };
  for (const count of [10000, 10001]) {
    const result = await reports(
      {
        call: async path => {
          const query = new URL(path, 'http://localhost').searchParams;
          return Array(Math.min(Number(query.get('limit')), count - Number(query.get('offset')))).fill({ payload });
        }
      },
      new URL('http://localhost/api/admin/usage'),
      true
    );
    assert.equal(result.partial, count > 10000);
    assert.equal(result.receivedRecords, 10000);
    assert.equal(result.sources.verified.verifiedCost, 30000);
  }
});

test('同一账号的封禁和解禁按顺序执行，不让迟到请求覆盖最终登录状态', async () => {
  const previous = globalThis.fetch;
  let revision = 1;
  let releaseOld;
  let oldPutStarted;
  const oldPut = new Promise(resolve => {
    oldPutStarted = resolve;
  });
  const release = new Promise(resolve => {
    releaseOld = resolve;
  });
  let lastBanDuration = 'none';
  globalThis.fetch = async (input, init = {}) => {
    const url = new URL(input);
    const path = url.pathname;
    if (path === '/auth/v1/user') return Response.json({ id: userId });
    if (path === '/rest/v1/rpc/media_admin_authorized') return Response.json(true);
    if (path === '/rest/v1/rpc/media_admin_set_account') {
      const value = JSON.parse(init.body);
      return Response.json({ disabled: value.p_disabled, revision: ++revision, auth_state: 'pending' });
    }
    if (path === `/auth/v1/admin/users/${userId}`) {
      const value = JSON.parse(init.body);
      if (value.ban_duration === '876000h') {
        oldPutStarted();
        await release;
      }
      lastBanDuration = value.ban_duration;
      return Response.json({});
    }
    if (path === '/rest/v1/rpc/media_admin_auth_applied') return Response.json(true);
    throw new Error(`Unexpected request ${path}`);
  };
  try {
    const first = handleAdmin(
      request(`users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: true, revision: 1, requestId: crypto.randomUUID() })
      }),
      env
    );
    await oldPut;
    const second = handleAdmin(
      request(`users/${userId}`, {
        method: 'PATCH',
        body: JSON.stringify({ disabled: false, revision: 2, requestId: crypto.randomUUID() })
      }),
      env
    );
    await Promise.resolve();
    assert.equal(lastBanDuration, 'none');
    releaseOld();
    assert.equal((await (await first).json()).account.auth_state, 'applied');
    assert.equal((await (await second).json()).account.auth_state, 'applied');
    assert.equal(lastBanDuration, 'none');
  } finally {
    globalThis.fetch = previous;
  }
});
