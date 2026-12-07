# collectReorderedIds()

```ts
function collectReorderedIds(table, idField): string[];
```

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:51](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L51)

收集拖拽排序后的非只读行 ID 列表

## Parameters

| Parameter | Type           | Description    |
| --------- | -------------- | -------------- |
| `table`   | `ListTableAll` | 目标表格实例   |
| `idField` | `string`       | 记录 ID 字段名 |

## Returns

`string`[]

按当前行顺序排列的非只读行 ID
