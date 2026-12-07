# ~~Function: extractSystemFields()~~

```ts
function extractSystemFields(metadata): EntityFieldConfig[];
```

Defined in: [rxio/src/entity/entity-field.utils.ts:154](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/entity/entity-field.utils.ts#L154)

## Parameters

| Parameter  | Type                                                         |
| ---------- | ------------------------------------------------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) |

## Returns

[`EntityFieldConfig`](/api/rxio/interfaces/EntityFieldConfig.md)[]

## Deprecated

用 [describeEntityFields](/api/rxio/functions/describeEntityFields.md) 取代：系统字段以 `source: 'system'`
混在同一张表里。本函数把主键硬编码成 `id` / `uuid` / `readonly: true`，
主键叫别的名字或声明成可写时会直接报错。
