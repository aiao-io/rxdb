# sqliteGetTableName

```ts
const sqliteGetTableName: (name, namespace) => string;
```

Defined in: [rxio-adapter-sqlite-core/dist/table-name-resolver.d.ts:13](https://github.com/aiao-io/rxio/blob/6bdf2e75e204555a2a076bf4ebbc77001cd623ad/packages/rxio-adapter-sqlite-core/dist/table-name-resolver.d.ts#L13)

拼主表集的物理名：`<命名空间>$<逻辑名>`。

## Parameters

| Parameter   | Type     | Description |
| ----------- | -------- | ----------- |
| `name`      | `string` | 逻辑名      |
| `namespace` | `string` | 命名空间    |

## Returns

`string`

未加引号的物理名

## Remarks

只拼字符串、不判表集。业务实体一律走 [get\_table\_name\_by\_metadata](/api/rxio-adapter-sqlite-wasm/variables/sqliteGetTableNameByMetadata.md)；
这里给的只是主表集那一套的名字。
