# build_rule_group_join()

```ts
function build_rule_group_join(adapter, entityMetadata, ruleGroup, orderBy?, options?): object;
```

Defined in: [rxio-adapter-sqlite-core/src/query/join\_sql.ts:512](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/join_sql.ts#L512)

计算查询需要的 JOIN 字符串

## Parameters

| Parameter        | Type                                                                                       | Description                                |
| ---------------- | ------------------------------------------------------------------------------------------ | ------------------------------------------ |
| `adapter`        | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)  | 适配器                                     |
| `entityMetadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                               | 要查询的 Entity 的 metadata                |
| `ruleGroup`      | [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md)                                         | 查询条件                                   |
| `orderBy?`       | [`OrderBy`](/api/rxio/interfaces/OrderBy.md)&lt;`string`&gt;[]                             | 排序条件，其中的点号字段同样参与 JOIN 规划 |
| `options?`       | [`RuleGroupJoinOptions`](/api/rxio-adapter-sqlite-core/interfaces/RuleGroupJoinOptions.md) | 子查询 / 递归成员场景下的规划上下文改写    |

## Returns

`object`

JOIN SQL、字段别名映射，以及外键归一化后的 orderBy

### fieldAliasMap

```ts
fieldAliasMap: Map<string, string> = context.fieldAliasMap;
```

### joinSQL

```ts
joinSQL: string;
```

### orderBy

```ts
orderBy: object[] | undefined = normalizedOrderBy;
```

## Remarks

where 与 orderBy 必须共享同一个 JoinContext（SQLC-025）：两侧引用同一关系时才会复用同一个表别名，
否则同一张表被 LEFT JOIN 两次，行数翻倍。orderBy 传入后由返回的 `orderBy` 字段取回归一化结果 ——
`_process_dotted_field` 会就地把外键路径改写成本表列名（`owner.id` → `ownerId`），
这里先浅拷贝再遍历，避免污染调用方传入的 orderBy 数组。
