# QueryCachePendingWriteIds

```ts
type QueryCachePendingWriteIds = () => Promise<ReadonlySet<string>>;
```

Defined in: [rxio/src/repository/query-cache.interface.ts:177](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio/src/repository/query-cache.interface.ts#L177)

查询出站队列此刻占着哪些实体 id。

## Returns

`Promise`&lt;`ReadonlySet`&lt;`string`&gt;&gt;

还没推回远端的那些实体 id

## Remarks

生产实现是 `@aiao/rxio-plugin-sync` 的 `pendingQueryCacheWriteIds`；它读的是 `rxdb_change`，
与出站队列重放的取行条件同源。本类只认这个函数，不认同步插件 —— 缓存仓储不该反向
依赖同步子系统。
