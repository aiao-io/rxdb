import { signal } from '@angular/core';
import type { PlaitElement } from '@plait/core';

interface BoardChange {
  readonly elements: PlaitElement[];
  readonly committed?: () => void;
}

/** 顺序写入快照。写入中合并后续编辑，失败时留住最新快照。 */
export class FreeformSave {
  private pending: BoardChange | null = null;
  private inFlight = Promise.resolve();

  readonly saving = signal(false);
  readonly failure = signal<unknown>(null);

  constructor(private readonly write: (elements: PlaitElement[]) => Promise<unknown>) {}

  async capture(elements: PlaitElement[]): Promise<void> {
    this.pending = { elements };
    if (this.failure() === null) await this.retry();
  }

  clear(committed: () => void): Promise<void> {
    this.pending = { elements: [], committed };
    return this.retry();
  }

  retry(): Promise<void> {
    if (!this.saving() && this.pending) this.inFlight = this.flush();
    return this.inFlight;
  }

  /** 等待正在进行的保存和排队的编辑，返回是否写入成功。 */
  async whenSaved(): Promise<boolean> {
    await this.inFlight;
    return this.failure() === null;
  }

  private async flush(): Promise<void> {
    this.saving.set(true);
    this.failure.set(null);
    try {
      while (this.pending) {
        const change = this.pending;
        this.pending = null;
        if (!(await this.persist(change))) break;
      }
    } finally {
      this.saving.set(false);
    }
  }

  private async persist(change: BoardChange): Promise<boolean> {
    try {
      await this.write(change.elements);
    } catch (error) {
      this.pending ??= change;
      this.failure.set(error);
      return false;
    }
    change.committed?.();
    return true;
  }
}
