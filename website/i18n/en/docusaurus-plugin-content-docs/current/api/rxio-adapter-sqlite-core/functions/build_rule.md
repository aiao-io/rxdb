# build_rule()

```ts
function build_rule(rule, fieldAliasMap, entityMetadata?, adapter?, buildRuleGroupFn?, params?, scope?): string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:636](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L636)

生成 rule sql 查询条件

## Parameters

| Parameter           | Type                                                                                           | Default value     | Description                                         |
| ------------------- | ---------------------------------------------------------------------------------------------- | ----------------- | --------------------------------------------------- |
| `rule`              | `QueryRule`                                                                                    | `undefined`       | 规则对象                                            |
| `fieldAliasMap`     | `Map`&lt;`string`, `string`&gt;                                                                | `undefined`       | 字段别名映射                                        |
| `entityMetadata?`   | `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt;           | `undefined`       | 实体元数据                                          |
| `adapter?`          | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)      | `undefined`       | SQLite 适配器实例（可选，用于 EXISTS 查询）         |
| `buildRuleGroupFn?` | [`BuildRuleGroupFn`](/api/rxio-adapter-sqlite-core/type-aliases/BuildRuleGroupFn.md)           | `undefined`       | buildRuleGroup 函数引用（可选，用于 EXISTS 子查询） |
| `params?`           | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] | `undefined`       | bigint/binary 查询参数收集器                        |
| `scope?`            | [`RuleScope`](/api/rxio-adapter-sqlite-core/interfaces/RuleScope.md)                           | `MAIN_RULE_SCOPE` | 规则所在的查询层，缺省是顶层主表 `_`                |

## Returns

`string`

SQL 条件字符串
