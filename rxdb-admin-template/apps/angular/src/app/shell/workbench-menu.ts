import type { EntityType } from '@aiao/rxdb';
import type { MenuNode } from '@aiao/rxdb-admin';
import type { AdminIcon } from '@aiao/rxdb-admin-angular';
import type { I18n } from '@aiao/rxdb-i18n';
import {
  LucideArchiveRestore as ArchiveRestore,
  LucideBell as Bell,
  LucideBoxes as Boxes,
  LucideFlag as Flag,
  LucideFolderKanban as FolderKanban,
  LucideGitPullRequest as GitPullRequest,
  LucideHistory as History,
  LucideLayoutDashboard as LayoutDashboard,
  LucideSearch as Search,
  LucideTags as Tags,
  LucideUsers as Users,
  LucideWrench as Wrench
} from '@lucide/angular';
import { spacePath, spaceRoutes, type SpaceKey } from '@rxdb-admin-template/collaboration/auth';
import { entityDisplayName } from '../entities/entity-labels';
import { visibleEntityEntries, type WorkbenchEntityEntry } from '../entities/entity-registry';
import { COLLABORATION_ENTITIES } from '../entities/workbench-entities';
import { domainZhMessages } from '../i18n/domain-messages';

/** 实体图标（按实体名映射，未知实体用通用盒子图标）。 */
const ENTITY_ICONS: Record<string, AdminIcon> = {
  Asset: Boxes,
  AssetCategory: Tags,
  AssetEvent: Wrench,
  Project: FolderKanban,
  Milestone: Flag
};

/** 实体菜单项 id 的前缀：用于从菜单项还原实体，给计数徽标定位。 */
export const ENTITY_MENU_PREFIX = 'entity:';

/**
 * 工作台导航：概览分组 + 实体分组（由实体注册表派生）+ 数据分组（搜索、备份 / 恢复）。
 * 实体可见性的唯一真相源仍是 entity-registry，不另建菜单配置表。
 * @param entities - RxDB 实例注册的实体。
 * @param translate - 当前应用的翻译函数。
 * @returns 菜单树。
 */
export function buildWorkbenchMenu(entities: readonly EntityType[], translate?: I18n['t']): MenuNode<AdminIcon>[] {
  const label = (key: keyof typeof domainZhMessages): string => translate?.(key) ?? domainZhMessages[key];
  return [
    {
      id: 'overview',
      label: label('nav.overview'),
      expanded: true,
      children: [
        {
          id: 'dashboard',
          label: label('nav.dashboard'),
          icon: LayoutDashboard,
          route: '/dashboard',
          testId: 'dashboard-nav-link'
        }
      ]
    },
    {
      id: 'entities',
      label: label('nav.entities'),
      expanded: true,
      children: visibleEntityEntries(entities).map(entry => ({
        id: `${ENTITY_MENU_PREFIX}${entry.namespace}/${entry.name}`,
        label: entityDisplayName(entry, translate),
        icon: ENTITY_ICONS[entry.name] ?? Boxes,
        route: `/entities/${entry.namespace}/${entry.name}`,
        testId: 'entity-nav-link'
      }))
    },
    {
      id: 'data',
      label: label('nav.data'),
      expanded: true,
      children: [
        {
          id: 'search',
          label: label('nav.search'),
          icon: Search,
          route: '/search',
          testId: 'search-nav-link'
        },
        {
          id: 'backup',
          label: label('nav.backup'),
          icon: ArchiveRestore,
          route: '/backup',
          testId: 'backup-nav-link'
        }
      ]
    }
  ];
}

/**
 * 从实体菜单项 id 还原实体条目。
 * @param entries - 可见实体条目。
 * @param id - 菜单项 id。
 * @returns 对应条目；不是实体菜单项时为 `undefined`。
 */
export function entryOfMenuId(entries: readonly WorkbenchEntityEntry[], id: string): WorkbenchEntityEntry | undefined {
  if (!id.startsWith(ENTITY_MENU_PREFIX)) return undefined;
  const key = id.slice(ENTITY_MENU_PREFIX.length);
  return entries.find(entry => `${entry.namespace}/${entry.name}` === key);
}

/** 空间菜单项的图标：按路由清单里的图标名映射。 */
const SPACE_ICONS: Record<string, AdminIcon> = {
  'layout-dashboard': LayoutDashboard,
  'git-pull-request': GitPullRequest,
  history: History,
  bell: Bell,
  users: Users
};

/**
 * 空间子树里的侧栏（ADMIN-US-237）：「数据」组是空间库里的实体（ADMIN-US-238），其后按协作包的路由清单生成，
 * 菜单项的标识与顺序和清单相同；需要权限的项（成员）只对持有它的成员出现。
 * @param space - 当前空间。
 * @param permissions - 我在这个空间持有的权限（位置信号里的授权快照）。
 * @param translate - 当前应用的翻译函数（协作词条以 `collaboration.` 为前缀）。
 * @returns 菜单树。
 */
export function buildSpaceMenu(
  space: SpaceKey,
  permissions: readonly string[],
  translate?: I18n['t']
): MenuNode<AdminIcon>[] {
  const label = (text: string): string => translate?.(`collaboration.${text}`) ?? text;
  const domain = (key: keyof typeof domainZhMessages): string => translate?.(key) ?? domainZhMessages[key];
  return [
    // 「数据」组（ADMIN-US-238）：空间库里注册的实体，各一个空间里的实体页地址；不带记录数徽标（徽标数的是本机库）
    {
      id: 'space-data',
      label: domain('nav.data'),
      expanded: true,
      children: visibleEntityEntries(COLLABORATION_ENTITIES).map(entry => ({
        id: `space-entity:${entry.namespace}/${entry.name}`,
        label: entityDisplayName(entry, translate),
        icon: ENTITY_ICONS[entry.name] ?? Boxes,
        route: spacePath(space, `entities/${entry.namespace}/${entry.name}`),
        testId: 'space-entity-nav-link'
      }))
    },
    {
      id: 'space',
      label: label('团队空间'),
      expanded: true,
      children: spaceRoutes.flatMap(route =>
        route.menu && (!route.permission || permissions.includes(route.permission)) ?
          [
            {
              id: route.menu.key,
              label: label(route.menu.label),
              icon: SPACE_ICONS[route.menu.icon],
              route: spacePath(space, route.path),
              testId: route.menu.key
            }
          ]
        : []
      )
    }
  ];
}
