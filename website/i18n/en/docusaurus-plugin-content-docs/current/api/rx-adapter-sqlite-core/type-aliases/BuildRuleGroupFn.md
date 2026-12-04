# BuildRuleGroupFn

```ts
type BuildRuleGroupFn = (rg, fam, em?, ad?, queryParams?, scope?) => string;
```

Defined in: [rx-adapter-sqlite-core/src/query/query\_sql.utils.ts:583](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/query_sql.utils.ts#L583)

`buildRuleGroup` 的函数形态：EXISTS 子查询递归编译 where 时回调它

## Parameters

| Parameter      | Type                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------- |
| `rg`           | [`RuleGroup`](/api/rx/type-aliases/RuleGroup.md)                                             |
| `fam`          | `Map`&lt;`string`, `string`&gt;                                                              |
| `em?`          | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                   |
| `ad?`          | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md)      |
| `queryParams?` | [`SQLiteCompatibleType`](/api/rx-adapter-sqlite-core/type-aliases/SQLiteCompatibleType.md)[] |
| `scope?`       | [`RuleScope`](/api/rx-adapter-sqlite-core/interfaces/RuleScope.md)                           |

## Returns

`string`
