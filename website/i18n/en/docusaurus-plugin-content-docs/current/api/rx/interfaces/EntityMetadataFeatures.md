# EntityMetadataFeatures

Defined in: [packages/rx/src/entity/entity-options.interface.ts:33](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/entity/entity-options.interface.ts#L33)

EntityMetadata 扩展特性

## Remarks

核心不内置任何具体特性——`tree` 由 `@aiao/rx-plugin-tree`、`graph` 由
`@aiao/rx-plugin-graph` 各自经 `declare module '@aiao/rx'` 挂上来。
索引签名是这条扩展路径的落点：没装对应插件的应用，元数据上连字段名都不该出现。

## Indexable

```ts
[name: string]: unknown
```
