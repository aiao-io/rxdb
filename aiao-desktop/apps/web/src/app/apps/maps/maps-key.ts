import { Service, computed, inject, signal } from '@angular/core';

import { TAB_STORAGE } from '../../services/browser-session-restore';

const STORAGE_KEY = 'maps:carto-key-override';
const CARTO_BASEMAPS_KEY = 'cb1_5ld1_1_3be8c80c0d28678792e8fb3b';

/** Maps 默认使用内置的 CARTO 底图 key，同一标签页的地图窗口共享用户设置的 key。 */
@Service()
export class MapsKey {
  private readonly storage = inject(TAB_STORAGE);
  private readonly stored = signal(this.read());
  readonly value = computed(() => this.stored() || CARTO_BASEMAPS_KEY);
  readonly custom = computed(() => this.stored() !== '');

  /** 更新当前会话的 key，空字符串恢复默认 key。 */
  set(value: string): void {
    this.stored.set(value);
    try {
      this.storage?.setItem(STORAGE_KEY, value);
    } catch {
      // 会话存储拒写时，本页打开的窗口仍使用用户刚输入的 key。
    }
  }

  private read(): string {
    try {
      return this.storage?.getItem(STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  }
}
