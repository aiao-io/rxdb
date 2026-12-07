# get_field_sql()

```ts
function get_field_sql(originalField, aliasField?, entityMetadata?, tableAlias?): string;
```

Defined in: [rxio-adapter-sqlite-core/src/query/query\_sql.utils.ts:294](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/query/query_sql.utils.ts#L294)

获取字段的 SQL 表示

## Parameters

| Parameter         | Type                                                                                 | Default value      | Description                                                |
| ----------------- | ------------------------------------------------------------------------------------ | ------------------ | ---------------------------------------------------------- |
| `originalField`   | `string`                                                                             | `undefined`        | -                                                          |
| `aliasField?`     | `string`                                                                             | `undefined`        | -                                                          |
| `entityMetadata?` | `Readonly`&lt;[`EntityMetadataType`](/api/rxio/interfaces/EntityMetadataType.md)&gt; | `undefined`        | -                                                          |
| `tableAlias?`     | `string`                                                                             | `MAIN_TABLE_ALIAS` | 没有别名映射的本表字段挂在哪个表别名上，缺省是顶层主表 `_` |

## Returns

`string`
