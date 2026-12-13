# getTableContainer()

```ts
function getTableContainer(table): HTMLElement | undefined;
```

Defined in: [packages/rx-model/src/entity-table/vtable/vtable-compat.ts:40](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-table/vtable/vtable-compat.ts#L40)

获取表格 DOM 容器元素

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`HTMLElement` \| `undefined`

容器元素；VTable 未提供该方法时返回 undefined
