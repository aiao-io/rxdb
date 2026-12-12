# GraphEntity()

```ts
function GraphEntity(metadataOptions): <T>(target) => T;
```

Defined in: [rx-plugin-graph/src/@GraphEntity.ts:12](https://github.com/aiao-io/rx/blob/9d98c945a60cab04c5f04732ff4c6190622cb0ee/packages/rx-plugin-graph/src/%40GraphEntity.ts#L12)

图实体装饰器
用于将类标记为图结构实体，并处理图特定的元数据, 生成 edges 表等

## Parameters

| Parameter         | Type                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| `metadataOptions` | [`EntityMetadataOptions`](/api/rx/interfaces/EntityMetadataOptions.md) |

## Returns

&lt;`T`&gt;(`target`) => `T`
