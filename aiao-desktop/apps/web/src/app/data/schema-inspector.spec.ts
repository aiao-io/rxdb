import { getEntityMetadata, WorktreeTableSet } from '@aiao/rxdb';
import { sqliteGetTableNameByMetadata } from '@aiao/rxdb-adapter-sqlite-wasm';
import { describe, expect, it, vi } from 'vitest';

import { DesktopFile } from '../disk/desktop-file.entity';
import { adapterInspector } from './desktop-sqlite';
import { SCHEMA_RECORD_KEY } from './schema-version';
import { SystemPreference } from './system-preference.entity';

/** 适配器的只读入口，返回按结果集分组的行。 */
function fakeAdapter(rows: unknown[][][] = [[]]) {
  const adapter = {
    internalQuery: vi.fn<(sql: string, bindings?: unknown[]) => Promise<{ results: { rows: unknown[][] }[] }>>(
      async () => ({ results: rows.map(group => ({ rows: group })) })
    )
  };
  return { adapter, inspector: adapterInspector(adapter as unknown as Parameters<typeof adapterInspector>[0]) };
}

const queriedSql = (adapter: ReturnType<typeof fakeAdapter>['adapter']): string =>
  String(adapter.internalQuery.mock.calls[0][0]);

describe('adapterInspector：包着 sqlite 适配器的只读探测面', () => {
  it('tableName 与适配器建表时用的是同一个物理表名', () => {
    const { inspector } = fakeAdapter();
    const expected = sqliteGetTableNameByMetadata(getEntityMetadata(DesktopFile), WorktreeTableSet.MAIN);
    expect(inspector.tableName(DesktopFile)).toBe(expected);
    expect(inspector.tableName(SystemPreference)).toContain('system_preference');
  });

  it('一次查询返回存在的表和列，缺表不出现在结果中', async () => {
    const { adapter, inspector } = fakeAdapter([
      [
        ['preferences', 'key'],
        ['files', 'id']
      ],
      [
        ['preferences', 'value'],
        ['files', 'name']
      ]
    ]);
    const tables = ['preferences', 'files', 'missing'];
    expect(await inspector.columnsByTable(tables)).toEqual(
      new Map([
        ['preferences', new Set(['key', 'value'])],
        ['files', new Set(['id', 'name'])]
      ])
    );
    expect(adapter.internalQuery).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('pragma_table_info'), tables);
  });

  it('空列表跳过查询，已有表没有列时保留表名', async () => {
    const { adapter, inspector } = fakeAdapter([[['empty', null]]]);
    expect(await inspector.columnsByTable([])).toEqual(new Map());
    expect(adapter.internalQuery).not.toHaveBeenCalled();
    expect(await inspector.columnsByTable(['empty'])).toEqual(new Map([['empty', new Set()]]));
  });

  it('readRecord 按键取版本记录那一行，列名与表名都加引号，键走绑定参数', async () => {
    const { adapter, inspector } = fakeAdapter([[]]);
    await inspector.readRecord();
    const sql = queriedSql(adapter);
    expect(sql).toMatch(/^SELECT "value" FROM ".*system_preference.*" WHERE "key" = \? LIMIT 1$/);
    expect(adapter.internalQuery.mock.calls[0][1]).toEqual([SCHEMA_RECORD_KEY]);
  });

  it('没有这一行时记录是 undefined', async () => {
    const { inspector } = fakeAdapter([[]]);
    expect(await inspector.readRecord()).toBeUndefined();
  });

  it('值列是 JSON 文本：解析成对象交给判定', async () => {
    const record = { version: 3, build: 'abc', upgradedAt: 9 };
    const { inspector } = fakeAdapter([[[JSON.stringify(record)]]]);
    expect(await inspector.readRecord()).toEqual(record);
  });

  it('解析不了的文本原样交出去，由判定归为「版本记录无法解析」', async () => {
    const { inspector } = fakeAdapter([[['{not json']]]);
    expect(await inspector.readRecord()).toBe('{not json');
  });

  it('适配器已经给出非字符串的值（比如已解析的对象）时直接使用', async () => {
    const record = { version: 1 };
    const { inspector } = fakeAdapter([[[record]]]);
    expect(await inspector.readRecord()).toBe(record);
  });
});
