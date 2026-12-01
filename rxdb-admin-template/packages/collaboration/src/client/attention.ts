/**
 * 需要处理的条目（ADMIN-US-227）：只有本机知道的事实（分叉、结果不确定的请求等）按 用户 × 空间 记在本机，刷新后仍在。
 *
 * @remarks
 * 每个条目单独成键（`<前缀><条目标识>`），多个标签页交错登记与移除不互相覆盖；其他标签页的改动经 `storage` 事件跟随。
 * 本故事只定义最小形状并持有存储；条目卡片、动作、形状扩展与其余类型的登记随 ADMIN-US-232 接入。阶段 1 只有 ADMIN-US-230
 * 登记的分叉条目。
 */

/** 条目类型；之后的故事在这里追加（`uncertain`、`merged`、`local-copy` 等）。 */
export type AttentionKind = 'diverged';

/** 一个需要处理的条目。 */
export interface AttentionItem {
  /** 条目标识，同一标识只留一条 */
  readonly id: string;
  /** 类型 */
  readonly kind: AttentionKind;
  /** 所在分支；不带分支的条目不拦任何操作 */
  readonly branchId: string | null;
  /** 产生时间（毫秒） */
  readonly createdAt: number;
  /** 原因（中文原文，显示前经 `tx()`） */
  readonly reason: string;
  /** 原因里的参数（`{v0}` 等），登记时记下的数量 */
  readonly values?: Readonly<Record<string, number>>;
  /** 出路：可执行的动作标识（`attention-action` 的 `data-action`） */
  readonly ways: readonly string[];
}

/** 条目所属的空间：用户 × 团队 × 应用。 */
export interface AttentionScope {
  readonly userId: string;
  readonly teamId: string;
  readonly appId: string;
}

/** 条目用的键值存储（浏览器里是 `localStorage`）。 */
export type AttentionStorage = Pick<Storage, 'getItem' | 'setItem' | 'removeItem' | 'key' | 'length'>;

const storagePrefix = 'admin-collaboration-attention-v1:';

/** 一个空间的需要处理条目。 */
export class AttentionStore {
  readonly #listeners = new Set<() => void>();
  readonly #storage: AttentionStorage;
  readonly #events: EventTarget | undefined;
  /** 本空间条目键的公共前缀 */
  readonly keyPrefix: string;

  /**
   * @param storage - 键值存储
   * @param scope - 用户 × 团队 × 应用
   * @param events - 派发 `storage` 事件的对象（浏览器里是 `window`）；不传则不跟随其他标签页
   */
  constructor(storage: AttentionStorage, scope: AttentionScope, events?: EventTarget) {
    this.#storage = storage;
    this.#events = events;
    this.keyPrefix = `${storagePrefix}${JSON.stringify([scope.userId, scope.teamId, scope.appId])}:`;
  }

  /**
   * 当前条目，按产生时间排列；读不出来的条目跳过并清掉。
   *
   * @returns 条目列表（数量即需要处理数）
   */
  list(): AttentionItem[] {
    const items: AttentionItem[] = [];
    for (const key of this.#ownKeys()) {
      const item = this.#read(key);
      if (item) items.push(item);
      else this.#storage.removeItem(key);
    }
    return items.sort((a, b) => a.createdAt - b.createdAt || a.id.localeCompare(b.id));
  }

  /**
   * 登记一个条目；同一标识已有时以这一次为准。
   *
   * @param item - 条目
   */
  register(item: AttentionItem): void {
    this.#storage.setItem(this.keyPrefix + item.id, JSON.stringify(item));
    this.#emit();
  }

  /**
   * 移除一个条目；没有时什么也不做。
   *
   * @param id - 条目标识
   */
  remove(id: string): void {
    this.#storage.removeItem(this.keyPrefix + id);
    this.#emit();
  }

  /**
   * 订阅条目变化：本实例的登记与移除，以及其他标签页对本空间条目的改动。
   *
   * @param listener - 变化时调用
   * @returns 取消订阅
   */
  subscribe(listener: () => void): () => void {
    this.#listeners.add(listener);
    const follow = (event: Event) => {
      const key = (event as StorageEvent).key;
      // key 为 null 是整个存储被清空，同样要重读
      if (key === null || key.startsWith(this.keyPrefix)) listener();
    };
    this.#events?.addEventListener('storage', follow);
    return () => {
      this.#listeners.delete(listener);
      this.#events?.removeEventListener('storage', follow);
    };
  }

  #ownKeys(): string[] {
    const keys: string[] = [];
    for (let index = 0; index < this.#storage.length; index++) {
      const key = this.#storage.key(index);
      if (key?.startsWith(this.keyPrefix)) keys.push(key);
    }
    return keys;
  }

  #read(key: string): AttentionItem | undefined {
    try {
      const value = JSON.parse(this.#storage.getItem(key) ?? 'null') as AttentionItem | null;
      return value && typeof value.id === 'string' && typeof value.createdAt === 'number' ? value : undefined;
    } catch {
      return undefined;
    }
  }

  #emit(): void {
    for (const listener of this.#listeners) listener();
  }
}
