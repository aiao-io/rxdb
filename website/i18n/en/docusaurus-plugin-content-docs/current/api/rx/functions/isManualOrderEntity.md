# isManualOrderEntity()

```ts
function isManualOrderEntity(metadata): boolean;
```

Defined in: [packages/rx/src/sortable/sortable.utils.ts:51](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/sortable/sortable.utils.ts#L51)

实体是否启用了手动排序

## Parameters

| Parameter  | Type                                                                                      | Description |
| ---------- | ----------------------------------------------------------------------------------------- | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md), `"manualOrder"`&gt; | 实体元数据  |

## Returns

`boolean`

声明了 `manualOrder: true` 或 `manualOrder: { groupBy }` 时为 `true`
