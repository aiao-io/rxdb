# bomSqlDialectFor()

```ts
function bomSqlDialectFor(adapterName): BomSqlDialect;
```

Defined in: [rx-plugin-bom/src/resolve/bom-sql.ts:38](https://github.com/aiao-io/rx/blob/da799daec8cebad164b93593b42ca9bf3e33f362/packages/rx-plugin-bom/src/resolve/bom-sql.ts#L38)

按适配器名选方言；未知后端抛错（与触发器后端的口径一致）。

## Parameters

| Parameter     | Type                    |
| ------------- | ----------------------- |
| `adapterName` | `string` \| `undefined` |

## Returns

[`BomSqlDialect`](/api/rx-plugin-bom/interfaces/BomSqlDialect.md)
