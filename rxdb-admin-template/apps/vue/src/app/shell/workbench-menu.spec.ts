import { I18n } from '@aiao/rxdb-i18n';
import { Flag, FolderKanban } from '@lucide/vue';
import { deliveredSpaceRoutes, workbenchPath } from '@rxdb-admin-template/collaboration/auth';
import { describe, expect, it } from 'vitest';
import { ENTITIES } from '../entities/workbench-entities';
import {
  domainEnMessages,
  domainModelEnMessages,
  domainModelZhMessages,
  domainZhMessages
} from '../i18n/domain-messages';
import { createWorkbenchI18n } from '../i18n/workbench-i18n';
import { buildLocalMenu, buildSpaceMenu } from './workbench-menu';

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
    const menu = buildSpaceMenu(['read', 'edit', 'manage']);
    expect(menu.map(group => group.id)).toEqual(['space-data', 'space-collaboration', 'space-settings']);
    const [data, collaboration, settings] = menu;
    // 「数据」组（ADMIN-US-238）：工作台库里的实体，各指向站点根下的实体页
    expect(data?.children?.map(item => item.route)).toEqual(
      ['assets/Asset', 'assets/AssetCategory', 'assets/AssetEvent'].map(path => workbenchPath(`entities/${path}`))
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
    expect(buildSpaceMenu(['read']).map(group => group.id)).toEqual(['space-data', 'space-collaboration']);
    // 页面尚未交付的段不进侧栏
    expect(all.find(item => item.id === 'space-audit')).toBeUndefined();
  });

  it('工作台菜单的分组标题与菜单项名称来自协作包的词条（经 collaboration. 前缀翻译），随语言切换，链接不变', async () => {
    const runtime = createWorkbenchI18n();
    const menu = () => buildSpaceMenu(['read', 'manage'], runtime.t);
    /** 清单里某个分组的菜单项名称：协作包的中文原文经 `collaboration.` 前缀翻译。 */
    const names = (group: string) =>
      deliveredSpaceRoutes.flatMap(route =>
        route.menu?.group === group ? [runtime.t(`collaboration.${route.menu.label}`)] : []
      );
    const chinese = menu();
    expect(chinese.map(group => group.label)).toEqual(['数据', '协作', '设置']);
    expect(chinese[1]?.children?.map(item => item.label)).toEqual(names('collaboration'));
    expect(chinese[2]?.children?.map(item => item.label)).toEqual(names('settings'));
    const chineseNames = chinese.flatMap(group => group.children?.map(item => item.label) ?? []);

    await runtime.setLocale('en');
    const english = menu();
    expect(english.map(group => group.label)).toEqual(['Data', 'Collaboration', 'Settings']);
    expect(english[1]?.children?.map(item => item.label)).toEqual(names('collaboration'));
    expect(english[2]?.children?.map(item => item.label)).toEqual(names('settings'));
    expect(english.flatMap(group => group.children?.map(item => item.label) ?? [])).not.toEqual(chineseNames);
    expect(english.flatMap(group => group.children?.map(item => item.route) ?? [])).toEqual(
      chinese.flatMap(group => group.children?.map(item => item.route) ?? [])
    );
    runtime.destroy();
  });
});
