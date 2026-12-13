# getListViewFields()

```ts
function getListViewFields(columns): ListViewField[];
```

Defined in: [packages/rx-model/src/entity-list/list-view.ts:50](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-list/list-view.ts#L50)

从表格列提取可配置字段，排除操作与选择列。

## Parameters

| Parameter | Type                      |
| --------- | ------------------------- |
| `columns` | readonly `ColumnDefine`[] |

## Returns

[`ListViewField`](/api/rx-model/interfaces/ListViewField.md)[]
