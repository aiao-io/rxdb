export const STORE_CATEGORIES = [
  { id: 'create', icon: 'g-compose' },
  { id: 'work', icon: 'g-folder-g' },
  { id: 'play', icon: 'g-play' },
  { id: 'develop', icon: 'g-desktop' }
] as const;

export const STORE_SECTIONS = [
  { id: 'discover', icon: 'g-star' },
  ...STORE_CATEGORIES,
  { id: 'categories', icon: 'g-grid' },
  { id: 'updates', icon: 'g-download' }
] as const;

export type StoreCategory = (typeof STORE_CATEGORIES)[number]['id'];
export type DemoSection = (typeof STORE_SECTIONS)[number]['id'];
export type StoreSection = DemoSection | 'approved';
