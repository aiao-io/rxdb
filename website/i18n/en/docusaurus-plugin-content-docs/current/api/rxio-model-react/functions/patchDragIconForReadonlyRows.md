# patchDragIconForReadonlyRows()

```ts
function patchDragIconForReadonlyRows(table): void;
```

Defined in: [rxio-model/dist/entity-table/vtable/table-operations.d.ts:13](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/table-operations.d.ts#L13)

HACK: VTable 不提供禁用特定行拖拽的 API，通过 monkey-patch 内部属性实现

只读行、新增行不给手柄；`setRowDragEnabled(table, false)` 之后所有行都不给。

TODO(vtable-upstream): 跟踪 VTable 上游 API，一旦提供 per-row dragOrder 配置即可移除此 hack

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`void`

## See

https://github.com/AgoraIO/vtable/issues — 搜索 "drag order per row"
