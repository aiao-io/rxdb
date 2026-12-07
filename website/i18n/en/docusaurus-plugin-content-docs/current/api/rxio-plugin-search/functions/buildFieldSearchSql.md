# buildFieldSearchSql()

```ts
function buildFieldSearchSql(opts): string;
```

Defined in: [rxio-plugin-search/src/core/search-engine.ts:104](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-plugin-search/src/core/search-engine.ts#L104)

单字段搜索 SQL。

参数顺序（unnamed `?`）：

1.  `field` — 命中列名（仅作为字符串字面量回写到结果，不参与 SQL 解析）
2.  `snippetLength` — FTS5 snippet 的 token 窗口上限
3.  `matchExpr` — FTS5 MATCH 表达式
4.  `limit`
5.  `offset`

## Parameters

| Parameter         | Type                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------ |
| `opts`            | \{ `field`: `string`; `fieldIndex`: `number`; `primaryKey`: `string`; `sqlTable?`: `string`; `table`: `string`; \} |
| `opts.field`      | `string`                                                                                                           |
| `opts.fieldIndex` | `number`                                                                                                           |
| `opts.primaryKey` | `string`                                                                                                           |
| `opts.sqlTable?`  | `string`                                                                                                           |
| `opts.table`      | `string`                                                                                                           |

## Returns

`string`
