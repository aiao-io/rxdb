# EntityMetadataResolver

```ts
type EntityMetadataResolver = (entity, namespace) => EntityMetadata | undefined;
```

Defined in: [rxio/src/entity/entity-field.utils.ts:191](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-field.utils.ts#L191)

按 `entity` / `namespace` 查找已注册实体元数据。

## Parameters

| Parameter   | Type     |
| ----------- | -------- |
| `entity`    | `string` |
| `namespace` | `string` |

## Returns

[`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) \| `undefined`

## Remarks

返回 `undefined` 表示目标未注册；[describeEntityFields](/api/rxio/functions/describeEntityFields.md) 会因此抛错，
不会退化成猜测主键类型。
