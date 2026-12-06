import { I18n } from '@aiao/rxdb-i18n';
import { Flag, FolderKanban } from '@lucide/vue';
import type { Permission } from '@rxdb-admin-template/collaboration';
import { deliveredSpaceRoutes, workbenchPath } from '@rxdb-admin-template/collaboration/auth';
import { assertSpaceMenuContract } from '@rxdb-admin-template/collaboration/testing';
import { describe, expect, it } from 'vitest';
import { ENTITIES } from '../entities/workbench-entities';
import {
  domainEnMessages,
  domainModelEnMessages,
  domainModelZhMessages,
  domainZhMessages
} from '../i18n/domain-messages';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import { buildLocalMenu, buildSpaceMenu, pushableBadgeOf } from './workbench-menu';

/** 已知授权：查看权加给出的权限（ADMIN-US-242：菜单按授权快照查功能权限表）。 */
const grants = (...held: Permission[]) => ({ status: 'known' as const, permissions: ['read', ...held] });

describe('本机数据的导航（ADMIN-US-237：/local 子树）', () => {
  it('中英文切换只改变显示名，保持菜单身份、实体与路由；链接都在 /local 下', async () => {
    const runtime = new I18n({
      locale: 'en',
      catalogs: [
        { locale: 'en', namespace: 'workbench', messages: domainEnMessages },
        { locale: 'zh-Hans', namespace: 'workbench', messages: domainZhMessages },
        { locale: 'en', namespace: 'rxdb-model', messages: domainModelEnMessages },
        { locale: 'zh-Hans', namespace: 'rxdb-model', messages: domainModelZhMessages }
      ],
      namespace: 'workbench'
    });
    const english = buildLocalMenu(ENTITIES, runtime.t);
    expect(english.map(group => group.label)).toEqual(['Overview', 'Entities', 'Data']);
    expect(english[0]?.children?.map(entry => ({ id: entry.id, route: entry.route }))).toEqual([
      { id: 'dashboard', route: '/local/dashboard' }
    ]);
    expect(english.flatMap(group => group.children ?? []).every(entry => entry.route?.startsWith('/local/'))).toBe(
      true
    );
    expect(english[1]?.children?.map(entry => entry.label)).toEqual([
      'Assets',
      'Asset categories',
      'Maintenance records',
      'Milestones',
      'Projects'
    ]);
    expect(english[2]?.children?.map(entry => entry.label)).toEqual(['Search', 'Backup / Restore']);
    await runtime.setLocale('zh-Hans');
    const chinese = buildLocalMenu(ENTITIES, runtime.t);
    expect(chinese[1]?.children?.map(entry => entry.label)).toEqual(['资产', '资产分类', '维护记录', '里程碑', '项目']);
    expect(chinese.map(group => group.children?.map(({ id, route }) => ({ id, route })))).toEqual(
      english.map(group => group.children?.map(({ id, route }) => ({ id, route })))
    );
    runtime.destroy();
  });

  it('每个导航项都带图标；侧栏里不再有「团队协作」入口（ADMIN-US-237）', () => {
    const items = buildLocalMenu(ENTITIES).flatMap(group => group.children ?? []);
    expect(items.filter(item => item.icon === undefined).map(item => item.id)).toEqual([]);
    expect(items.find(item => item.id === 'collaboration')).toBeUndefined();
    // planning 夹具（ADMIN-US-101）有自己的图标，不落到通用盒子图标
    expect(items.find(item => item.id === 'entity:planning/Project')?.icon).toBe(FolderKanban);
    expect(items.find(item => item.id === 'entity:planning/Milestone')?.icon).toBe(Flag);
  });

  it('工作台菜单：「数据」组是工作台库里的实体，其后按路由清单的已交付段生成、标识与顺序和清单相同，分「协作」「设置」两组；设置组只对持有 manage 的成员出现（ADMIN-US-237、ADMIN-US-238）', () => {
    const menu = buildSpaceMenu(grants('edit', 'manage'));
    // 顶层的概览、搜索（ADMIN-US-247）与「我的修改」（ADMIN-US-231）排在「数据」组之后、各分组之前
    expect(menu.map(group => group.id)).toEqual([
      'space-data',
      'space-dashboard',
      'space-search',
      'space-my-changes',
      'space-collaboration',
      'space-settings'
    ]);
    const [data, dashboard, search, myChanges, collaboration, settings] = menu;
    expect(dashboard).toMatchObject({ route: '/dashboard', testId: 'space-dashboard' });
    expect(search).toMatchObject({ route: '/search', testId: 'space-search' });
    expect(myChanges).toMatchObject({ route: workbenchPath('my-changes'), testId: 'space-my-changes' });
    for (const item of [dashboard, search, myChanges]) expect(item?.icon).toBeDefined();
    // 「数据」组（ADMIN-US-238）：工作台库里的实体，各指向站点根下的实体页；就是注册清单（ADMIN-US-246，planning 也在）
    expect(data?.children?.map(item => item.route)).toEqual(
      ['assets/Asset', 'assets/AssetCategory', 'assets/AssetEvent', 'planning/Milestone', 'planning/Project'].map(
        path => workbenchPath(`entities/${path}`)
      )
    );
    expect(data?.children?.every(item => item.testId === 'space-entity-nav-link')).toBe(true);
    const keys = (group: string) =>
      deliveredSpaceRoutes.flatMap(route => (route.menu?.group === group ? [route.menu.key] : []));
    expect(collaboration?.children?.map(item => item.id)).toEqual(keys('collaboration'));
    expect(settings?.children?.map(item => item.id)).toEqual(keys('settings'));
    const all = [...(collaboration?.children ?? []), ...(settings?.children ?? [])];
    expect(all.map(item => item.testId)).toEqual(all.map(item => item.id));
    expect(all.map(item => item.route)).toEqual(
      deliveredSpaceRoutes
        .filter(route => route.menu && route.menu.group !== 'top')
        .sort((a, b) => Number(a.menu?.group === 'settings') - Number(b.menu?.group === 'settings'))
        .map(route => workbenchPath(route.path))
    );
    expect(all.every(item => item.icon !== undefined)).toBe(true);
    // 没有 manage 的成员：设置组整组不出现
    expect(buildSpaceMenu(grants()).map(group => group.id)).toEqual([
      'space-data',
      'space-dashboard',
      'space-search',
      'space-my-changes',
      'space-collaboration'
    ]);
    // 审计页已交付（ADMIN-US-259）：在「协作」组里紧跟历史；分支页（ADMIN-US-253）在变更请求之后、历史之前
    const ids = all.map(item => item.id);
    expect(ids.indexOf('space-audit')).toBe(ids.indexOf('space-history') + 1);
    expect(ids.indexOf('space-branches')).toBe(ids.indexOf('space-changes') + 1);
    expect(ids.indexOf('space-history')).toBe(ids.indexOf('space-branches') + 1);
  });

  it('工作台菜单的分组标题与菜单项名称来自协作包的词条（经 collaboration. 前缀翻译），随语言切换，链接不变', async () => {
    const runtime = createWorkbenchI18n();
    const menu = () => buildSpaceMenu(grants('manage'), runtime.t);
    /** 清单里某个分组的菜单项名称：协作包的中文原文经 `collaboration.` 前缀翻译。 */
    const names = (group: string) =>
      deliveredSpaceRoutes.flatMap(route =>
        route.menu?.group === group ? [runtime.t(`collaboration.${route.menu.label}`)] : []
      );
    const chinese = menu();
    expect(chinese.map(group => group.label)).toEqual(['数据', '概览', '搜索', '我的修改', '协作', '设置']);
    expect(chinese[4]?.children?.map(item => item.label)).toEqual(names('collaboration'));
    expect(chinese[5]?.children?.map(item => item.label)).toEqual(names('settings'));
    const chineseNames = chinese.flatMap(group => group.children?.map(item => item.label) ?? []);

    await runtime.setLocale('en');
    const english = menu();
    expect(english.map(group => group.label)).toEqual([
      'Data',
      'Overview',
      'Search',
      'My changes',
      'Collaboration',
      'Settings'
    ]);
    expect(english[4]?.children?.map(item => item.label)).toEqual(names('collaboration'));
    expect(english[5]?.children?.map(item => item.label)).toEqual(names('settings'));
    expect(english.flatMap(group => group.children?.map(item => item.label) ?? [])).not.toEqual(chineseNames);
    expect(english.flatMap(group => group.children?.map(item => item.route) ?? [])).toEqual(
      chinese.flatMap(group => group.children?.map(item => item.route) ?? [])
    );
    runtime.destroy();
  });

  it('按功能权限表过滤：五个预设、一名自定义成员与授权未知下的菜单标识与协作包的参照逐项相同，多出或缺少一项即失败（ADMIN-US-242 AC#7、AC#8）', () => {
    assertSpaceMenuContract('vue/shell/workbench-menu.ts', access => buildSpaceMenu(access));
  });

  it('授权未知时可以浏览：「数据」组、我的修改与协作组照常，「设置」组不出现（ADMIN-US-242 AC#4）', () => {
    expect(buildSpaceMenu({ status: 'unknown', permissions: [] }).map(group => group.id)).toEqual([
      'space-data',
      'space-dashboard',
      'space-search',
      'space-my-changes',
      'space-collaboration'
    ]);
  });
});

describe('菜单项上的徽标（ADMIN-US-231、ADMIN-US-248）', () => {
  it('「我的修改」挂 ↑N，「数据」组的实体挂该实体的未推送数，「用量与配额」挂接近上限的标记，其余不挂', () => {
    expect(pushableBadgeOf('space-my-changes')).toEqual({});
    expect(pushableBadgeOf('space-entity:assets/Asset')).toEqual({ entity: 'assets/Asset' });
    expect(pushableBadgeOf('space-usage')).toEqual({ usage: true });
    expect(pushableBadgeOf('space-members')).toBeUndefined();
  });
});
