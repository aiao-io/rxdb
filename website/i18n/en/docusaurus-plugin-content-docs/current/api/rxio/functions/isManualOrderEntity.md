# isManualOrderEntity()

```ts
function isManualOrderEntity(metadata): boolean;
```

Defined in: [rxio/src/sortable/sortable.utils.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sortable/sortable.utils.ts#L51)

实体是否启用了手动排序

## Parameters

| Parameter  | Type                                                                                        | Description |
| ---------- | ------------------------------------------------------------------------------------------- | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"manualOrder"`&gt; | 实体元数据  |

## Returns

`boolean`

声明了 `manualOrder: true` 或 `manualOrder: { groupBy }` 时为 `true`
