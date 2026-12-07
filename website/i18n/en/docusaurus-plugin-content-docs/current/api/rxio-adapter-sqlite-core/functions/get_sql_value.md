# get_sql_value()

```ts
function get_sql_value(value): string | number | bigint | boolean | number[] | Date | Uint8Array<ArrayBufferLike>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:565](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L565)

获取 SQL 值表示

## Parameters

| Parameter | Type      | Description |
| --------- | --------- | ----------- |
| `value`   | `unknown` | 要转换的值  |

## Returns

\| `string`
\| `number`
\| `bigint`
\| `boolean`
\| `number`[]
\| `Date`
\| `Uint8Array`&lt;`ArrayBufferLike`&gt;

SQL 字面量字符串；含 NUL 的字符串返回等值的 `char(0)` 拼接表达式
