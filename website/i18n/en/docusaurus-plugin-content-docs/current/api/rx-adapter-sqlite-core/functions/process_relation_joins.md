# process_relation_joins()

```ts
function process_relation_joins(adapter, context, relations, joinTableName): void;
```

Defined in: [rx-adapter-sqlite-core/src/query/join\_sql.ts:158](https://github.com/aiao-io/rx/blob/3fcb13bc0739ec91a525359d967570d714f42ebe/packages/rx-adapter-sqlite-core/src/query/join_sql.ts#L158)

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
