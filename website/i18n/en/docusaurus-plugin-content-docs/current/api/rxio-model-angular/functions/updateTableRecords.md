# updateTableRecords()

```ts
function updateTableRecords(table, records, prevColumns, newColumns): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L60)

更新表格数据并恢复列宽（按 field 名匹配，容忍列增删）

## Parameters

| Parameter     | Type                                                                             | Description                    |
| ------------- | -------------------------------------------------------------------------------- | ------------------------------ |
| `table`       | `ListTableAll`                                                                   | 目标表格实例                   |
| `records`     | [`EntityTableRecord`](/api/rxio-model-angular/interfaces/EntityTableRecord.md)[] | 更新后的行数据                 |
| `prevColumns` | `ColumnsDefine` \| `undefined`                                                   | 更新前的列定义，用于读取旧列宽 |
| `newColumns`  | `ColumnsDefine` \| `undefined`                                                   | 更新后的列定义                 |

## Returns

`void`
