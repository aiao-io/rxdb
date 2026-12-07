# manualOrderGroupFields()

```ts
function manualOrderGroupFields(metadata): readonly string[];
```

Defined in: [rxio/src/sortable/sortable.utils.ts:60](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/sortable/sortable.utils.ts#L60)

手动排序实体的分组字段

## Parameters

| Parameter  | Type                                                                                        | Description |
| ---------- | ------------------------------------------------------------------------------------------- | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"manualOrder"`&gt; | 实体元数据  |

## Returns

readonly `string`[]

按声明顺序的分组字段；`manualOrder: true`（整表一条序列）或未启用时为空数组
