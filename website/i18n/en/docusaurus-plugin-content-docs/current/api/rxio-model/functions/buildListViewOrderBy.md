# buildListViewOrderBy()

```ts
function buildListViewOrderBy(state, metadata): OrderBy<string>[];
```

Defined in: [rxio-model/src/entity-list/list-view.ts:84](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/list-view.ts#L84)

构造数据库游标排序，分组字段优先，唯一键负责稳定分页。

## Parameters

| Parameter  | Type                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------ |
| `state`    | [`ListViewState`](/api/rxio-model/interfaces/ListViewState.md)                                         |
| `metadata` | \| `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; \| `undefined` |

## Returns

[`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]
