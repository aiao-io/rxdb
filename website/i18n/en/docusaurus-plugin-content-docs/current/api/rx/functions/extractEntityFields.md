# ~~Function: extractEntityFields()~~

```ts
function extractEntityFields(metadata): EntityFieldConfig[];
```

Defined in: [rx/src/entity/entity-field.utils.ts:125](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-field.utils.ts#L125)

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

[`EntityFieldConfig`](/api/rx/interfaces/EntityFieldConfig.md)[]

## Deprecated

用 [describeEntityFields](/api/rx/functions/describeEntityFields.md) 取代。本函数看不见 `1:m` / `m:n` 关系，
也不输出 `encrypted` / `format` / `sortable` / `searchable`。
