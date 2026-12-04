# buildListViewOrderBy()

```ts
function buildListViewOrderBy(state, metadata): OrderBy<string>[];
```

Defined in: [rx-model/dist/entity-list/list-view.d.ts:33](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/list-view.d.ts#L33)

构造数据库游标排序，分组字段优先，唯一键负责稳定分页。

## Parameters

| Parameter  | Type                                                                                                 |
| ---------- | ---------------------------------------------------------------------------------------------------- |
| `state`    | [`ListViewState`](/api/rx-model-react/interfaces/ListViewState.md)                                   |
| `metadata` | \| `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt; \| `undefined` |

## Returns

[`OrderBy`](/api/rx/interfaces/OrderBy.md)&lt;`string`&gt;[]
