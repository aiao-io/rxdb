# getSqlWithParams()

```ts
function getSqlWithParams(sql, params?): string;
```

Defined in: [packages/rx-adapter-pglite/src/pglite.utils.ts:586](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-adapter-pglite/src/pglite.utils.ts#L586)

将 PostgreSQL 参数占位符（$1、$2 等）替换为实际值
用于批量操作中无法使用参数化查询的情况

## Parameters

| Parameter | Type        | Default value |
| --------- | ----------- | ------------- |
| `sql`     | `string`    | `undefined`   |
| `params?` | `unknown`[] | `[]`          |

## Returns

`string`
