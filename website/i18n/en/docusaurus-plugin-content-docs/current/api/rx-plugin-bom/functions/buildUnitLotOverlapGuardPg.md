# buildUnitLotOverlapGuardPg()

```ts
function buildUnitLotOverlapGuardPg(metadata): string[];
```

Defined in: [rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts:132](https://github.com/aiao-io/rx/blob/80fa56e0528bf07c8cb16d8a879bd29b475415f8/packages/rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts#L132)

PGlite 侧三维重叠守卫：plpgsql 函数 + 触发器（与 SQLite 同口径）。
违规行 SELECT ... INTO violation → RAISE EXCEPTION '%'（先例：阶梯 / 位号发布校验）。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

`string`[]
