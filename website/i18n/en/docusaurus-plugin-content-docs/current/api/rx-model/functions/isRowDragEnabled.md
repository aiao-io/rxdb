# isRowDragEnabled()

```ts
function isRowDragEnabled(table): boolean;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-row-move.ts:100](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-row-move.ts#L100)

表格当前是否允许行拖动

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`boolean`

未调用过 [setRowDragEnabled](/api/rx-model/functions/setRowDragEnabled.md) 时为 `true`
