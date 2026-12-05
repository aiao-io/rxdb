import type { DesktopAppDefinition, DesktopAppRegistry } from '../../services/desktop-apps';
import { type CuratedListing, STORE_LISTINGS } from './app-store-listings';

export type StoreApp = CuratedListing & { readonly app: Exclude<DesktopAppDefinition, { kind: 'system' }> };

export function installedStoreApps(registry: DesktopAppRegistry): readonly StoreApp[] {
  return STORE_LISTINGS.flatMap(listing => {
    const app = registry[listing.id];
    if (!app?.load || app.kind === 'system' || !app.showInApplications) return [];
    return [{ ...listing, app }];
  });
}

/** 按条目文字（名称、摘要、来源拼起来）过滤目录条目；查询为空时保留原列表。 */
export const filterCatalog = <T>(items: readonly T[], text: (item: T) => string, query: string): readonly T[] => {
  const normalized = query.trim().toLocaleLowerCase();
  if (!normalized) return items;
  return items.filter(item => text(item).toLocaleLowerCase().includes(normalized));
};
