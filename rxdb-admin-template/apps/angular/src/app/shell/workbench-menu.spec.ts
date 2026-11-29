import { I18n } from '@aiao/rxdb-i18n';
import '@angular/compiler';
import { LucideFlag, LucideFolderKanban, LucideUsers } from '@lucide/angular';
import { describe, expect, it } from 'vitest';
import { ENTITIES } from '../entities/workbench-entities';
import {
  domainEnMessages,
  domainModelEnMessages,
  domainModelZhMessages,
  domainZhMessages
} from '../i18n/domain-messages';
import { buildWorkbenchMenu } from './workbench-menu';

describe('工作台导航国际化', () => {
  it('中英文切换只改变显示名，保持菜单身份、实体与路由', async () => {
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
    const english = buildWorkbenchMenu(ENTITIES, runtime.t);
    expect(english.map(group => group.label)).toEqual(['Overview', 'Entities', 'Data']);
    expect(english[0]?.children?.map(entry => ({ id: entry.id, route: entry.route }))).toEqual([
      { id: 'dashboard', route: '/dashboard' }
    ]);
    expect(english[1]?.children?.map(entry => entry.label)).toEqual([
      'Assets',
      'Asset categories',
      'Maintenance records',
      'Milestones',
      'Projects'
    ]);
    expect(english[2]?.children?.map(entry => entry.label)).toEqual([
      'Search',
      'Team collaboration',
      'Backup / Restore'
    ]);
    await runtime.setLocale('zh-Hans');
    const chinese = buildWorkbenchMenu(ENTITIES, runtime.t);
    expect(chinese[1]?.children?.map(entry => entry.label)).toEqual(['资产', '资产分类', '维护记录', '里程碑', '项目']);
    expect(chinese.map(group => group.children?.map(({ id, route }) => ({ id, route })))).toEqual(
      english.map(group => group.children?.map(({ id, route }) => ({ id, route })))
    );
    runtime.destroy();
  });

  it('每个导航项都带图标，团队协作使用多人图标', () => {
    const items = buildWorkbenchMenu(ENTITIES).flatMap(group => group.children ?? []);
    expect(items.filter(item => item.icon === undefined).map(item => item.id)).toEqual([]);
    expect(items.find(item => item.id === 'collaboration')?.icon).toBe(LucideUsers);
    // planning 夹具（ADMIN-US-101）有自己的图标，不落到通用盒子图标
    expect(items.find(item => item.id === 'entity:planning/Project')?.icon).toBe(LucideFolderKanban);
    expect(items.find(item => item.id === 'entity:planning/Milestone')?.icon).toBe(LucideFlag);
  });
});
