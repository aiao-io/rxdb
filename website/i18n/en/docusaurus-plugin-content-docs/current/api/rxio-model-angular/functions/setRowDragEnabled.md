# setRowDragEnabled()

```ts
function setRowDragEnabled(table, enabled): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-row-move.d.ts:68](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-row-move.d.ts#L68)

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
