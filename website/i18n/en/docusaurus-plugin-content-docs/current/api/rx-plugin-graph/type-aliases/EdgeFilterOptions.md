# EdgeFilterOptions

```ts
type EdgeFilterOptions = object;
```

Defined in: [packages/rx-plugin-graph/src/graph-repository.interface.ts:36](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-graph/src/graph-repository.interface.ts#L36)

边过滤条件基础接口(无权重、无属性)

## Remarks

当前版本暂不支持复杂查询,仅支持简单的键值匹配
复杂查询请直接使用 SQL 查询边表(\{EntityName\}_edges)
