# get_field_sql()

```ts
function get_field_sql(originalField, aliasField?, entityMetadata?, tableAlias?): string;
```

Defined in: [rx-adapter-sqlite-core/src/query/query\_sql.utils.ts:294](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx-adapter-sqlite-core/src/query/query_sql.utils.ts#L294)

获取字段的 SQL 表示

## Parameters

| Parameter         | Type                                                                               | Default value      | Description                                                |
| ----------------- | ---------------------------------------------------------------------------------- | ------------------ | ---------------------------------------------------------- |
| `originalField`   | `string`                                                                           | `undefined`        | -                                                          |
| `aliasField?`     | `string`                                                                           | `undefined`        | -                                                          |
| `entityMetadata?` | `Readonly`&lt;[`EntityMetadataType`](/api/rx/interfaces/EntityMetadataType.md)&gt; | `undefined`        | -                                                          |
| `tableAlias?`     | `string`                                                                           | `MAIN_TABLE_ALIAS` | 没有别名映射的本表字段挂在哪个表别名上，缺省是顶层主表 `_` |

## Returns

`string`
