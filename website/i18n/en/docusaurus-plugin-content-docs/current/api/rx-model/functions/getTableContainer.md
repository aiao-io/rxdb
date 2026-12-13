# getTableContainer()

```ts
function getTableContainer(table): HTMLElement | undefined;
```

Defined in: [rx-model/src/entity-table/vtable/vtable-compat.ts:40](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-model/src/entity-table/vtable/vtable-compat.ts#L40)

获取表格 DOM 容器元素

## Parameters

| Parameter | Type           | Description  |
| --------- | -------------- | ------------ |
| `table`   | `ListTableAll` | 目标表格实例 |

## Returns

`HTMLElement` \| `undefined`

容器元素；VTable 未提供该方法时返回 undefined
