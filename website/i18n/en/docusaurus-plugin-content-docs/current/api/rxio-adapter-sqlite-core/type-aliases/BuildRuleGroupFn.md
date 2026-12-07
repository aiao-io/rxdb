# BuildRuleGroupFn

```ts
type BuildRuleGroupFn = (rg, fam, em?, ad?, queryParams?, scope?) => string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:583](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L583)

`buildRuleGroup` 的函数形态：EXISTS 子查询递归编译 where 时回调它

## Parameters

| Parameter      | Type                                                                                           |
| -------------- | ---------------------------------------------------------------------------------------------- |
| `rg`           | [`RuleGroup`](/api/rxio/type-aliases/RuleGroup.md)                                             |
| `fam`          | `Map`&lt;`string`, `string`&gt;                                                                |
| `em?`          | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                                   |
| `ad?`          | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)      |
| `queryParams?` | [`SQLiteCompatibleType`](/api/rxio-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] |
| `scope?`       | [`RuleScope`](/api/rxio-adapter-sqlite-core/interfaces/RuleScope.md)                           |

## Returns

`string`
