# preserveActionsColumnWidthOnResize()

```ts
function preserveActionsColumnWidthOnResize(table): void;
```

Defined in: [packages/rx-model/src/entity-table/vtable/table-operations.ts:127](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/table-operations.ts#L127)

手动调整数据列时保持操作列的当前内容宽度，避免 autoFillWidth 重新分配冻结列。

## Parameters

| Parameter | Type           |
| --------- | -------------- |
| `table`   | `ListTableAll` |

## Returns

`void`
