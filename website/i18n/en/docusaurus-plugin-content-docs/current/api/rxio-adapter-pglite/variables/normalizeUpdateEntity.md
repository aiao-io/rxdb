# normalizeUpdateEntity

```ts
const normalizeUpdateEntity: (metadata, entity) => EntityData;
```

Defined in: [rxio/dist/entity/entity.utils.d.ts:132](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/dist/entity/entity.utils.d.ts#L132)

规范化更新数据并过滤 readonly 字段。

## Parameters

| Parameter  | Type                                                         | Description        |
| ---------- | ------------------------------------------------------------ | ------------------ |
| `metadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md) | 实体元数据         |
| `entity`   | [`EntityData`](/api/rxio/type-aliases/EntityData.md)         | 用户提交的更新数据 |

## Returns

[`EntityData`](/api/rxio/type-aliases/EntityData.md)

以数据库列名为键的可写字段
