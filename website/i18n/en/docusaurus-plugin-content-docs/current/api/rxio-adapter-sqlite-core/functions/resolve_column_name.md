# resolve_column_name()

```ts
function resolve_column_name(fieldName, entityMetadata?): string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:237](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L237)

将 JS 属性名解析为数据库列名
如果 entityMetadata 存在，优先使用 columnName
支持嵌套路径，如 keyValue.string

## Parameters

| Parameter         | Type                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------ |
| `fieldName`       | `string`                                                                             |
| `entityMetadata?` | `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; |

## Returns

`string`
