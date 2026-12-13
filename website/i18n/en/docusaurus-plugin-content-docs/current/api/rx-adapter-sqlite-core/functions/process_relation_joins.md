# process_relation_joins()

```ts
function process_relation_joins(adapter, context, relations, joinTableName): void;
```

Defined in: [packages/rx-adapter-sqlite-core/src/query/join\_sql.ts:158](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/query/join_sql.ts#L158)

处理关系字段的 JOIN

## Parameters

| Parameter       | Type                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------- |
| `adapter`       | [`AiaoRxAdapterSqliteBase`](/api/rx-adapter-sqlite-core/classes/AiaoRxAdapterSqliteBase.md) |
| `context`       | [`JoinContext`](/api/rx-adapter-sqlite-core/interfaces/JoinContext.md)                      |
| `relations`     | [`RelationPair`](/api/rx-adapter-sqlite-core/interfaces/RelationPair.md)[]                  |
| `joinTableName` | `string`                                                                                    |

## Returns

`void`
