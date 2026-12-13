# get_sql_value()

```ts
function get_sql_value(value): string | number | bigint | boolean | number[] | Date | Uint8Array<ArrayBufferLike>;
```

Defined in: [packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts:568](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-sqlite-core/src/sqlite-core.utils.ts#L568)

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
