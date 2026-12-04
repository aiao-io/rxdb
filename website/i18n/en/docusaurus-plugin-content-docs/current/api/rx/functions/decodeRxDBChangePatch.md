# decodeRxDBChangePatch()

```ts
function decodeRxDBChangePatch(metadata, patch, resolveEntityMetadata?): Record<string, unknown> | null;
```

Defined in: [rx/src/system/change-codec.ts:324](https://github.com/aiao-io/rxdb/blob/167a80d18ca198420019dc8763fe1830c1472443/packages/rx/src/system/change-codec.ts#L324)

[encodeRxDBChangePatch](/api/rx/functions/encodeRxDBChangePatch.md) 的逆运算；语义、列过滤规则完全对称。

不存在的 envelope 走"legacy"分支：老 RxDB 把 `bigint` / `binary` 直接落 JSON，
读端按 JS 类型反射还原。

## Parameters

| Parameter                | Type                                                                                           |
| ------------------------ | ---------------------------------------------------------------------------------------------- |
| `metadata`               | [`EntityMetadata`](/api/rx/type-aliases/EntityMetadata.md)                                     |
| `patch`                  | `Readonly`&lt;`Record`&lt;`string`, `unknown`&gt;&gt; \| `null` \| `undefined`                 |
| `resolveEntityMetadata?` | [`RxDBChangeEntityMetadataResolver`](/api/rx/type-aliases/RxDBChangeEntityMetadataResolver.md) |

## Returns

`Record`&lt;`string`, `unknown`&gt; \| `null`
