# shouldUsePreparedStatementPath()

```ts
function shouldUsePreparedStatementPath(sql): boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/execute-sql.utils.ts:34](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/execute-sql.utils.ts#L34)

判断是否应当走 prepared statement 路径（而非批量 exec）。

满足全部条件才返回 true：

- 是单条语句（normalize 后不含 `;`）
- 是 SELECT/EXPLAIN，或 DML 含 RETURNING 子句（需要返回结果集）

多语句 / 纯 DML 走 exec 路径，避免 prepare 的额外开销。

## Parameters

| Parameter | Type     |
| --------- | -------- |
| `sql`     | `string` |

## Returns

`boolean`
