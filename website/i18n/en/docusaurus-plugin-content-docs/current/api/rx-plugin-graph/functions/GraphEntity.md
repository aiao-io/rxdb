# GraphEntity()

```ts
function GraphEntity(metadataOptions): <T>(target) => T;
```

Defined in: [packages/rx-plugin-graph/src/@GraphEntity.ts:12](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/@GraphEntity.ts#L12)

图实体装饰器
用于将类标记为图结构实体，并处理图特定的元数据, 生成 edges 表等

## Parameters

| Parameter         | Type                                                                   |
| ----------------- | ---------------------------------------------------------------------- |
| `metadataOptions` | [`EntityMetadataOptions`](/api/rx/interfaces/EntityMetadataOptions.md) |

## Returns

&lt;`T`&gt;(`target`) => `T`
