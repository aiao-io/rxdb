import { AiaoRxPartialSyncError, type AiaoRx, type SyncResult } from '@aiao/rx';
import { SupabaseDataError } from '@aiao/rx-adapter-supabase';
import { RemoteBackendMismatchError } from '@aiao/rx-plugin-sync';
import type { SupabaseClient } from '@supabase/supabase-js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { BackendAiaoRxLifecycle } from './backend-rx-lifecycle.ts';
import type { BackendAiaoRxSession } from './backend-rx.ts';
import {
  BackendAiaoRxAuthProvider,
  assertBackendAiaoRxAuth,
  assertBackendWorkspaceId,
  createBackendAiaoRxSyncConfig,
  createBackendSupabaseHeaders
} from './backend-rx.ts';

const token = (role: string) => `header.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.signature`;
const auth = (expiresAt = Date.now() + 60000) => ({ accessToken: token('authenticated'), userId: 'owner', expiresAt });

const emptySync: SyncResult = {
  pullResult: {
    persistedProgress: false,
    historyInvalidated: false,
    pulled: 0,
    applied: 0,
    compacted: 0,
    conflictsDeferred: 0,
    conflictsResolved: 0,
    hasMore: false,
    failures: []
  },
  pushResult: { pushed: 0, rejected: 0, failed: 0, compacted: 0, originalCount: 0, failures: [] }
};

function fakeSession(
  step: () => Promise<void>,
  result = emptySync,
  syncError?: unknown
): {
  session: BackendAiaoRxSession;
  calls: { close: number };
} {
  const calls = { close: 0 };
  const session = {
    db: {
      syncManager: {
        syncBranches: async () => {
          await step();
          return { created: 0, updated: 0, total: 0, skipped: [], skipReasons: {} };
        },
        sync: async () => {
          await step();
          if (syncError !== undefined) throw syncError;
          return result;
        }
      }
    } as unknown as AiaoRx,
    supabase: {} as SupabaseClient,
    assertSyncAccess: async () => undefined,
    close: async () => {
      calls.close++;
    }
  };
  return { session, calls };
}

test('backend AiaoRx rejects service role tokens as sync identities', () => {
  assert.throws(
    () =>
      assertBackendAiaoRxAuth({ accessToken: token('service_role'), userId: 'owner', expiresAt: Date.now() + 60000 }),
    /service role/
  );
  assert.doesNotThrow(() => assertBackendAiaoRxAuth(auth()));
});

test('backend AiaoRx headers carry only the ordinary JWT and publishable key', () => {
  assert.throws(() => createBackendSupabaseHeaders(token('service_role'), 'ordinary-token'), /publishable/);
  assert.deepEqual(createBackendSupabaseHeaders('publishable-key', 'ordinary-token'), {
    apikey: 'publishable-key',
    authorization: 'Bearer ordinary-token'
  });
});

test('backend workspace sync uses a fixed entity filter and never changes the ordinary JWT boundary', () => {
  const entity = class MediaRecord {};
  const workspaceId = '10000000-0000-4000-8000-000000000001';
  const config = createBackendAiaoRxSyncConfig({ entities: [entity], workspaceId });
  assert.equal(config.sync.type, 'full');
  assert.equal(config.syncOverrides?.length, 1);
  const filtered = config.syncOverrides?.[0]?.sync;
  assert.equal(filtered?.type, 'filter');
  if (filtered?.type !== 'filter') throw new Error('expected filter sync');
  assert.deepEqual(filtered.remote.filter(), {
    combinator: 'and',
    rules: [{ field: 'workspaceId', operator: '=', value: workspaceId }]
  });
  assert.equal(
    createBackendSupabaseHeaders('publishable-key', 'ordinary-token').authorization,
    'Bearer ordinary-token'
  );
});

test('backend workspace IDs reject values that cannot be used as an RLS filter', () => {
  assert.equal(
    assertBackendWorkspaceId(' 10000000-0000-4000-8000-000000000001 '),
    '10000000-0000-4000-8000-000000000001'
  );
  assert.throws(() => assertBackendWorkspaceId('other-workspace'), /workspaceId must be a UUID/);
});

test('backend AiaoRx rejects expired or incomplete identities before opening a database', () => {
  assert.throws(
    () => assertBackendAiaoRxAuth({ accessToken: '', userId: 'owner', expiresAt: Date.now() + 60000 }),
    /access token/
  );
  assert.throws(
    () => assertBackendAiaoRxAuth({ accessToken: token('authenticated'), userId: '', expiresAt: Date.now() + 60000 }),
    /user ID/
  );
  assert.throws(
    () => assertBackendAiaoRxAuth({ accessToken: token('authenticated'), userId: 'owner', expiresAt: Date.now() - 1 }),
    /expired/
  );
});

test('backend auth provider refreshes an expired ordinary JWT and still rejects service role', async () => {
  const provider = new BackendAiaoRxAuthProvider(auth(Date.now() - 1), async () => ({
    ...auth(),
    accessToken: token('authenticated-refreshed')
  }));
  assert.equal((await provider.valid()).accessToken, token('authenticated-refreshed'));
  assert.throws(
    () => provider.set({ accessToken: token('service_role'), userId: 'owner', expiresAt: Date.now() + 60000 }),
    /service role/
  );
});

test('backend AiaoRx lifecycle deduplicates sync, supports pause/resume and closes once', async () => {
  let syncCalls = 0;
  const { session, calls } = fakeSession(async () => {
    syncCalls++;
  });
  const states: string[] = [];
  const lifecycle = new BackendAiaoRxLifecycle(session, {
    syncIntervalMs: 1000,
    onStateChange: state => states.push(state)
  });
  try {
    const first = lifecycle.start();
    const second = lifecycle.start();
    const result = await first;
    assert.deepEqual(result.sync, emptySync);
    assert.deepEqual(await second, result);
    assert.equal(syncCalls, 2);
    lifecycle.pause();
    assert.equal(lifecycle.state, 'paused');
    await assert.rejects(() => lifecycle.syncNow(), /paused/);
    await lifecycle.resume();
    assert.equal(lifecycle.state, 'online');
  } finally {
    await lifecycle.close();
  }
  assert.equal(calls.close, 1);
  assert.equal(lifecycle.state, 'closed');
  assert.deepEqual(states, ['starting', 'online', 'paused', 'starting', 'online', 'closed']);
});

test('后台同步期间手动暂停会阻止下一阶段写入，并保留暂停状态', async () => {
  let entered!: () => void;
  const inBranches = new Promise<void>(resolve => {
    entered = resolve;
  });
  let release!: () => void;
  const barrier = new Promise<void>(resolve => {
    release = resolve;
  });
  let calls = 0;
  const { session } = fakeSession(async () => {
    calls++;
    entered();
    await barrier;
  });
  const lifecycle = new BackendAiaoRxLifecycle(session);
  try {
    const running = lifecycle.start();
    await inBranches;
    lifecycle.pause();
    release();
    await assert.rejects(running, /paused/);
    assert.equal(lifecycle.state, 'paused');
    assert.equal(calls, 1);
  } finally {
    await lifecycle.close();
  }
});

test('推送的部分失败可观察，权限错误会暂停，临时网络故障会重试', async () => {
  for (const [error, expectedState] of [
    [new SupabaseDataError('permission denied', { code: '42501' }), 'paused'],
    [new Error('connection lost'), 'retrying']
  ] as const) {
    const result = structuredClone(emptySync);
    result.pushResult.failures.push({ error });
    const { session } = fakeSession(async () => undefined, result);
    const observed: unknown[] = [];
    const lifecycle = new BackendAiaoRxLifecycle(session, { onError: failure => observed.push(failure) });
    try {
      await assert.rejects(lifecycle.start(), error);
      assert.equal(lifecycle.state, expectedState);
      assert.deepEqual(observed, [error]);
    } finally {
      await lifecycle.close();
    }
  }
});

test('部分同步包装的权限或远端身份错误按需要人工干预暂停', async () => {
  for (const cause of [
    new SupabaseDataError('permission denied', { code: '42501' }),
    new RemoteBackendMismatchError('remote-now', ['bound-before'])
  ]) {
    const partial = new AiaoRxPartialSyncError(structuredClone(emptySync), cause);
    const { session } = fakeSession(async () => undefined, emptySync, partial);
    const observed: unknown[] = [];
    const lifecycle = new BackendAiaoRxLifecycle(session, { onError: failure => observed.push(failure) });
    try {
      await assert.rejects(lifecycle.start(), partial);
      assert.equal(lifecycle.state, 'paused');
      assert.deepEqual(observed, [partial]);
    } finally {
      await lifecycle.close();
    }
  }
});
