/**
 * 夹具服务的地址：由 `playwright.config.ts` 按测试目标设好——本机拓扑是 `browser-server.mjs` 的 8309，
 * 已部署目标（ADMIN-US-217 AC#5）是 `deployed-fixtures.mjs` 监听的 `ADMIN_E2E_FIXTURES_PORT`。不经那份配置运行时直接报错。
 */
function fixturesUrl(): string {
  const value = process.env['ADMIN_E2E_FIXTURES'];
  if (!value) throw new Error('ADMIN_E2E_FIXTURES is not set: run the specs through playwright.config.ts');
  return value;
}
export const fixtures = fixturesUrl();

/** 五个角色（计划「角色与显隐」）：管理员、合并者、编辑者、审核者、只读成员。 */
export type Role = 'admin' | 'merger' | 'editor' | 'reviewer' | 'viewer';
/** 角色夹具里的一个空间。 */
export interface RoleSpace {
  teamId: string;
  appId: string;
  name: string;
}
/** 角色夹具（`/__roles`，ADMIN-US-225）：五个角色账号与两个空间，五个账号在两个空间都是有效成员。 */
export interface RoleFixture {
  accounts: Record<Role, { id: string; email: string; otp: string }>;
  /** 追加的账号：不属于任何空间（新账号、非成员与邮箱不匹配的受邀人）。 */
  extra: { id: string; email: string; otp: string }[];
  /** review：需要审核（一个审核阶段）；direct：直接推送（零审批阶段）。 */
  spaces: { review: RoleSpace; direct: RoleSpace };
  /** 各角色的权限组合（角色预设）。 */
  permissions: Record<Role, string[]>;
  supabaseUrl: string;
  supabaseKey: string;
}
/** 向夹具服务要一组角色夹具，可按需追加 `extra` 个不属于任何空间的账号。 */
export async function roleFixture(
  request: {
    get(
      url: string,
      options?: { timeout?: number }
    ): Promise<{ ok(): boolean; status(): number; json(): Promise<unknown> }>;
  },
  extra = 0
): Promise<RoleFixture> {
  // 五个账号、两个空间与八次邀请和接受是一串串行的命令，整轮负载下会超过请求的默认时限
  const response = await request.get(`${fixtures}/__roles?extra=${extra}`, { timeout: 60_000 });
  if (!response.ok()) throw new Error(`Role fixture failed: ${response.status()}`);
  return (await response.json()) as RoleFixture;
}
