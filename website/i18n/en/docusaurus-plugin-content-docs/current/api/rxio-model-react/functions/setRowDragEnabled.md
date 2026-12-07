# setRowDragEnabled()

```ts
function setRowDragEnabled(table, enabled): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-row-move.d.ts:68](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-table/vtable/table-row-move.d.ts#L68)

运行时开关表格的行拖动手柄

## Parameters

| Parameter | Type           | Description                                              |
| --------- | -------------- | -------------------------------------------------------- |
| `table`   | `ListTableAll` | 目标表格实例（建表时需开启 `rowSeriesNumber.dragOrder`） |
| `enabled` | `boolean`      | `false` 时所有行都不显示手柄                             |

## Returns

`void`

## Remarks

只在状态真的变化时重建单元格；手柄的收起依赖 `patchDragIconForReadonlyRows` 已经打过补丁。
