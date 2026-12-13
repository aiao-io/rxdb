# FtsExecutor

```ts
type FtsExecutor = (sql, params) => Promise<readonly RawFtsRow[]>;
```

Defined in: [packages/rx-plugin-search/src/core/search-engine.ts:32](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-search/src/core/search-engine.ts#L32)

SQL 执行适配器：接受参数化 SQL 返回 FTS 行。

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `sql`     | `string`             |
| `params`  | readonly `unknown`[] |

## Returns

`Promise`&lt;readonly `RawFtsRow`[]&gt;
