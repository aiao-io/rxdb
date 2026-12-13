# resolve_column_name()

```ts
function resolve_column_name(fieldName, entityMetadata?): string;
```

Defined in: [packages/rx-adapter-sqlite-core/src/query/query\_sql.utils.ts:241](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/query/query_sql.utils.ts#L241)

将 JS 属性名解析为数据库列名
如果 entityMetadata 存在，优先使用 columnName
支持嵌套路径，如 keyValue.string

## Parameters

| Parameter         | Type                                                                               |
| ----------------- | ---------------------------------------------------------------------------------- |
| `fieldName`       | `string`                                                                           |
| `entityMetadata?` | `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt; |

## Returns

`string`
