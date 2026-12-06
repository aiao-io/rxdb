import { expect, test } from '@playwright/test';
import { testPointsKey } from '../src/client/test-points.js';
import { fixtures } from './fixtures.js';
import { enterWorkbench } from './support/index.js';

/**
 * 回滚后的冒烟（ADMIN-US-217 AC#8 预演）：回滚脚本把三端与函数切回上一个发布之后，在每个部署出的前端上以团队管理员登录、
 * 进入回滚演练的空间，空间实体页里的主干同时有回滚前、新版本在线期间与回滚之后合并的记录——主干不因回滚丢失，旧版本照常读写。
 * 团队与期望的记录由 `deploy/scripts/rollback-drill.mjs` 经环境变量给出（`ADMIN_E2E_SMOKE_TEAM`、`ADMIN_E2E_SMOKE_EMAIL`、
 * `ADMIN_E2E_SMOKE_EXPECT`，后者以逗号分隔），验证码经夹具服务签出；没有这些变量时跳过。项目 `smoke-<端>`。
 */
const team = process.env['ADMIN_E2E_SMOKE_TEAM'];
const email = process.env['ADMIN_E2E_SMOKE_EMAIL'];
const expected = (process.env['ADMIN_E2E_SMOKE_EXPECT'] ?? '').split(',').filter(Boolean);

test('回滚之后：登录、进入空间，实体页里主干上回滚前后合并的记录都在（ADMIN-US-217 AC#8）', async ({
  page,
  request
}) => {
  test.skip(!team || !email || expected.length === 0, '只在回滚演练里运行');
  const { otp } = (await (await request.get(`${fixtures}/__otp?email=${encodeURIComponent(email!)}`)).json()) as {
    otp: string;
  };
  const logs: string[] = [];
  page.on('console', message => logs.push(`[${message.type()}] ${message.text()}`.slice(0, 400)));
  page.on('pageerror', error => logs.push(`[pageerror] ${error.message}`));
  await page.context().addInitScript(key => {
    if (!Reflect.get(globalThis, key)) Reflect.set(globalThis, key, {});
  }, testPointsKey);
  const where = () =>
    page.evaluate(async key => {
      const points = Reflect.get(globalThis, key) as { expected?: () => Promise<unknown> };
      return JSON.stringify(points.expected ? await points.expected() : 'no-hook');
    }, testPointsKey);
  test.info().annotations.push({ type: 'diag', description: 'start' });
  await page.goto(`/login?redirect=${encodeURIComponent('/')}`);
  await page.getByLabel('邮箱', { exact: true }).fill(email!);
  await page.getByLabel('验证码', { exact: true }).fill(otp);
  await page.getByRole('button', { name: '登录', exact: true }).click();
  await expect(page.getByTestId('account-menu')).toBeVisible();
  // 进入工作台（ADMIN-US-237，D-25：一个部署一个工作台，登录后直接进入）：此设备首次进入时载入主干，之后在实体页里读主干上的记录
  await enterWorkbench(page);
  await page.getByTestId('space-entity-nav-link').first().click();
  await expect(page.getByTestId('space-entities')).toBeVisible({ timeout: 30_000 });
  // 首次进入时主干的记录是载入完成之后才灌进列表的：列表先以空数组出现，逐个实体读一遍，读不全就整轮重读
  const links = page.getByTestId('space-entity-nav-link');
  const read = async () => {
    const seen: string[] = [];
    for (let index = 0; index < (await links.count()); index++) {
      await links.nth(index).click();
      const canvas = page.getByTestId('space-entities').locator('canvas').first();
      await expect(canvas).toBeVisible();
      await page.waitForTimeout(1000);
      seen.push(
        await canvas.evaluate(node =>
          JSON.stringify((node as HTMLCanvasElement & { __vtable__?: { records?: unknown[] } }).__vtable__?.records ?? null)
        )
      );
    }
    return seen.join(' | ');
  };
  console.info('DIAG where-after-enter', await where());
  console.info('DIAG read-1', await read());
  console.info('DIAG where-after-read', await where());
  await page.reload();
  await enterWorkbench(page);
  await page.getByTestId('space-entity-nav-link').first().click();
  await page.waitForTimeout(3000);
  console.info('DIAG where-after-reload', await where());
  console.info('DIAG read-after-reload', await read());
  console.info('DIAG logs\n' + logs.join('\n'));
  await expect(async () => {
    const seen: string[] = [];
    for (let index = 0; index < (await links.count()); index++) {
      await links.nth(index).click();
      const canvas = page.getByTestId('space-entities').locator('canvas').first();
      await expect(canvas).toBeVisible();
      await expect
        .poll(() =>
          canvas.evaluate(
            node => !!(node as HTMLCanvasElement & { __vtable__?: { records?: unknown[] } }).__vtable__?.records
          )
        )
        .toBe(true);
      seen.push(
        await canvas.evaluate(node =>
          JSON.stringify((node as HTMLCanvasElement & { __vtable__: { records: unknown[] } }).__vtable__.records)
        )
      );
    }
    for (const text of expected) expect(seen.join('\n')).toContain(text);
  }).toPass({ timeout: 90_000 });
});
