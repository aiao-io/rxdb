import { describe, expect, it, vi } from 'vitest';
import { AttentionStore, type AttentionItem, type AttentionStorage } from './attention.js';

/** 内存里的 `localStorage`：按插入顺序列键。 */
class MemoryStorage implements AttentionStorage {
  readonly #items = new Map<string, string>();
  get length() {
    return this.#items.size;
  }
  key(index: number) {
    return [...this.#items.keys()][index] ?? null;
  }
  getItem(key: string) {
    return this.#items.get(key) ?? null;
  }
  setItem(key: string, value: string) {
    this.#items.set(key, value);
  }
  removeItem(key: string) {
    this.#items.delete(key);
  }
}

const space = { userId: 'u1', teamId: 't1', appId: 'assets' };
const item = (id: string, createdAt: number, branchId: string | null = 'b1'): AttentionItem => ({
  id,
  kind: 'diverged',
  branchId,
  createdAt,
  reason: '此分支已分叉',
  ways: ['fork', 'discard-follow']
});

describe('需要处理条目的存储（ADMIN-US-227）', () => {
  it('登记、按产生时间列出、移除', () => {
    const store = new AttentionStore(new MemoryStorage(), space);
    store.register(item('b', 20));
    store.register(item('a', 10, null));
    expect(store.list().map(entry => entry.id)).toEqual(['a', 'b']);
    store.remove('a');
    expect(store.list().map(entry => entry.id)).toEqual(['b']);
  });

  it('同一个标识再登记一次只留一条（取后一次）', () => {
    const store = new AttentionStore(new MemoryStorage(), space);
    store.register(item('a', 10));
    store.register({ ...item('a', 10), reason: '更新后的原因' });
    expect(store.list()).toHaveLength(1);
    expect(store.list()[0].reason).toBe('更新后的原因');
  });

  it('刷新（新建实例）后条目仍在；按 用户 × 空间 隔离', () => {
    const storage = new MemoryStorage();
    new AttentionStore(storage, space).register(item('a', 10));
    expect(new AttentionStore(storage, space).list().map(entry => entry.id)).toEqual(['a']);
    expect(new AttentionStore(storage, { ...space, teamId: 't2' }).list()).toEqual([]);
    expect(new AttentionStore(storage, { ...space, userId: 'u2' }).list()).toEqual([]);
  });

  it('每个条目单独成键：另一个实例交错登记与移除不互相覆盖', () => {
    const storage = new MemoryStorage();
    const first = new AttentionStore(storage, space);
    const second = new AttentionStore(storage, space);
    first.register(item('a', 10));
    second.register(item('b', 20));
    first.remove('a');
    expect(second.list().map(entry => entry.id)).toEqual(['b']);
  });

  it('坏掉的条目不让列表失败：跳过并清掉', () => {
    const storage = new MemoryStorage();
    const store = new AttentionStore(storage, space);
    store.register(item('a', 10));
    storage.setItem(`${store.keyPrefix}broken`, '{not json');
    expect(store.list().map(entry => entry.id)).toEqual(['a']);
    expect(storage.getItem(`${store.keyPrefix}broken`)).toBeNull();
  });

  it('订阅：本实例的登记与移除、其他标签页对本空间条目的改动都会通知；别的空间不通知', () => {
    const storage = new MemoryStorage();
    const events = new EventTarget();
    const store = new AttentionStore(storage, space, events);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.register(item('a', 10));
    store.remove('a');
    expect(listener).toHaveBeenCalledTimes(2);
    const foreign = Object.assign(new Event('storage'), { key: `${store.keyPrefix}x` });
    events.dispatchEvent(foreign);
    expect(listener).toHaveBeenCalledTimes(3);
    const other = Object.assign(new Event('storage'), {
      key: 'admin-collaboration-attention-v1:["u1","t2","assets"]:x'
    });
    events.dispatchEvent(other);
    expect(listener).toHaveBeenCalledTimes(3);
    unsubscribe();
    store.register(item('b', 20));
    expect(listener).toHaveBeenCalledTimes(3);
  });
});
