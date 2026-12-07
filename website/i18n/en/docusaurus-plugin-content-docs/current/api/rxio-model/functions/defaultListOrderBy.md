# defaultListOrderBy()

```ts
function defaultListOrderBy(metadata): OrderBy<string>[];
```

Defined in: [rxio-model/src/entity-list/manual-order-list.ts:109](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-model/src/entity-list/manual-order-list.ts#L109)

列表未按列排序时的游标排序

## Parameters

| Parameter  | Type                                                                                                                                  | Description                          |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| `metadata` | \| `Pick`&lt;`Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;, `"manualOrder"`&gt; \| `undefined` | 实体元数据；未注册实体为 `undefined` |

## Returns

[`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]

手动排序实体为 `[分组字段… asc, sortOrder asc, id asc]`，其余为 `[id desc]`
