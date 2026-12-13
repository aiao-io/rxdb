# EntityWriteConflictChoice

```ts
type EntityWriteConflictChoice = 'current' | 'mine';
```

Defined in: [packages/rx-model/src/entity-detail/write-conflict.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-model/src/entity-detail/write-conflict.ts#L38)

冲突字段上的选择：`current` 保留库里此刻的值，`mine` 使用我的修改
