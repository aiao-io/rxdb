import type { RxDB, TransactionExecutor } from '@aiao/rxdb';

import type { DataSeed } from '../../data/seeds';
import { resolveUrl } from './safari-url';
import { SafariBookmark, SafariReadingItem } from './safari.entities';

const BOOKMARK_SEEDS = [
  { name: '豆包', color: '#8cc5ff', url: 'https://www.doubao.com/chat/' },
  { name: '百度', color: '#2932e1', url: 'https://www.baidu.com' },
  { name: '文心助手', color: '#5f65fa', url: 'https://wenxin.baidu.com' }
] as const;

const LEGACY_BOOKMARKS = [
  { name: 'Apple', color: '#1d1d1f', url: 'apple.com' },
  { name: 'Wikipedia', color: '#636466', url: 'en.wikipedia.org/wiki/MacOS' },
  { name: 'YouTube', color: '#ff0033', url: 'youtube.com' },
  { name: 'Hacker News', color: '#ff6600', url: 'news.ycombinator.com' },
  { name: 'MDN', color: '#000', url: 'developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter' },
  { name: 'Can I use', color: '#1d78c1', url: 'caniuse.com' },
  { name: 'Internet Archive', color: '#000', url: 'archive.org' },
  { name: 'JSFiddle', color: '#0084ff', url: 'jsfiddle.net' }
] as const;

/** 阅读列表的初始内容：地址与显示名。 */
const READING_SEEDS = [
  { url: 'en.wikipedia.org/wiki/Bézier_curve', title: 'Bézier curve' },
  { url: 'en.wikipedia.org/wiki/Subpixel_rendering', title: 'Subpixel rendering' }
] as const;

const isLegacyBookmark = (row: SafariBookmark): boolean => {
  const seed = LEGACY_BOOKMARKS[row.position];
  return seed?.url === row.url && seed.name === row.name && seed.color === row.color;
};

const bookmarkAddress = (url: string): string => resolveUrl(url).replace(/\/$/, '');

/** Safari 的初始数据：收藏夹与阅读列表；浏览历史从空开始，随用户访问累积。 */
export const SAFARI_SEED: DataSeed = {
  domain: 'safari',
  version: 2,
  async run(executor: TransactionExecutor, rxdb: RxDB): Promise<void> {
    const bookmarks = executor.getRepository(SafariBookmark);
    for (const [position, bookmark] of BOOKMARK_SEEDS.entries()) {
      await bookmarks.create(rxdb.entityManager.instantiate(SafariBookmark, { ...bookmark, position }));
    }
    const reading = executor.getRepository(SafariReadingItem);
    for (const [position, item] of READING_SEEDS.entries()) {
      await reading.create(rxdb.entityManager.instantiate(SafariReadingItem, { ...item, position }));
    }
  },
  async migrate(executor: TransactionExecutor, fromVersion: number, rxdb: RxDB): Promise<void> {
    if (fromVersion !== 1) return;
    const bookmarks = executor.getRepository(SafariBookmark);
    const existing = await bookmarks.find({
      where: { combinator: 'and', rules: [] },
      orderBy: [{ field: 'position', sort: 'asc' }]
    });
    const personal = new Set(existing);
    for (const row of existing.filter(isLegacyBookmark)) {
      await bookmarks.remove(row);
      personal.delete(row);
    }
    for (const [position, bookmark] of BOOKMARK_SEEDS.entries()) {
      const saved = [...personal].find(row => bookmarkAddress(row.url) === bookmarkAddress(bookmark.url));
      if (!saved) {
        await bookmarks.create(rxdb.entityManager.instantiate(SafariBookmark, { ...bookmark, position }));
        continue;
      }
      personal.delete(saved);
      if (saved.position !== position) await bookmarks.update(saved, { position });
    }
    for (const [index, row] of [...personal].entries()) {
      const position = BOOKMARK_SEEDS.length + index;
      if (row.position !== position) await bookmarks.update(row, { position });
    }
  }
};
