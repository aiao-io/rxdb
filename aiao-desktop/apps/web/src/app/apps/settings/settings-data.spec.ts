import { describe, expect, it } from 'vitest';

import { DESKTOP_MESSAGES_EN } from '../../i18n/messages-en';
import { DESKTOP_MESSAGES_ZH } from '../../i18n/messages-zh';
import {
  ACCOUNT_SECTION,
  controlKey,
  filterSettingsGroups,
  findControl,
  findSection,
  SETTINGS_GROUPS
} from './settings-data';

/** 单测用的英文显示名解析：目录值兜底 key。 */
const en = (name: string): string => DESKTOP_MESSAGES_EN[name] ?? name;
/** 单测用的中文显示名解析。 */
const zh = (name: string): string => DESKTOP_MESSAGES_ZH[name] ?? name;

describe('filterSettingsGroups', () => {
  it('按本地化分区名筛选并保留原分组顺序', () => {
    const groups = filterSettingsGroups(SETTINGS_GROUPS, 'network', en);
    expect(groups.flat().map(section => section.id)).toEqual(['network']);
  });

  it('按远程目标的中英文名称和配对别名筛选', () => {
    for (const [query, translate] of [
      ['Remote targets', en],
      ['远程目标', zh],
      ['配对码', zh]
    ] as const) {
      expect(
        filterSettingsGroups(SETTINGS_GROUPS, query, translate)
          .flat()
          .map(section => section.id)
      ).toEqual(['remote-targets']);
    }
  });

  it('查询为空时保留原分组', () => {
    expect(filterSettingsGroups(SETTINGS_GROUPS, '  ', en)).toBe(SETTINGS_GROUPS);
  });

  it('没有匹配项时返回空分组列表', () => {
    expect(filterSettingsGroups(SETTINGS_GROUPS, 'missing', en)).toEqual([]);
  });

  it('按设置项标签匹配分区（minimize → Desktop & Dock）', () => {
    expect(
      filterSettingsGroups(SETTINGS_GROUPS, 'minimize', en)
        .flat()
        .map(section => section.id)
    ).toEqual(['dock']);
  });

  it('标签匹配不区分大小写', () => {
    expect(
      filterSettingsGroups(SETTINGS_GROUPS, 'MINIMIZE', en)
        .flat()
        .map(section => section.id)
    ).toEqual(['dock']);
  });

  it('按别名匹配（dnd → Notifications）', () => {
    expect(
      filterSettingsGroups(SETTINGS_GROUPS, 'dnd', en)
        .flat()
        .map(section => section.id)
    ).toEqual(['notifications']);
  });

  it('一个查询可以同时命中多个分区的标签，都保留并按原顺序排列', () => {
    const ids = filterSettingsGroups(SETTINGS_GROUPS, 'colour', en)
      .flat()
      .map(section => section.id);
    expect(ids).toEqual(['appearance', 'displays']);
  });

  it('中文界面按中文分区名搜索（网络 → Network 分区）', () => {
    const groups = filterSettingsGroups(SETTINGS_GROUPS, '网络', zh);
    expect(groups.flat().map(section => section.id)).toEqual(['network']);
  });

  it('中文界面按中文分区名搜索（语言与地区 → language-region 分区）', () => {
    const groups = filterSettingsGroups(SETTINGS_GROUPS, '语言', zh);
    expect(groups.flat().map(section => section.id)).toEqual(['language-region']);
  });

  it('每个分区都声明了非空搜索标签', () => {
    for (const section of SETTINGS_GROUPS.flat()) {
      expect(section.searchTerms.length, section.id).toBeGreaterThan(0);
    }
  });
});

describe('账户分区', () => {
  it('头像进的账户详情页是独立分区：findSection 认识它，但不在侧栏分组与搜索里', () => {
    expect(findSection('account')).toBe(ACCOUNT_SECTION);
    expect(en(ACCOUNT_SECTION.name)).toBe('Apple Account');
    expect(SETTINGS_GROUPS.flat().some(section => section.id === 'account')).toBe(false);
    expect(filterSettingsGroups(SETTINGS_GROUPS, 'account', en)).toEqual([]);
  });

  it('不认识的分区仍落到通用', () => {
    expect(findSection('missing')).toBe(SETTINGS_GROUPS[1][0]);
  });
});

describe('面板重绘后找回焦点控件', () => {
  /** 只带属性的替身元素：单测在 Node 下跑，没有 DOM。 */
  const control = (attributes: Record<string, string>) => ({
    attributes,
    getAttribute: (name: string) => attributes[name] ?? null
  });
  const panel = (...controls: ReturnType<typeof control>[]) => ({
    querySelectorAll: (selector: string) => {
      const name = /^\[(.+)\]$/.exec(selector)?.[1] ?? '';
      return controls.filter(item => name in item.attributes);
    }
  });

  it('按登记过的 data 属性认控件，别的元素没有身份', () => {
    expect(controlKey(control({ 'data-accent': 'green', class: 'acc' }))).toEqual({
      name: 'data-accent',
      value: 'green'
    });
    expect(controlKey(control({ 'data-sec': 'wifi' }))).toBeNull();
  });

  it('重绘后按属性名与值找回同一个控件', () => {
    const green = control({ 'data-accent': 'green' });
    const root = panel(control({ 'data-accent': 'blue' }), green, control({ 'data-hilite': 'green' }));
    expect(findControl(root, { name: 'data-accent', value: 'green' })).toBe(green);
  });

  it('控件已经不在时落到同一组的第一个；整组都不在时为 null', () => {
    const first = control({ 'data-net': 'Cafe' });
    const root = panel(first, control({ 'data-net': 'Library' }));
    expect(findControl(root, { name: 'data-net', value: 'Home' })).toBe(first);
    expect(findControl(root, { name: 'data-appear', value: 'dark' })).toBeNull();
  });
});
