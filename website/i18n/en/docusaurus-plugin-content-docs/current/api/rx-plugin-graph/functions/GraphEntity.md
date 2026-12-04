# GraphEntity()

```ts
function GraphEntity(metadataOptions): <T>(target) => T;
```

Defined in: [rx-plugin-graph/src/@GraphEntity.ts:12](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/rx-plugin-graph/src/@GraphEntity.ts#L12)

图实体装饰器
用于将类标记为图结构实体，并处理图特定的元数据, 生成 edges 表等

## Parameters

| Parameter         | Type                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| `metadataOptions` | [`EntityMetadataOptions`](/api/rx/interfaces/EntityMetadataOptions.md) |

## Returns

&lt;`T`&gt;(`target`) => `T`
