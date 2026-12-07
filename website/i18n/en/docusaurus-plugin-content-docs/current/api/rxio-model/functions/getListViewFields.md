# getListViewFields()

```ts
function getListViewFields(columns): ListViewField[];
```

Defined in: [rxio-model/src/entity-list/list-view.ts:50](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view.ts#L50)

从表格列提取可配置字段，排除操作与选择列。

## Parameters

| Parameter | Type                      |
| --------- | ------------------------- |
| `columns` | readonly `ColumnDefine`[] |

## Returns

[`ListViewField`](/api/rxio-model/interfaces/ListViewField.md)[]
