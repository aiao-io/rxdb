# GraphEntity()

```ts
function GraphEntity(metadataOptions): <T>(target) => T;
```

Defined in: [rxio-plugin-graph/src/@GraphEntity.ts:12](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/rxio-plugin-graph/src/@GraphEntity.ts#L12)

图实体装饰器
用于将类标记为图结构实体，并处理图特定的元数据, 生成 edges 表等

## Parameters

| Parameter         | Type                                                                     |
| ----------------- | ------------------------------------------------------------------------ |
| `metadataOptions` | [`EntityMetadataOptions`](/api/rxio/interfaces/EntityMetadataOptions.md) |

## Returns

&lt;`T`&gt;(`target`) => `T`
