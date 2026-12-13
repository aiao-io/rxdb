# unitFromGtUnitToCheck()

```ts
function unitFromGtUnitToCheck(metadata): string;
```

Defined in: [packages/rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts:173](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx-plugin-bom/src/backend/unit-lot-trigger-ddl.ts#L173)

AC#4 的 `unit_from ≤ unit_to` 单行 CHECK 表达式文本（给主会话接入实体 checks 用）。

## Parameters

| Parameter  | Type                                                       |
| ---------- | ---------------------------------------------------------- |
| `metadata` | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md) |

## Returns

`string`

## Remarks

表达式为 `"unitFrom" <= "unitTo"`：CHECK 对 NULL 不判违约（三值语义），
任一列为 NULL 的行照常放行，`unitFrom > unitTo` 的行保存即拒（US-030 阶段 A 落点）。
