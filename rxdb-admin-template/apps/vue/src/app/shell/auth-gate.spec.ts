import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { RouteLocationNormalized, RouteLocationRaw } from 'vue-router';
import { requireLogin } from './auth-gate';

const mocks = vi.hoisted(() => ({
  session: { initialize: async (): Promise<void> => undefined, user: null as { id: string } | null },
  database: { config: { identity: undefined as { scope: string; subject: string } | undefined } }
}));
vi.mock('@rxdb-admin-template/collaboration/auth', () => ({ authSession: () => mocks.session }));
vi.mock('../rxdb/setup_rxdb', () => ({ default: () => mocks.database }));

const to = { path: '/dashboard', fullPath: '/dashboard?tab=1' } as RouteLocationNormalized;
/** 门禁的结果：放行或跳转，或一直不结束（页面在重新载入）。 */
const settle = (result: Promise<true | RouteLocationRaw>) =>
  Promise.race([
    result.then(value => ({ kind: 'settled' as const, value })),
    new Promise<{ kind: 'pending' }>(resolve => setTimeout(() => resolve({ kind: 'pending' }), 50))
  ]);

describe('全站登录门禁', () => {
  let reload: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    reload = vi.spyOn(window.location, 'reload').mockImplementation(() => undefined);
    mocks.session.user = { id: 'alice' };
    mocks.database.config.identity = { scope: 'https://project.supabase.co', subject: 'alice' };
  });
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('确认出的账号就是本页工作台库的身份：放行', async () => {
    expect(await settle(requireLogin(to))).toEqual({ kind: 'settled', value: true });
    expect(reload).not.toHaveBeenCalled();
  });

  it('确认出的账号不是本页工作台库的身份（首屏没有记下的身份、或记的是别人）：整页重新载入，不放行（ADMIN-US-222）', async () => {
    mocks.database.config.identity = undefined;
    expect(await settle(requireLogin(to))).toEqual({ kind: 'pending' });
    expect(reload).toHaveBeenCalledTimes(1);
    reload.mockClear();
    mocks.database.config.identity = { scope: 'https://project.supabase.co', subject: 'bob' };
    expect(await settle(requireLogin(to))).toEqual({ kind: 'pending' });
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('没有登录：带着原地址去登录页，不重新载入', async () => {
    mocks.session.user = null;
    expect(await settle(requireLogin(to))).toEqual({
      kind: 'settled',
      value: `/login?redirect=${encodeURIComponent('/dashboard?tab=1')}`
    });
    expect(reload).not.toHaveBeenCalled();
  });
});
