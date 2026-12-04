# isRowDragEnabled()

```ts
function isRowDragEnabled(table): boolean;
```

Defined in: [rx-model/dist/entity-table/vtable/table-row-move.d.ts:75](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-table/vtable/table-row-move.d.ts#L75)

表格当前是否允许行拖动

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`boolean`

未调用过 [setRowDragEnabled](/api/rx-model-angular/functions/setRowDragEnabled.md) 时为 `true`
