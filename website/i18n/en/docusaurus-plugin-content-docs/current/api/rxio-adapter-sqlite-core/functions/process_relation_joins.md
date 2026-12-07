# process_relation_joins()

```ts
function process_relation_joins(adapter, context, relations, joinTableName): void;
```

Defined in: [rxio-adapter-sqlite-core/src/query/join\_sql.ts:158](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/join_sql.ts#L158)

处理关系字段的 JOIN

## Parameters

| Parameter       | Type                                                                                      |
| --------------- | ----------------------------------------------------------------------------------------- |
| `adapter`       | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `context`       | [`JoinContext`](/api/rxio-adapter-sqlite-core/interfaces/JoinContext.md)                  |
| `relations`     | [`RelationPair`](/api/rxio-adapter-sqlite-core/interfaces/RelationPair.md)[]              |
| `joinTableName` | `string`                                                                                  |

## Returns

`void`
