# SqliteChangeErrorPhase

```ts
type SqliteChangeErrorPhase = 'query' | 'process';
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.interface.ts:65](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-core.interface.ts#L65)

变更处理失败的阶段

- `query`：回读变更行失败，这条变更的内容完全未知
- `process`：行已读到，转换或派发实体事件时失败
