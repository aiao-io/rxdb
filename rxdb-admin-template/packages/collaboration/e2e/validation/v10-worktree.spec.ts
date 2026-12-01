import { expect, test, type Page } from '@playwright/test';
import { fixtures, roleFixture } from '../fixtures.js';
import { saveEvidence } from './evidence.js';
import type { ValidationApi } from './page/main.js';

declare const validation: ValidationApi;

/**
 * 2026-12-01 结论：第三项通过（检出位里导出的版本被服务端接受）；第二项不通过——两个页面同时操作时，sqlite-wasm 主线程 +
 * IndexedDB 的两个连接争同一个库文件的写锁，主检出位 20 轮里 10 轮、可写检出位 20 轮里 17 轮以 `database is locked` 失败（成功的写入
 * 都留在各自的分支上，互不改动）。用例按已登记的失败标注，平台补上跨连接的写入等待或串行化后会以意外通过报红。
 *
 * V10（ADMIN-US-226 AC#10）的第二、三项：同一浏览器上下文的两个页面，一个挂主检出位、一个挂新开的可写检出位，各自写入、存版本、
 * 切分支，主检出位同时拉取，互不改动对方的数据与所在分支；在可写检出位里导出的版本以真实会话上传，被服务端接受。
 * 第一项（根 epic-006 的准入评审）是治理评审，结论另记在验证记录里。数据写进 `v10-worktree.json`。
 */
test('V10：主检出位与可写检出位两个页面互不改动对方，检出位里导出的版本被服务端接受（ADMIN-US-226 AC#10 第二、三项）', async ({
  context,
  request
}) => {
  test.fail(true, 'V10 第二项不通过（2026-12-01）：两个连接同时写同一个库报 database is locked，见验证记录');
  test.setTimeout(600_000);
  const fixture = await roleFixture(request);
  const space = fixture.spaces.review;
  const admin = fixture.accounts.admin;
  const open = async (otp: string): Promise<Page> => {
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForFunction(() => 'validation' in globalThis);
    await page.evaluate(options => validation.v10Open(options), {
      teamId: space.teamId,
      appId: space.appId,
      userId: admin.id,
      email: admin.email,
      otp,
      supabaseUrl: fixture.supabaseUrl,
      supabaseKey: fixture.supabaseKey
    });
    return page;
  };
  const main = await open(admin.otp);
  await main.evaluate(() => validation.v10Setup());
  const fresh = (await (await request.get(`${fixtures}/__otp?email=${encodeURIComponent(admin.email)}`)).json()) as {
    otp: string;
  };
  const worktree = await open(fresh.otp);
  const mounted = await worktree.evaluate(() => validation.v10Mount());
  const [mainResult, worktreeResult] =
    'error' in mounted ?
      [null, null]
    : await Promise.all([
        main.evaluate(() => validation.v10MainLoop({ rounds: 20 })),
        worktree.evaluate(() => validation.v10WorktreeLoop({ rounds: 20 }))
      ]);
  // 两边的循环都结束之后再逐条分支核对（核对本身不与对方争库）
  const mainSeen =
    mainResult ? await main.evaluate(() => validation.v10Seen({ branches: ['a1', 'a2'], back: 'a1' })) : null;
  const worktreeSeen =
    worktreeResult ? await worktree.evaluate(() => validation.v10Seen({ branches: ['wt', 'wt2'], back: 'wt' })) : null;
  const upload =
    'error' in mounted ? null : (
      await worktree.evaluate(options => validation.v10Upload(options), { teamId: space.teamId, appId: space.appId })
    );
  await saveEvidence('v10-worktree', {
    mounted,
    main: { ...mainResult, ...mainSeen },
    worktree: { ...worktreeResult, ...worktreeSeen },
    upload
  });
  await worktree.evaluate(() => validation.v10Close());
  await main.evaluate(() => validation.v10Close());
  expect('error' in mounted ? mounted.error : '').toBe('');
  for (const branch of ['a1', 'a2'] as const)
    expect(mainSeen!.seen[branch], branch).toEqual([...mainResult!.expected[branch]].sort());
  for (const branch of ['wt', 'wt2'] as const)
    expect(worktreeSeen!.seen[branch], branch).toEqual([...worktreeResult!.expected[branch]].sort());
  expect(mainResult!.errors, 'main checkout errors while the worktree tab writes').toEqual([]);
  expect(worktreeResult!.errors, 'worktree errors while the main checkout writes and pulls').toEqual([]);
  expect(upload!.upload, JSON.stringify(upload)).toBe(200);
});
