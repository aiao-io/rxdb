# changeCellValue()

```ts
function changeCellValue(table, col, row, value): void;
```

Defined in: [rxio-model/src/entity-table/vtable/vtable-compat.ts:79](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/src/entity-table/vtable/vtable-compat.ts#L79)

回写单元格值（不触发编辑事件）

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |
| `col`     | `number`       | 列索引       |
| `row`     | `number`       | 行索引       |
| `value`   | `unknown`      | 写入的值     |

## Returns

`void`
