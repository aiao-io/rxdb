import { Service, inject, signal } from '@angular/core';

import { TAB_STORAGE } from '../../services/browser-session-restore';

const STORAGE_KEY = 'maps:carto-key';

/** 用户提供的 CARTO 底图 key 在同一标签页的地图窗口之间共享。 */
@Service()
export class MapsKey {
  private readonly storage = inject(TAB_STORAGE);
  private readonly stored = signal(this.read());
  readonly value = this.stored.asReadonly();

  /** 更新当前会话的 key，空字符串清除已设置的 key。 */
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
