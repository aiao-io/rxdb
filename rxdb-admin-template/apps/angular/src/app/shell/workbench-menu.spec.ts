import { I18n } from '@aiao/rxdb-i18n';
import { provideI18n, useI18n } from '@aiao/rxdb-i18n-angular';
import '@angular/compiler';
import { Component, computed, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { LucideFlag, LucideFolderKanban } from '@lucide/angular';
import type { Permission } from '@rxdb-admin-template/collaboration';
import { deliveredSpaceRoutes, spaceMenuGroupLabels, workbenchPath } from '@rxdb-admin-template/collaboration/auth';
import { assertSpaceMenuContract } from '@rxdb-admin-template/collaboration/testing';
import { describe, expect, it } from 'vitest';
import {
  domainEnMessages,
  domainModelEnMessages,
  domainModelZhMessages,
  domainZhMessages
} from '../i18n/domain-messages';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import { buildSpaceMenu, pushableBadgeOf } from './workbench-menu';

/** 已知授权：查看权加给出的权限（ADMIN-US-242：菜单按授权快照查功能权限表）。 */
const grants = (...held: Permission[]) => ({ status: 'known' as const, permissions: ['read', ...held] });

describe('工作台的侧栏（ADMIN-US-237；本机工作台库已下线，没有本机数据的菜单，ADMIN-US-267）', () => {
  it('「数据」组的实体中英文切换只改变显示名，保持菜单身份与路由；每个实体都带图标，planning 夹具有自己的图标', async () => {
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
    const data = (translate?: I18n['t']) =>
      buildSpaceMenu(grants(), translate).find(group => group.id === 'space-data');
    const english = data(runtime.t)!;
    expect(english.children?.map(entry => entry.label)).toEqual([
      'Assets',
      'Asset categories',
      'Maintenance records',
      'Milestones',
      'Projects'
    ]);
    await runtime.setLocale('zh-Hans');
    const chinese = data(runtime.t)!;
    expect(chinese.children?.map(entry => entry.label)).toEqual(['资产', '资产分类', '维护记录', '里程碑', '项目']);
    expect(chinese.children?.map(({ id, route }) => ({ id, route }))).toEqual(
      english.children?.map(({ id, route }) => ({ id, route }))
    );
    const items = english.children ?? [];
    expect(items.every(item => item.route?.startsWith('/entities/'))).toBe(true);
    expect(items.filter(item => item.icon === undefined).map(item => item.id)).toEqual([]);
    expect(items.find(item => item.id === 'space-entity:planning/Project')?.icon).toBe(LucideFolderKanban);
    expect(items.find(item => item.id === 'space-entity:planning/Milestone')?.icon).toBe(LucideFlag);
    runtime.destroy();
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
        .sort((a, b) => Number(a.menu!.group === 'settings') - Number(b.menu!.group === 'settings'))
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
    // 「协作」组：变更请求、分支（ADMIN-US-253）、审计（ADMIN-US-259）；历史并进「我的修改」页的历史页签（2026-12-08），侧栏不再有历史
    const ids = all.map(item => item.id);
    expect(ids.indexOf('space-branches')).toBe(ids.indexOf('space-changes') + 1);
    expect(ids.indexOf('space-audit')).toBe(ids.indexOf('space-branches') + 1);
    expect(ids).not.toContain('space-history');
    // 变更请求照 GitHub 的拉取请求（D-33）：列表 /pulls，详情 /pull/:id 经别名仍归这一项（侧栏高亮、面包屑与页签标题）
    expect(all.find(item => item.id === 'space-changes')).toMatchObject({ route: '/pulls', aliases: ['/pull'] });
    expect(all.filter(item => item.aliases).map(item => item.id)).toEqual(['space-changes']);
  });

  it('工作台菜单的分组标题来自协作包的 spaceMenuGroupLabels，与菜单项一样经 collaboration. 前缀翻译', () => {
    const translate = ((key: string) => `t(${key})`) as I18n['t'];
    const [, dashboard, search, myChanges, collaboration, settings] = buildSpaceMenu(
      grants('edit', 'manage'),
      translate
    );
    expect(dashboard?.label).toBe('t(collaboration.概览)');
    expect(search?.label).toBe('t(collaboration.搜索)');
    expect(myChanges?.label).toBe('t(collaboration.我的修改)');
    expect(collaboration?.label).toBe(`t(collaboration.${spaceMenuGroupLabels.collaboration})`);
    expect(settings?.label).toBe(`t(collaboration.${spaceMenuGroupLabels.settings})`);
    expect(collaboration?.children?.[0]?.label).toBe('t(collaboration.变更请求)');
    expect(settings?.children?.[0]?.label).toBe('t(collaboration.成员与权限)');
  });

  it('菜单随界面语言切换重建（ADMIN-US-237）：rxdb-i18n-angular 的语言绑定在切换后重算菜单，词条换语言、链接不变', async () => {
    const runtime = createWorkbenchI18n();
    @Component({ selector: 'app-menu-probe', template: '' })
    class MenuProbe {
      readonly i18n = useI18n();
      // 照 app.ts 的 menu computed：翻译函数跟踪语言信号，切换语言后重算
      readonly menu = computed(() => buildSpaceMenu(grants('manage'), this.i18n.t));
    }
    TestBed.configureTestingModule({ providers: [provideI18n(runtime), provideZonelessChangeDetection()] });
    const fixture = TestBed.createComponent(MenuProbe);
    try {
      const chinese = fixture.componentInstance.menu();
      expect(chinese.map(group => group.label)).toEqual(['数据', '概览', '搜索', '我的修改', '协作', '设置']);
      /** 清单里某个分组的菜单项名称：协作包的中文原文经 `collaboration.` 前缀翻译。 */
      const names = (group: string) =>
        deliveredSpaceRoutes.flatMap(route =>
          route.menu?.group === group ? [runtime.t(`collaboration.${route.menu.label}`)] : []
        );
      expect(chinese[4]?.children?.map(item => item.label)).toEqual(names('collaboration'));
      expect(chinese[5]?.children?.map(item => item.label)).toEqual(names('settings'));
      const chineseNames = chinese.flatMap(group => group.children?.map(item => item.label) ?? []);

      await runtime.setLocale('en');
      await fixture.whenStable();
      const english = fixture.componentInstance.menu();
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
    } finally {
      fixture.destroy();
      runtime.destroy();
    }
  });

  it('按功能权限表过滤：五个预设、一名自定义成员与授权未知下的菜单标识与协作包的参照逐项相同，多出或缺少一项即失败（ADMIN-US-242 AC#7、AC#8）', () => {
    assertSpaceMenuContract('angular/shell/workbench-menu.ts', access => buildSpaceMenu(access));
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
