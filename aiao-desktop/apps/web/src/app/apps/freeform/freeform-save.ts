import { signal } from '@angular/core';
import type { PlaitElement } from '@plait/core';

interface BoardChange {
  readonly elements: PlaitElement[];
  readonly committed?: () => void;
}

/** 还没有为哪一次失败拦过关窗。失败的原因可能是任何值（包括 `null` 以外的假值），所以用独有的记号。 */
const NOT_WARNED = Symbol('not-warned');

/** 顺序写入快照。写入中合并后续编辑，失败时留住最新快照。 */
export class FreeformSave {
  private pending: BoardChange | null = null;
  private inFlight = Promise.resolve();
  private warned: unknown = NOT_WARNED;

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

  /**
   * 关窗协商：等正在进行的保存和排队的编辑。仍有写不进去的快照时，第一次关窗拦下（返回 `false`，由窗口提示用户），
   * 对同一次失败再关一次才放弃这些编辑；重试后又失败算新的一次失败，要重新确认。
   */
  async confirmClose(): Promise<boolean> {
    if (await this.whenSaved()) return true;
    const failure = this.failure();
    if (this.warned === failure) return true;
    this.warned = failure;
    return false;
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
