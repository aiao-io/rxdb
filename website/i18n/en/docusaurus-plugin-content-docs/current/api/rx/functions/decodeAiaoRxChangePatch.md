# decodeAiaoRxChangePatch()

```ts
function decodeAiaoRxChangePatch(metadata, patch, resolveEntityMetadata?): Record<string, unknown> | null;
```

Defined in: [packages/rx/src/system/change-codec.ts:324](https://github.com/aiao-io/rxdb/blob/34e5c82cbd516ffc86770e7c8d26e8b6ddf3fcaa/packages/rx/src/system/change-codec.ts#L324)

[encodeAiaoRxChangePatch](/api/rx/functions/encodeAiaoRxChangePatch.md) 的逆运算；语义、列过滤规则完全对称。

不存在的 envelope 走"legacy"分支：老 AiaoRx 把 `bigint` / `binary` 直接落 JSON，
读端按 JS 类型反射还原。

## Parameters

| Parameter                | Type                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------- |
| `metadata`               | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                         |
| `patch`                  | `Readonly`&lt;`Record`&lt;`string`, `unknown`&gt;&gt; \| `null` \| `undefined`                     |
| `resolveEntityMetadata?` | [`AiaoRxChangeEntityMetadataResolver`](/api/rx/type-aliases/AiaoRxChangeEntityMetadataResolver.md) |

## Returns

`Record`&lt;`string`, `unknown`&gt; \| `null`
