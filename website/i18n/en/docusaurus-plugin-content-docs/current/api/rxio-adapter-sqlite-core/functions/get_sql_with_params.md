# get_sql_with_params()

```ts
function get_sql_with_params(sql, params?): string;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:602](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L602)

将 SQL 模板和参数合并为完整 SQL

## Parameters

| Parameter | Type                 | Default value | Description    |
| --------- | -------------------- | ------------- | -------------- |
| `sql`     | `string`             | `undefined`   | SQL 模板字符串 |
| `params?` | readonly `unknown`[] | `[]`          | 参数数组       |

## Returns

`string`

完整的 SQL 字符串

## Throws

TypeError 参数里有数字数组（没有可内联的字面量形式）
