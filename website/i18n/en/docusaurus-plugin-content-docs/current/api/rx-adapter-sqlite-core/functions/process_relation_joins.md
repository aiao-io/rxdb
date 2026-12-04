# process_relation_joins()

```ts
function process_relation_joins(adapter, context, relations, joinTableName): void;
```

Defined in: [rx-adapter-sqlite-core/src/query/join\_sql.ts:158](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/join_sql.ts#L158)

处理关系字段的 JOIN

## Parameters

| Parameter       | Type                                                                                    |
| --------------- | --------------------------------------------------------------------------------------- |
| `adapter`       | [`RxDBAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `context`       | [`JoinContext`](/api/rx-adapter-sqlite-core/interfaces/JoinContext.md)                  |
| `relations`     | [`RelationPair`](/api/rx-adapter-sqlite-core/interfaces/RelationPair.md)[]              |
| `joinTableName` | `string`                                                                                |

## Returns

`void`
