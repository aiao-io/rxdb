# buildExtFilterSql()

```ts
function buildExtFilterSql(dialect, tableName, filters, metadata?): object;
```

Defined in: [packages/rx-plugin-bom/src/resolve/ext-attr.ts:410](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/ext-attr.ts#L410)

生成扩展属性过滤谓词片段（US-519 AC#4）：只生成 SQL，不执行查询。

## Parameters

| Parameter   | Type                                                                               | Description                                                                                                           |
| ----------- | ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| `dialect`   | [`ExtFilterDialect`](/api/rx-plugin-bom/type-aliases/ExtFilterDialect.md)          | 'sqlite'（json_extract）或 'pglite'（jsonb 操作符）                                                                   |
| `tableName` | `string`                                                                           | ext 列所属表的引用文本（如 bomSqlDialectFor(adapter).table('bom_item')）； 传空字符串则列不加表限定（单表查询无歧义） |
| `filters`   | [`ExtFilter`](/api/rx-plugin-bom/interfaces/ExtFilter.md)[]                        | 过滤条件（按序 AND 组合）                                                                                             |
| `metadata?` | `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt; | -                                                                                                                     |

## Returns

`object`

`{ sql }` 谓词片段（每条过滤自带括号）；无过滤时 sql 为空字符串。
查询执行面把片段拼进 WHERE（本模块只生成 SQL，不绑定参数、不执行）

### sql

```ts
sql: string;
```

## Remarks

值以 SQL 字面量内联（与 bom-map.ts 直连 SQL 口径一致），调用前已按 dataType 校验，
不做隐式转换；字符串单引号翻倍转义。
