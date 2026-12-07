# get_sql_value()

```ts
function get_sql_value(value): string | number | bigint | boolean | number[] | Date | Uint8Array<ArrayBufferLike>;
```

Defined in: [rxio-adapter-sqlite-core/src/sqlite-core.utils.ts:565](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/sqlite-core.utils.ts#L565)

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
