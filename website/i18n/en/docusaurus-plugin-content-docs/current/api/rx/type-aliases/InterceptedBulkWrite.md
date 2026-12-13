# InterceptedBulkWrite

```ts
type InterceptedBulkWrite = 'upsert_many' | 'delete_by_ids';
```

Defined in: [packages/rx/src/capture/capture-interceptor.ts:45](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/capture/capture-interceptor.ts#L45)

被拦截的批量写方法。

## Remarks

这个集合随核心的写原语变，所以它归核心——`@aiao/rx-plugin-working-tree` 的
`BulkWriteOperation` 是本类型的**别名**，不是平行的第二份声明。加第四个批量写原语时，
改这里一处，插件侧按操作键的查找表会因穷尽性检查一并变红。
