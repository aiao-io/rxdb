import { describe, expect, it } from 'vitest';

import { testApps } from '../../testing/desktop-apps';
import { APP_STORE_EN, APP_STORE_ZH } from './app-store-i18n';
import { STORE_LISTINGS } from './app-store-listings';
import { filterCatalog, installedStoreApps } from './app-store-model';

interface Item {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly origin: string;
}

const ITEMS: readonly Item[] = [
  { id: 'chess', name: 'Chess', summary: 'Play chess against the computer', origin: 'https://chess.example' },
  { id: 'notes', name: 'Notes', summary: 'Write and sync notes', origin: 'https://notes.example' },
  { id: 'paint', name: 'Paint', summary: 'Draw on a canvas', origin: 'https://paint.example' }
];

const text = (item: Item): string => `${item.name} ${item.summary} ${item.origin}`;

describe('filterCatalog', () => {
  it('按条目文字过滤，忽略大小写', () => {
    expect(filterCatalog(ITEMS, text, 'CHESS').map(item => item.id)).toEqual(['chess']);
    expect(filterCatalog(ITEMS, text, 'canvas').map(item => item.id)).toEqual(['paint']);
    expect(filterCatalog(ITEMS, text, 'notes.example').map(item => item.id)).toEqual(['notes']);
  });

  it('查询为空时保留原列表', () => {
    expect(filterCatalog(ITEMS, text, '  ')).toBe(ITEMS);
  });

  it('没有匹配项时返回空列表', () => {
    expect(filterCatalog(ITEMS, text, 'unknown')).toEqual([]);
  });
});

describe('商店应用', () => {
  it('从已登记且可打开的应用生成获取列表', () => {
    const apps = testApps();
    expect(installedStoreApps(apps)).toMatchObject([{ id: 'notes', app: apps.notes }]);
    expect(installedStoreApps(testApps({ notes: { showInApplications: false } }))).toEqual([]);
  });

  it('每个商品与鸣谢的动态文案均有中英翻译', () => {
    const keys = STORE_LISTINGS.flatMap(({ id, credits }) => [
      ...['summary', 'description', 'preview', 'data'].map(field => `apps.appstore.listing.${id}.${field}`),
      ...credits.map(credit => `apps.appstore.credit.${credit.key}`)
    ]);
    const catalogs: readonly Readonly<Record<string, string>>[] = [APP_STORE_EN, APP_STORE_ZH];
    for (const messages of catalogs) {
      expect(keys.filter(key => !messages[key])).toEqual([]);
    }
  });
});
