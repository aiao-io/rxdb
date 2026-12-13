# EntityMetadataResolver

```ts
type EntityMetadataResolver = (entity, namespace) => EntityMetadata | undefined;
```

Defined in: [rx/src/entity/entity-field.utils.ts:191](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx/src/entity/entity-field.utils.ts#L191)

按 `entity` / `namespace` 查找已注册实体元数据。

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

## Returns

[`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) \| `undefined`

## Remarks

返回 `undefined` 表示目标未注册；[describeEntityFields](/api/rx/functions/describeEntityFields.md) 会因此抛错，
不会退化成猜测主键类型。
