# RelatedEntityProvider()

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:99](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/interfaces.d.ts#L99)

关联实体数据提供者

## Remarks

根据实体名（与可选命名空间）返回可选的关联实体列表

```ts
RelatedEntityProvider(entityName, namespace?): RelatedEntityItem[];
```

Defined in: [rxio-model/dist/entity-form/interfaces.d.ts:101](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-model/dist/entity-form/interfaces.d.ts#L101)

按实体名（与可选命名空间）取得可关联实体条目

## Parameters

| Parameter    | Type     |
| ------------ | -------- |
| `entityName` | `string` |
| `namespace?` | `string` |

## Returns

[`RelatedEntityItem`](/api/rxio-model-angular/interfaces/RelatedEntityItem.md)[]
