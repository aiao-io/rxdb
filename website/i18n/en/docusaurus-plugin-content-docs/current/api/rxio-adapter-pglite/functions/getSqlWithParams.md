# getSqlWithParams()

```ts
function getSqlWithParams(sql, params?): string;
```

Defined in: [rxio-adapter-pglite/src/pglite.utils.ts:573](https://github.com/aiao-io/rxio/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rxio-adapter-pglite/src/pglite.utils.ts#L573)

将 PostgreSQL 参数占位符（$1、$2 等）替换为实际值
用于批量操作中无法使用参数化查询的情况

## Parameters

| Parameter | Type        | Default value |
| --------- | ----------- | ------------- |
| `sql`     | `string`    | `undefined`   |
| `params?` | `unknown`[] | `[]`          |

## Returns

`string`
