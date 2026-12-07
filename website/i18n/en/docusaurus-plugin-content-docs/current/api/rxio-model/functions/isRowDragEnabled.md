# isRowDragEnabled()

```ts
function isRowDragEnabled(table): boolean;
```

Defined in: [rxio-model/src/entity-table/vtable/table-row-move.ts:100](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/table-row-move.ts#L100)

表格当前是否允许行拖动

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`boolean`

未调用过 [setRowDragEnabled](/api/rxio-model/functions/setRowDragEnabled.md) 时为 `true`
