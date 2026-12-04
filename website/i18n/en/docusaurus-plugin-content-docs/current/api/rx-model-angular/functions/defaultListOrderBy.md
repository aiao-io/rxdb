# defaultListOrderBy()

```ts
function defaultListOrderBy(metadata): OrderBy<string>[];
```

Defined in: [rx-model/dist/entity-list/manual-order-list.d.ts:64](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-model/dist/entity-list/manual-order-list.d.ts#L64)

列表未按列排序时的游标排序

## Parameters

| Parameter  | Type                                                                                                                                | Description                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `metadata` | \| `Pick`&lt;`Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt;, `"manualOrder"`&gt; \| `undefined` | 实体元数据；未注册实体为 `undefined` |

## Returns

[`OrderBy`](/api/rx/interfaces/OrderBy.md)&lt;`string`&gt;[]

手动排序实体为 `[分组字段… asc, sortOrder asc, id asc]`，其余为 `[id desc]`
