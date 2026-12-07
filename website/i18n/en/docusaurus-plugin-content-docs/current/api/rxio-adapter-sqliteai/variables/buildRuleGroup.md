# buildRuleGroup

```ts
const buildRuleGroup: <RG>(ruleGroup, fieldAliasMap?, entityMetadata?, adapter?, params?, scope?) => string;
```

Defined in: [rxio-adapter-sqlite-core/dist/query/query\_sql.d.ts:47](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/dist/query/query_sql.d.ts#L47)

生成 ruleGroup sql 查询条件

## Type Parameters

| Type Parameter                                                                                         |
| ------------------------------------------------------------------------------------------------------ |
| <a id="type-parameter-__typerg"></a> `RG` _extends_ [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md) |

## Parameters

| Parameter         | Type                                                                                           | Description                                                                           |
| ----------------- | ---------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `ruleGroup`       | `RG`                                                                                           | 规则组对象                                                                            |
| `fieldAliasMap?`  | `Map`&lt;`string`, `string`&gt;                                                                | 字段别名映射                                                                          |
| `entityMetadata?` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                   | 实体元数据（可选）                                                                    |
| `adapter?`        | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-wa-sqlite/interfaces/RxDBAdapterSqliteBase.md)     | SQLite 适配器实例（可选，用于 EXISTS 查询）                                           |
| `params?`         | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] | bigint/binary 查询参数收集器                                                          |
| `scope?`          | [`RuleScope`](/api/rxio-adapter-sqlite-core/interfaces/RuleScope.md)                           | 规则所在的查询层，缺省是顶层主表 `_`（树查询的递归成员、EXISTS 子查询各传自己的别名） |

## Returns

`string`

SQL 条件字符串
