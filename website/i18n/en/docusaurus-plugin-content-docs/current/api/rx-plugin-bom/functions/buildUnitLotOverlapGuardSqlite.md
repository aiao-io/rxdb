# buildUnitLotOverlapGuardSqlite()

```ts
function buildUnitLotOverlapGuardSqlite(metadata): string[];
```

Defined in: [packages/rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts:102](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts#L102)

SQLite 侧三维重叠守卫：`bom_line_occurrence` 的 BEFORE INSERT / BEFORE UPDATE 触发器，
同 `lineId` 的既有行（按 id 排除自身）与 NEW 行三维同时相交即 RAISE(ABORT, 带 detail 消息)。
不设头状态门槛——有效域交集是逻辑行的域不变量（同 US-508 日期排他的作用域）。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

`string`[]
