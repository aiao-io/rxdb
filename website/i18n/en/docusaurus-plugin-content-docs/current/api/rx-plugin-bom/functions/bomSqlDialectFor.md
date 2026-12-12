# bomSqlDialectFor()

```ts
function bomSqlDialectFor(adapterName): BomSqlDialect;
```

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:38](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L38)

按适配器名选方言；未知后端抛错（与触发器后端的口径一致）。

## Parameters

| Parameter     | Type                    |
| ------------- | ----------------------- |
| `adapterName` | `string` \| `undefined` |

## Returns

[`BomSqlDialect`](/api/rx-plugin-bom/interfaces/BomSqlDialect.md)
