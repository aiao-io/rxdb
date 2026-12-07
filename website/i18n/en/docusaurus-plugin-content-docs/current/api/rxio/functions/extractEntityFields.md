# ~~Function: extractEntityFields()~~

```ts
function extractEntityFields(metadata): EntityFieldConfig[];
```

Defined in: [rxio/src/entity/entity-field.utils.ts:125](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L125)

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |

## Returns

[`EntityFieldConfig`](/api/rxio/interfaces/EntityFieldConfig.md)[]

## Deprecated

用 [describeEntityFields](/api/rxio/functions/describeEntityFields.md) 取代。本函数看不见 `1:m` / `m:n` 关系，
也不输出 `encrypted` / `format` / `sortable` / `searchable`。
