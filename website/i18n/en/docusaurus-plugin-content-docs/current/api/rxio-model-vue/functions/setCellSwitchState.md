# setCellSwitchState()

```ts
function setCellSwitchState(table, col, row, value): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/vtable-compat.d.ts:22](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/vtable-compat.d.ts#L22)

设置 switch/checkbox/radio 单元格视觉状态

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |
| `col`     | `number`       | 列索引       |
| `row`     | `number`       | 行索引       |
| `value`   | `boolean`      | 目标布尔状态 |

## Returns

`void`
