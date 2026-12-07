# getTableContainer()

```ts
function getTableContainer(table): HTMLElement | undefined;
```

Defined in: [rxio-model/dist/entity-table/vtable/vtable-compat.d.ts:29](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-table/vtable/vtable-compat.d.ts#L29)

获取表格 DOM 容器元素

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`HTMLElement` \| `undefined`

容器元素；VTable 未提供该方法时返回 undefined
