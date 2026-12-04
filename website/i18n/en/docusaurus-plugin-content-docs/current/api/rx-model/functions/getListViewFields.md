# getListViewFields()

```ts
function getListViewFields(columns): ListViewField[];
```

Defined in: [rx-model/src/entity-list/list-view.ts:50](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/src/entity-list/list-view.ts#L50)

从表格列提取可配置字段，排除操作与选择列。

## Parameters

| Parameter | Type                      |
| --------- | ------------------------- |
| `columns` | readonly `ColumnDefine`[] |

## Returns

[`ListViewField`](/api/rx-model/interfaces/ListViewField.md)[]
