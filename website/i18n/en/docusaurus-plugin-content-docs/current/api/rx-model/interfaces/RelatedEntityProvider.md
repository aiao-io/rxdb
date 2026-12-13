# RelatedEntityProvider()

Defined in: [packages/rx-model/src/entity-form/interfaces.ts:110](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/interfaces.ts#L110)

关联实体数据提供者

## Remarks

根据实体名（与可选命名空间）返回可选的关联实体列表

```ts
RelatedEntityProvider(entityName, namespace?): RelatedEntityItem[];
```

Defined in: [packages/rx-model/src/entity-form/interfaces.ts:112](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-form/interfaces.ts#L112)

按实体名（与可选命名空间）取得可关联实体条目

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `entityName` | `string` |
| `namespace?` | `string` |

## Returns

[`RelatedEntityItem`](/api/rx-model/interfaces/RelatedEntityItem.md)[]
