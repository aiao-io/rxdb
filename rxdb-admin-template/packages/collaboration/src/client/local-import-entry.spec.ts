import { afterEach, describe, expect, it, vi } from 'vitest';
import { localImportEntry, offerLocalImport } from './local-import-entry.js';

afterEach(() => offerLocalImport(null));

describe('「从本机数据导入…」入口的登记（ADMIN-US-240）', () => {
  it('上下文区给出打开函数时实体页的空态可以调用它，撤下时为 null；同一个函数重复给出不通知', () => {
    const listener = vi.fn();
    const unsubscribe = localImportEntry.subscribe(listener);
    expect(localImportEntry.value).toBeNull();
    const open = vi.fn();
    offerLocalImport(open);
    expect(localImportEntry.value).toBe(open);
    offerLocalImport(open);
    expect(listener).toHaveBeenCalledOnce();
    localImportEntry.value?.();
    expect(open).toHaveBeenCalledOnce();
    offerLocalImport(null);
    expect(localImportEntry.value).toBeNull();
    expect(listener).toHaveBeenCalledTimes(2);
    unsubscribe();
    offerLocalImport(open);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});
