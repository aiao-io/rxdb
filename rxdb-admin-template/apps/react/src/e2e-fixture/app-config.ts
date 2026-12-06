import { appConfig as baseConfig, type AppConfig, type SpaceAccessConfig } from '../app/app-config';
import { E2E_FIXTURE_MODE, type E2EFixtureMode } from './fixture-mode';

export type { AppConfig, AppLocaleConfig, SpaceAccessConfig } from '../app/app-config';

/**
 * 夹具的三种所需权限声明：为实体菜单「里程碑」与登记的自定义页面各声明合并权；声明指向不存在的实体；声明里有六项之外的权限名
 * （后两种让启动期校验报错）。
 */
const declarations: Readonly<Record<E2EFixtureMode, SpaceAccessConfig>> = {
  declared: { 'planning/Milestone': { requires: ['merge'] }, 'space-fixture-report': { requires: ['merge'] } },
  'unknown-entity': { 'planning/NotAnEntity': { requires: ['merge'] } },
  'unknown-permission': { 'space-fixture-report': { requires: ['approve'] } }
};

/**
 * 用例构建里替换 `app/app-config.ts` 的夹具（ADMIN-US-242 AC#6）：夹具开关打开时在 `app.config.json` 的配置上加一份 `spaceAccess`，
 * 开关没打开时就是 `app.config.json` 本身。
 */
export const appConfig: AppConfig =
  E2E_FIXTURE_MODE === null ? baseConfig : { ...baseConfig, spaceAccess: declarations[E2E_FIXTURE_MODE] };
