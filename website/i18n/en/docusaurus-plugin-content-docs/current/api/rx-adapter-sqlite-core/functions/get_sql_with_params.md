# get_sql_with_params()

```ts
function get_sql_with_params(sql, params?): string;
```

Defined in: [rx-adapter-sqlite-core/src/sqlite-core.utils.ts:604](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L604)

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
