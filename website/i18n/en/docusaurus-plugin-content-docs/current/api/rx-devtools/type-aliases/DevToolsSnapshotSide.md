# DevToolsSnapshotSide

```ts
type DevToolsSnapshotSide = 'meta' | 'file';
```

Defined in: [packages/rx-devtools/src/provider/types.ts:31](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-devtools/src/provider/types.ts#L31)

一条快照记录来自元数据还是文件本体。

## Remarks

「两类缺失」（有元数据无文件 / 有文件无元数据）的判定完全建立在这个字段上：
同一 `logicalPath` 只出现 `meta` 或只出现 `file`，就是一类缺失。
