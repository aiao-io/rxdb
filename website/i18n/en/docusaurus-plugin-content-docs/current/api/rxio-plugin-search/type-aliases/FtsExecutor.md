# FtsExecutor

```ts
type FtsExecutor = (sql, params) => Promise<readonly RawFtsRow[]>;
```

Defined in: [rxio-plugin-search/src/core/search-engine.ts:32](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-plugin-search/src/core/search-engine.ts#L32)

SQL 执行适配器：接受参数化 SQL 返回 FTS 行。

## Parameters

| Parameter | Type                 |
| --------- | -------------------- |
| `sql`     | `string`             |
| `params`  | readonly `unknown`[] |

## Returns

`Promise`&lt;readonly `RawFtsRow`[]&gt;
