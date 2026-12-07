# try_process_relation_flatmap()

```ts
function try_process_relation_flatmap(adapter, context, entityMetadata, strValue, parts): boolean;
```

Defined in: [rxio-adapter-sqlite-core/src/query/join\_sql.ts:86](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/join_sql.ts#L86)

处理关系上的 keyValue 字段

## Parameters

| Parameter        | Type                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| `adapter`        | [`RxDBAdapterSqliteBase`](/api/rxio-adapter-sqlite-core/classes/RxDBAdapterSqliteBase.md) |
| `context`        | [`JoinContext`](/api/rxio-adapter-sqlite-core/interfaces/JoinContext.md)                  |
| `entityMetadata` | [`EntityMetadata`](/api/rxio/type-aliases/EntityMetadata.md)                              |
| `strValue`       | `string`                                                                                  |
| `parts`          | `string`[]                                                                                |

## Returns

`boolean`

## Remarks

**已知限制**：当前实现假定点号仅用于嵌套路径分隔。
如果 keyValue 对象内部的键本身包含点号，此方法将无法正确工作。
详见 query_sql.ts 中 `_try_process_top_level_flatmap` 的文档说明。
