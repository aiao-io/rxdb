# get_table_name_info()

```ts
function get_table_name_info(tableName): [string, string];
```

Defined in: [rxio-adapter-sqlite-core/src/table-name-resolver.ts:48](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-sqlite-core/src/table-name-resolver.ts#L48)

把物理名拆回 `[命名空间, 其余部分]`：从第一个 `$` 处切开，没有 `$` 时命名空间为空串。

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `tableName` | `string` | 物理名      |

## Returns

\[`string`, `string`\]

`[命名空间, 其余部分]`
