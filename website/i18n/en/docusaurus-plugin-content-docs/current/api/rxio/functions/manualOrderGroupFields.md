# manualOrderGroupFields()

```ts
function manualOrderGroupFields(metadata): readonly string[];
```

Defined in: [rxio/src/sortable/sortable.utils.ts:60](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/sortable/sortable.utils.ts#L60)

手动排序实体的分组字段

## Parameters

| Parameter  | Type                                                                                        | Description |
| ---------- | ------------------------------------------------------------------------------------------- | ----------- |
| `metadata` | `Pick`&lt;[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md), `"manualOrder"`&gt; | 实体元数据  |

## Returns

readonly `string`[]

按声明顺序的分组字段；`manualOrder: true`（整表一条序列）或未启用时为空数组
