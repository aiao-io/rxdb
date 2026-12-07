# isRowDragEnabled()

```ts
function isRowDragEnabled(table): boolean;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-row-move.d.ts:75](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-row-move.d.ts#L75)

表格当前是否允许行拖动

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`boolean`

未调用过 [setRowDragEnabled](/api/rxio-model-angular/functions/setRowDragEnabled.md) 时为 `true`
