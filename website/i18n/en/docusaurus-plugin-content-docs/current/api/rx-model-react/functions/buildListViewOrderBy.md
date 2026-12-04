# buildListViewOrderBy()

```ts
function buildListViewOrderBy(state, metadata): OrderBy<string>[];
```

Defined in: packages/rx-model/dist/entity-list/list-view.d.ts:33

Builds the database cursor ordering, with grouping fields first and a unique key ensuring stable pagination.

## Parameters

| Parameter  | Type                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------- |
| `state`    | [`ListViewState`](../interfaces/ListViewState.md)                                                     |
| `metadata` | \| `Readonly`&lt;[`EntityMetadataType`](../../rx/interfaces/EntityMetadataType.md)&gt; \| `undefined` |

## Returns

[`OrderBy`](../../rx/interfaces/OrderBy.md)&lt;`string`&gt;[]
