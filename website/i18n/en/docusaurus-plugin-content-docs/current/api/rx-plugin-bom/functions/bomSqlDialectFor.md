# bomSqlDialectFor()

```ts
function bomSqlDialectFor(adapterName): BomSqlDialect;
```

Defined in: [packages/rx-plugin-bom/src/resolve/bom-sql.ts:38](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L38)

按适配器名选方言；未知后端抛错（与触发器后端的口径一致）。

## Parameters

| Parameter     | Type                    |
| ------------- | ----------------------- |
| `adapterName` | `string` \| `undefined` |

## Returns

[`BomSqlDialect`](/api/rx-plugin-bom/interfaces/BomSqlDialect.md)
