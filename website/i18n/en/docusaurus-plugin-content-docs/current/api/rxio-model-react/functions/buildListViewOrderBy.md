# buildListViewOrderBy()

```ts
function buildListViewOrderBy(state, metadata): OrderBy<string>[];
```

Defined in: [rxio-model/dist/entity-list/list-view.d.ts:33](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/dist/entity-list/list-view.d.ts#L33)

构造数据库游标排序，分组字段优先，唯一键负责稳定分页。

## Parameters

| Parameter  | Type                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `state`    | [`ListViewState`](/api/rxio-model-react/interfaces/ListViewState.md)                                   |
| `metadata` | \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; \| `undefined` |

## Returns

[`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]
