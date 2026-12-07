# getTableName()

```ts
function getTableName(entityName, namespace?): string;
```

Defined in: [rxio-adapter-pglite/src/table-name-resolver.ts:51](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-pglite/src/table-name-resolver.ts#L51)

拼出形如 `"public"."users"` 的完全限定表名（带双引号转义）。

## Parameters

| Parameter    | Type     | Default value | Description              |
| ------------ | -------- | ------------- | ------------------------ |
| `entityName` | `string` | `undefined`   | 表名                     |
| `namespace?` | `string` | `'public'`    | schema 名，默认 `public` |

## Returns

`string`

双引号包裹的 `"schema"."table"` 字符串，可直接插入 SQL

## Remarks

只拼字符串、不判表集。业务实体一律走 [getTableNameByMetadata](/api/rxio-adapter-pglite/functions/getTableNameByMetadata.md)。
