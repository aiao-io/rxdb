import type { EntityType } from '@aiao/rxdb';
import type { MenuNode } from '@aiao/rxdb-admin';
import type { AdminIcon } from '@aiao/rxdb-admin-angular';
import type { I18n } from '@aiao/rxdb-i18n';
import {
  LucideArchiveRestore as ArchiveRestore,
  LucideBell as Bell,
  LucideBoxes as Boxes,
  LucideFileDiff as FileDiff,
  LucideFlag as Flag,
  LucideFolderKanban as FolderKanban,
  LucideGitBranch as GitBranch,
  LucideGitPullRequest as GitPullRequest,
  LucideHistory as History,
  LucideLayoutDashboard as LayoutDashboard,
  LucideMail as Mail,
  LucideScrollText as ScrollText,
  LucideSearch as Search,
  LucideShield as Shield,
  LucideTags as Tags,
  LucideUserPlus as UserPlus,
  LucideUsers as Users,
  LucideWrench as Wrench
} from '@lucide/angular';
import {
  deliveredSpaceRoutes,
  localDataPath,
  spaceMenuGroupLabels,
  workbenchPath,
  type SpaceMenuGroup
} from '@rxdb-admin-template/collaboration/auth';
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
 * 本机数据（未同步）的导航（ADMIN-US-237：本机数据移到 `/local/…` 子树）：概览分组 + 实体分组（由实体注册表派生）+
 * 数据分组（搜索、备份 / 恢复），链接都在 `/local/…` 下。实体可见性的唯一真相源仍是 entity-registry，不另建菜单配置表。
 * @param entities - RxDB 实例注册的实体。
 * @param translate - 当前应用的翻译函数。
 * @returns 菜单树。
 */
export function buildLocalMenu(entities: readonly EntityType[], translate?: I18n['t']): MenuNode<AdminIcon>[] {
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
          route: localDataPath('dashboard'),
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
        route: localDataPath(`entities/${entry.namespace}/${entry.name}`),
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
          route: localDataPath('search'),
          testId: 'search-nav-link'
        },
        {
          id: 'backup',
          label: label('nav.backup'),
          icon: ArchiveRestore,
          route: localDataPath('backup'),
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

/** 工作台菜单项的图标：按路由清单里的图标名映射。 */
const SPACE_ICONS: Record<string, AdminIcon> = {
  'layout-dashboard': LayoutDashboard,
  'file-diff': FileDiff,
  'git-pull-request': GitPullRequest,
  'git-branch': GitBranch,
  history: History,
  'scroll-text': ScrollText,
  bell: Bell,
  users: Users,
  'user-plus': UserPlus,
  mail: Mail,
  shield: Shield
};

/**
 * 工作台的侧栏（ADMIN-US-237，D-25 改写）：「数据」组是工作台库里的实体（ADMIN-US-238），其后按协作包的路由清单生成——
 * 只收录页面已交付的段，顶层的项（我的修改）直接列出，其余按「协作」「设置」分组，菜单项的标识与顺序和清单相同；需要权限的项
 * （设置组）只对持有它的成员出现，组里没有可见的项时整组不出现。
 * @param permissions - 我在工作台持有的权限（位置信号里的授权快照）。
 * @param translate - 当前应用的翻译函数（协作词条以 `collaboration.` 为前缀）。
 * @returns 菜单树。
 */
export function buildSpaceMenu(permissions: readonly string[], translate?: I18n['t']): MenuNode<AdminIcon>[] {
  const label = (text: string): string => translate?.(`collaboration.${text}`) ?? text;
  const domain = (key: keyof typeof domainZhMessages): string => translate?.(key) ?? domainZhMessages[key];
  const items = (group: SpaceMenuGroup): MenuNode<AdminIcon>[] =>
    deliveredSpaceRoutes.flatMap(route =>
      route.menu?.group === group && (!route.permission || permissions.includes(route.permission)) ?
        [
          {
            id: route.menu.key,
            label: label(route.menu.label),
            icon: SPACE_ICONS[route.menu.icon],
            route: workbenchPath(route.path),
            testId: route.menu.key
          }
        ]
      : []
    );
  const groups = (['collaboration', 'settings'] as const).flatMap((group): MenuNode<AdminIcon>[] => {
    const children = items(group);
    return children.length ?
        [{ id: `space-${group}`, label: label(spaceMenuGroupLabels[group]), expanded: true, children }]
      : [];
  });
  return [
    // 「数据」组（ADMIN-US-238）：工作台库里注册的实体，各一个工作台的实体页地址；不带记录数徽标（徽标数的是本机库）
    {
      id: 'space-data',
      label: domain('nav.data'),
      expanded: true,
      children: visibleEntityEntries(COLLABORATION_ENTITIES).map(entry => ({
        id: `space-entity:${entry.namespace}/${entry.name}`,
        label: entityDisplayName(entry, translate),
        icon: ENTITY_ICONS[entry.name] ?? Boxes,
        route: workbenchPath(`entities/${entry.namespace}/${entry.name}`),
        testId: 'space-entity-nav-link'
      }))
    },
    ...items('top'),
    ...groups
  ];
}
