import { AiaoRxAdapterSqlite } from '@aiao/rx-adapter-sqlite-wasm';
import { describe, expect, it } from 'vitest';

import { loadDesktopSqlite } from './desktop-database';
import { DesktopSqliteAdapter, requireSqliteAdapter } from './desktop-sqlite';

describe('loadDesktopSqlite：适配器边界按需加载（ADESK-US-132 AC15）', () => {
  it('第一次调用取回边界模块，之后复用同一个 Promise', async () => {
    const first = loadDesktopSqlite();
    expect(loadDesktopSqlite()).toBe(first);
    const module = await first;
    expect(module.DesktopSqliteAdapter).toBe(DesktopSqliteAdapter);
    expect(module.requireSqliteAdapter).toBe(requireSqliteAdapter);
  });
});

describe('requireSqliteAdapter：备份、探测与 PRAGMA 读取只接受 sqlite-wasm 适配器', () => {
  it('是 sqlite-wasm 适配器时原样返回', () => {
    const adapter = Object.create(AiaoRxAdapterSqlite.prototype) as AiaoRxAdapterSqlite;
    expect(requireSqliteAdapter(adapter, 'unused')).toBe(adapter);
  });

  it('不是 sqlite-wasm 适配器时按调用方给的文案抛错', () => {
    expect(() => requireSqliteAdapter({}, 'The local database adapter is unavailable')).toThrow(
      'The local database adapter is unavailable'
    );
    expect(() => requireSqliteAdapter(undefined, '桌面的本地适配器不是 sqlite-wasm')).toThrow(
      '桌面的本地适配器不是 sqlite-wasm'
    );
  });
});
