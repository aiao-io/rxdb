# EntityMetadataFeatures

Defined in: [rxio/src/entity/entity-options.interface.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio/src/entity/entity-options.interface.ts#L32)

EntityMetadata 扩展特性

## Remarks

核心不内置任何具体特性——`tree` 由 `@aiao/rxio-plugin-tree`、`graph` 由
`@aiao/rxio-plugin-graph` 各自经 `declare module '@aiao/rxio'` 挂上来。
索引签名是这条扩展路径的落点：没装对应插件的应用，元数据上连字段名都不该出现。

## Indexable

```ts
[name: string]: unknown
```
